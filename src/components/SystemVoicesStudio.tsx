import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RefreshCw, Square, Volume2 } from 'lucide-react';
import { SAMPLE_SCRIPTS } from '../data/voices';

interface SystemVoicesStudioProps {
  onSwitchToGemini: () => void;
}

const MALE_NAME_HINTS = [
  'male',
  'man',
  'david',
  'mark',
  'daniel',
  'george',
  'ryan',
  'guy',
  'andrew',
  'christopher',
  'eric',
  'roger',
  'steffan',
  'rishi',
  'prabhat',
  'nabanita' /* female excluded below */,
  'bashkar',
  'pradeep',
  'arjun',
  'alex',
  'fred',
  'oliver',
  'james',
  'thomas',
  'liam',
];

const FEMALE_NAME_HINTS = [
  'female',
  'woman',
  'zira',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'hazel',
  'susan',
  'jenny',
  'aria',
  'sonia',
  'libby',
  'nabanita',
  'tanishaa',
  'kalpana',
  'heera',
  'neerja',
];

function guessIsLikelyMale(voice: SpeechSynthesisVoice): boolean {
  const lower = voice.name.toLowerCase();
  if (FEMALE_NAME_HINTS.some((hint) => lower.includes(hint))) {
    return false;
  }
  if (MALE_NAME_HINTS.some((hint) => lower.includes(hint) && hint !== 'nabanita')) {
    return true;
  }
  return false;
}

