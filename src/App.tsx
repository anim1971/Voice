import { useEffect, useState } from 'react';
import { Header, type AppTab } from './components/Header';
import { VoiceLibrary } from './components/VoiceLibrary';
import { ScriptStudio } from './components/ScriptStudio';
import { AudioPlayer, type GeneratedAudioClip } from './components/AudioPlayer';
import { SystemVoicesStudio } from './components/SystemVoicesStudio';
import { RecentClips } from './components/RecentClips';
import {
  SAMPLE_SCRIPTS,
  STYLE_PRESETS,
  type LanguageCode,
  type SampleScript,
  type StylePresetId,
} from './data/voices';
import {
  buildExportFilename,
  extractWavMetrics,
  selectGeminiTtsModel,
  validateTtsRequest,
  type StudioMode,
} from './utils/ttsHelpers';

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('gemini');

  // Studio Mode
  const [mode, setMode] = useState<StudioMode>('single');

  // Voice Selection (Male-first defaults)
  const [selectedVoice, setSelectedVoice] = useState<string>('Charon');
  const [hostAVoice, setHostAVoice] = useState<string>('Charon');
  const [hostBVoice, setHostBVoice] = useState<string>('Puck');
  const [hostAName, setHostAName] = useState<string>('Host A');
  const [hostBName, setHostBName] = useState<string>('Host B');
  const [activeDialogueTarget, setActiveDialogueTarget] = useState<'hostA' | 'hostB'>('hostA');
  const [showFemale, setShowFemale] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Language, Style, Speed, Pitch & Script
  const [languageCode, setLanguageCode] = useState<LanguageCode>('bn-BD');
  const [styleId, setStyleId] = useState<StylePresetId>('documentary');
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(0);
  const [customDirection, setCustomDirection] = useState<string>('');
  const [text, setText] = useState<string>(SAMPLE_SCRIPTS[0].text);

  // Generation & Playback State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [clips, setClips] = useState<GeneratedAudioClip[]>([]);
  const [activeClip, setActiveClip] = useState<GeneratedAudioClip | null>(null);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      clips.forEach((clip) => URL.revokeObjectURL(clip.url));
    };
  }, []);

  const handleModeChange = (nextMode: StudioMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    if (nextMode === 'dialogue' && !text.includes(':')) {
      const dialogueSample = SAMPLE_SCRIPTS.find(
        (s) => s.mode === 'dialogue' && s.language.startsWith(languageCode.slice(0, 2)),
      ) || SAMPLE_SCRIPTS.find((s) => s.mode === 'dialogue');
      if (dialogueSample) {
        setText(dialogueSample.text);
        setStyleId(dialogueSample.styleId);
      }
    } else if (nextMode === 'single' && text.includes('Host A:')) {
      const singleSample = SAMPLE_SCRIPTS.find(
        (s) => s.mode === 'single' && s.language === languageCode,
      ) || SAMPLE_SCRIPTS[0];
      setText(singleSample.text);
      setStyleId(singleSample.styleId);
    }
  };

  const handleVoicePick = (voiceId: string) => {
    if (mode === 'single') {
      setSelectedVoice(voiceId);
    } else if (activeDialogueTarget === 'hostA') {
      setHostAVoice(voiceId);
    } else {
      setHostBVoice(voiceId);
    }
  };

  const handleApplySample = (sample: SampleScript) => {
    setLanguageCode(sample.language);
    setStyleId(sample.styleId);
    setText(sample.text);
    setErrorMessage(null);
  };

  const handleResetDraft = () => {
    setText('');
    setCustomDirection('');
    setSpeed(1.0);
    setPitch(0);
    setErrorMessage(null);
    setActiveTab('gemini');
  };

  const handleGenerate = async () => {
    setErrorMessage(null);

    const validation = validateTtsRequest({
      mode,
      text,
      voiceName: selectedVoice,
      hostAVoice,
      hostBVoice,
      hostAName,
      hostBName,
    });

    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please check your script and voice selection.');
      return;
    }

    setIsGenerating(true);

    try {
      const effectiveModel = selectGeminiTtsModel(mode);
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          text,
          voiceName: selectedVoice,
          hostAVoice,
          hostBVoice,
          hostAName,
          hostBName,
          languageCode,
          styleId,
          speed,
          pitch,
          customDirection,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || `Speech generation failed (${response.status}).`);
      }

      if (!payload.audioBase64) {
        throw new Error('Server did not return audio data.');
      }

      const wavBytes = base64ToUint8Array(payload.audioBase64);
      const metrics = extractWavMetrics(wavBytes, 72);
      const blob = new Blob([wavBytes.buffer as ArrayBuffer], {
        type: payload.mimeType || 'audio/wav',
      });
      const url = URL.createObjectURL(blob);

      const styleLabel =
        STYLE_PRESETS.find((s) => s.id === styleId)?.label || 'Documentary Narrator';
      const voiceLabel =
        mode === 'dialogue' ? `${hostAVoice} & ${hostBVoice}` : selectedVoice;
      const filename = buildExportFilename({
        mode,
        voiceName: mode === 'dialogue' ? hostAVoice : selectedVoice,
        hostBVoice: mode === 'dialogue' ? hostBVoice : undefined,
        languageCode,
      });

      const previewSnippet = text.trim().replace(/\s+/g, ' ').slice(0, 44);
      const title =
        previewSnippet.length < text.trim().length ? `${previewSnippet}...` : previewSnippet;

      const newClip: GeneratedAudioClip = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url,
        filename,
        title: title || 'Studio Take',
        voiceLabel,
        languageCode,
        styleLabel,
        modelUsed: payload.modelUsed || effectiveModel,
        sampleRate: metrics.sampleRate,
        durationSeconds: metrics.durationSeconds,
        peaks: metrics.peaks,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setClips((prev) => [newClip, ...prev]);
      setActiveClip(newClip);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate speech right now.';
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteClip = (id: string) => {
    setClips((prev) => {
      const target = prev.find((c) => c.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
      }
      const next = prev.filter((c) => c.id !== id);
      if (activeClip?.id === id) {
        setActiveClip(next[0] || null);
      }
      return next;
    });
  };

  return (
    <div id="top" className="min-h-screen bg-[#F6F6F4] text-[#141619]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        takesCount={clips.length}
        onNewSession={handleResetDraft}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8">
        {activeTab === 'gemini' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#141619] sm:text-2xl text-balance">
                  Bangla &amp; English Voice Studio
                </h1>
                <p className="mt-0.5 text-sm text-[#5A606D]">
                  Male-first Gemini TTS production console with Dhaka Bangla (bn-BD), Kolkata Bangla (bn-IN), and dual-host dialogue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('system')}
                className="text-xs font-semibold text-[#1E3A5F] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                Switch to Free Browser System Voices
              </button>
            </div>

            <div className="flex flex-col items-start gap-5 lg:flex-row">
              <div className="w-full lg:w-[370px] xl:w-[395px] shrink-0">
                <VoiceLibrary
                  mode={mode}
                  selectedVoice={selectedVoice}
                  hostAVoice={hostAVoice}
                  hostBVoice={hostBVoice}
                  hostAName={hostAName}
                  hostBName={hostBName}
                  activeDialogueTarget={activeDialogueTarget}
                  onChangeDialogueTarget={setActiveDialogueTarget}
                  onSelectVoice={handleVoicePick}
                  showFemale={showFemale}
                  onToggleFemale={setShowFemale}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              </div>

              <div className="w-full min-w-0 flex-1 space-y-6">
                <ScriptStudio
                  mode={mode}
                  onChangeMode={handleModeChange}
                  languageCode={languageCode}
                  onChangeLanguage={setLanguageCode}
                  styleId={styleId}
                  onChangeStyle={setStyleId}
                  speed={speed}
                  onChangeSpeed={setSpeed}
                  pitch={pitch}
                  onChangePitch={setPitch}
                  text={text}
                  onChangeText={setText}
                  customDirection={customDirection}
                  onChangeCustomDirection={setCustomDirection}
                  selectedVoice={selectedVoice}
                  hostAVoice={hostAVoice}
                  hostBVoice={hostBVoice}
                  hostAName={hostAName}
                  hostBName={hostBName}
                  onChangeHostAName={setHostAName}
                  onChangeHostBName={setHostBName}
                  onApplySample={handleApplySample}
                  onGenerate={handleGenerate}
                  isGenerating={isGenerating}
                  errorMessage={errorMessage}
                  onDismissError={() => setErrorMessage(null)}
                />

                <AudioPlayer clip={activeClip} isGenerating={isGenerating} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <SystemVoicesStudio onSwitchToGemini={() => setActiveTab('gemini')} />
        )}

        {activeTab === 'takes' && (
          <RecentClips
            clips={clips}
            activeClipId={activeClip?.id || null}
            onSelectClip={(clip) => {
              setActiveClip(clip);
              setActiveTab('gemini');
            }}
            onDeleteClip={handleDeleteClip}
            onBackToStudio={() => setActiveTab('gemini')}
          />
        )}
      </main>
    </div>
  );
}