export const SystemVoicesStudio: React.FC<SystemVoicesStudioProps> = ({
  onSwitchToGemini,
}) => {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const [languageFilter, setLanguageFilter] = useState<'all' | 'bn' | 'en'>('all');
  const [maleOnly, setMaleOnly] = useState<boolean>(false);
  const [text, setText] = useState<string>(SAMPLE_SCRIPTS[0].text);
  const [rate, setRate] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(1.0);
  const [speakingState, setSpeakingState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [statusNote, setStatusNote] = useState<string>('');

  const loadVoices = () => {
    if (!isSupported) return;
    const list = window.speechSynthesis.getVoices();
    const sorted = [...list].sort((a, b) => {
      const aBn = a.lang.toLowerCase().startsWith('bn') ? 0 : 1;
      const bBn = b.lang.toLowerCase().startsWith('bn') ? 0 : 1;
      if (aBn !== bBn) return aBn - bBn;

      const aMale = guessIsLikelyMale(a) ? 0 : 1;
      const bMale = guessIsLikelyMale(b) ? 0 : 1;
      if (aMale !== bMale) return aMale - bMale;

      return a.name.localeCompare(b.name);
    });
    setVoices(sorted);

    if (sorted.length > 0 && !sorted.some((v) => v.voiceURI === selectedVoiceUri)) {
      setSelectedVoiceUri(sorted[0].voiceURI);
    }
  };

  useEffect(() => {
    if (!isSupported) return;
    loadVoices();
    const handler = () => loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
      window.speechSynthesis.cancel();
    };
  }, []);

  const filteredVoices = useMemo(() => {
    return voices.filter((v) => {
      if (languageFilter === 'bn' && !v.lang.toLowerCase().startsWith('bn')) return false;
      if (languageFilter === 'en' && !v.lang.toLowerCase().startsWith('en')) return false;
      if (maleOnly && !guessIsLikelyMale(v)) return false;
      return true;
    });
  }, [voices, languageFilter, maleOnly]);

  const activeVoice = useMemo(
    () => voices.find((v) => v.voiceURI === selectedVoiceUri) || filteredVoices[0] || null,
    [voices, filteredVoices, selectedVoiceUri],
  );

  const handlePlay = () => {
    if (!isSupported) return;

    if (speakingState === 'paused') {
      window.speechSynthesis.resume();
      setSpeakingState('playing');
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      setStatusNote('Enter text before speaking.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    if (activeVoice) {
      utterance.voice = activeVoice;
      utterance.lang = activeVoice.lang;
    } else {
      utterance.lang = languageFilter === 'bn' ? 'bn-BD' : 'en-US';
    }
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => {
      setSpeakingState('playing');
      setStatusNote('');
    };
    utterance.onend = () => {
      setSpeakingState('idle');
    };
    utterance.onerror = () => {
      setSpeakingState('idle');
      setStatusNote('Browser speech synthesis could not play this voice on the current device.');
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (!isSupported) return;
    if (speakingState === 'playing') {
      window.speechSynthesis.pause();
      setSpeakingState('paused');
    }
  };

  const handleStop = () => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingState('idle');
  };

  const singleSamples = SAMPLE_SCRIPTS.filter((s) => s.mode === 'single');

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E3E4E8] bg-white p-5 sm:p-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141619]">
            Browser System Voices
          </h1>
          <p className="mt-1 text-sm text-[#5A606D]">
            Free offline synthesis using your operating system&apos;s built-in Web Speech API (<code className="font-mono-tabular text-xs">speechSynthesis</code>).
          </p>
        </div>

        <button
          type="button"
          onClick={loadVoices}
          className="inline-flex items-center gap-2 rounded-md border border-[#D4D6DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#141619] hover:bg-[#F3F4F6] whitespace-nowrap shrink-0"
        >
          <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
          Refresh System Voices
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: System Voice List */}
        <section
          aria-label="Available OS voices"
          className="rounded-lg border border-[#E3E4E8] bg-white lg:col-span-5"
        >
          <div className="border-b border-[#ECEDF0] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#141619]">
                Installed OS Voices ({filteredVoices.length})
              </h2>

              <button
                type="button"
                role="switch"
                aria-checked={maleOnly}
                onClick={() => setMaleOnly(!maleOnly)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  maleOnly
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                    : 'border-[#D4D6DC] bg-[#FAFBFB] text-[#353A44]'
                }`}
              >
                Male Hints Only
              </button>
            </div>

            <div className="mt-3 flex gap-1.5 rounded-md bg-[#F3F4F6] p-1" role="group" aria-label="Filter system voices by language">
              {[
                { id: 'all', label: 'All Languages' },
                { id: 'bn', label: 'Bangla (bn)' },
                { id: 'en', label: 'English (en)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLanguageFilter(tab.id as 'all' | 'bn' | 'en')}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    languageFilter === tab.id
                      ? 'bg-white text-[#141619] shadow-xs'
                      : 'text-[#5A606D] hover:text-[#141619]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[420px] divide-y divide-[#F0F1F4] overflow-y-auto">
            {!isSupported ? (
              <div className="p-6 text-center text-sm text-[#616773]">
                Web Speech API is not supported in this browser.
              </div>
            ) : filteredVoices.length === 0 ? (
              <div className="p-6 text-center">
                <Volume2 aria-hidden="true" className="mx-auto h-5 w-5 text-[#7A808C]" />
                <p className="mt-2 text-sm font-medium text-[#353A44]">
                  No matching system voices detected
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#616773]">
                  Your current browser or OS does not expose voices for this filter. Use Gemini Studio for guaranteed Bangla (bn-BD) male voices.
                </p>
                <button
                  type="button"
                  onClick={onSwitchToGemini}
                  className="mt-3 rounded-md bg-[#1E3A5F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#162C49]"
                >
                  Open Gemini Studio
                </button>
              </div>
            ) : (
              filteredVoices.map((voice) => {
                const selected = activeVoice?.voiceURI === voice.voiceURI;
                return (
                  <button
                    key={voice.voiceURI}
                    type="button"
                    onClick={() => setSelectedVoiceUri(voice.voiceURI)}
                    aria-pressed={selected}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors sm:px-5 ${
                      selected ? 'bg-[#F0F4F8]' : 'bg-white hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#141619]">
                        {voice.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#616773]">
                        <span className="font-mono-tabular">{voice.lang}</span> ·{' '}
                        {voice.localService ? 'Local OS' : 'Browser Cloud'}
                      </p>
                    </div>
                    {selected && (
                      <span className="text-xs font-semibold text-[#1E3A5F] shrink-0">
                        Active
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Script & Live Playback Controls */}
        <section
          aria-label="System voice script and playback"
          className="rounded-lg border border-[#E3E4E8] bg-white p-5 sm:p-6 lg:col-span-7"
        >
          <span className="block text-xs font-semibold text-[#353A44]">
            Quick Sample Scripts
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {singleSamples.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setText(s.text)}
                className="rounded-md border border-[#DCDCE0] bg-[#FAFBFB] px-3 py-1.5 text-xs font-medium text-[#2A2E37] hover:border-[#1E3A5F] hover:bg-white whitespace-nowrap"
              >
                {s.title} · {s.language}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <label htmlFor="system-voice-textarea" className="block text-xs font-semibold text-[#353A44]">
              Text to Speak
            </label>
            <textarea
              id="system-voice-textarea"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-2 w-full rounded-md border border-[#D4D6DC] bg-white p-3.5 text-[15px] leading-relaxed text-[#141619] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="flex justify-between">
                <label htmlFor="sys-rate-slider" className="text-xs font-semibold text-[#353A44]">
                  Rate
                </label>
                <span className="font-mono-tabular text-xs font-semibold text-[#1E3A5F]">
                  {rate.toFixed(2)}x
                </span>
              </div>
              <input
                id="sys-rate-slider"
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="studio-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <label htmlFor="sys-pitch-slider" className="text-xs font-semibold text-[#353A44]">
                  Pitch
                </label>
                <span className="font-mono-tabular text-xs font-semibold text-[#1E3A5F]">
                  {pitch.toFixed(2)}
                </span>
              </div>
              <input
                id="sys-pitch-slider"
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="studio-slider mt-2 w-full"
              />
            </div>
          </div>

          {statusNote && (
            <p role="status" className="mt-4 text-xs font-medium text-[#B45309]">
              {statusNote}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEDF0] pt-4">
            <p className="text-xs text-[#616773]">
              Voice: <strong className="font-semibold text-[#141619]">{activeVoice ? activeVoice.name : 'System Default'}</strong>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] whitespace-nowrap"
              >
                <Play aria-hidden="true" className="h-3.5 w-3.5" />
                {speakingState === 'paused' ? 'Resume' : 'Speak Now'}
              </button>

              <button
                type="button"
                onClick={handlePause}
                disabled={speakingState !== 'playing'}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D6DC] bg-white px-3.5 py-2 text-xs font-medium text-[#141619] hover:bg-[#F3F4F6] disabled:opacity-50 whitespace-nowrap"
              >
                <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                Pause
              </button>

              <button
                type="button"
                onClick={handleStop}
                disabled={speakingState === 'idle'}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D6DC] bg-white px-3.5 py-2 text-xs font-medium text-[#141619] hover:bg-[#F3F4F6] disabled:opacity-50 whitespace-nowrap"
              >
                <Square aria-hidden="true" className="h-3.5 w-3.5" />
                Stop
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
