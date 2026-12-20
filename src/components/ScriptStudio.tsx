import React, { useRef } from 'react';
import { AlertCircle, Loader2, Mic, Sparkles, Users } from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  SAMPLE_SCRIPTS,
  STYLE_PRESETS,
  type LanguageCode,
  type SampleScript,
  type StylePresetId,
} from '../data/voices';
import { MAX_SCRIPT_CHARS, type StudioMode } from '../utils/ttsHelpers';

interface ScriptStudioProps {
  mode: StudioMode;
  onChangeMode: (mode: StudioMode) => void;
  languageCode: LanguageCode;
  onChangeLanguage: (code: LanguageCode) => void;
  styleId: StylePresetId;
  onChangeStyle: (style: StylePresetId) => void;
  speed: number;
  onChangeSpeed: (speed: number) => void;
  pitch: number;
  onChangePitch: (pitch: number) => void;
  text: string;
  onChangeText: (text: string) => void;
  customDirection: string;
  onChangeCustomDirection: (dir: string) => void;
  selectedVoice: string;
  hostAVoice: string;
  hostBVoice: string;
  hostAName: string;
  hostBName: string;
  onChangeHostAName: (name: string) => void;
  onChangeHostBName: (name: string) => void;
  onApplySample: (sample: SampleScript) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
}

export const ScriptStudio: React.FC<ScriptStudioProps> = ({
  mode,
  onChangeMode,
  languageCode,
  onChangeLanguage,
  styleId,
  onChangeStyle,
  speed,
  onChangeSpeed,
  pitch,
  onChangePitch,
  text,
  onChangeText,
  customDirection,
  onChangeCustomDirection,
  selectedVoice,
  hostAVoice,
  hostBVoice,
  hostAName,
  hostBName,
  onChangeHostAName,
  onChangeHostBName,
  onApplySample,
  onGenerate,
  isGenerating,
  errorMessage,
  onDismissError,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const visibleSamples = SAMPLE_SCRIPTS.filter((s) => s.mode === mode);

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChangeText(text ? `${text}\n${snippet}` : snippet);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const prefix = start > 0 && !text.slice(0, start).endsWith('\n') && snippet.startsWith('Host') ? '\n' : '';
    const next = text.slice(0, start) + prefix + snippet + text.slice(end);
    onChangeText(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + prefix.length + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <section
      aria-label="Script and voice direction studio"
      className="rounded-lg border border-[#E3E4E8] bg-white p-4 sm:p-5"
    >
      {/* Top Row: Mode & Engine */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEDF0] pb-3.5">
        <div className="flex items-center gap-1 rounded-md bg-[#F3F4F6] p-1" role="group" aria-label="Narration mode">
          <button
            type="button"
            onClick={() => onChangeMode('single')}
            aria-pressed={mode === 'single'}
            className={`inline-flex items-center gap-2 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
              mode === 'single'
                ? 'bg-white text-[#141619] shadow-xs'
                : 'text-[#5A606D] hover:text-[#141619]'
            }`}
          >
            <Mic aria-hidden="true" className="h-3.5 w-3.5" />
            Single Narrator
          </button>

          <button
            type="button"
            onClick={() => onChangeMode('dialogue')}
            aria-pressed={mode === 'dialogue'}
            className={`inline-flex items-center gap-2 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
              mode === 'dialogue'
                ? 'bg-white text-[#141619] shadow-xs'
                : 'text-[#5A606D] hover:text-[#141619]'
            }`}
          >
            <Users aria-hidden="true" className="h-3.5 w-3.5" />
            Two-Host Dialogue
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#5A606D] whitespace-nowrap">
            Engine
          </span>
          <span className="rounded-md border border-[#E3E4E8] bg-[#FAFBFB] px-3 py-1.5 text-xs font-medium text-[#353A44] whitespace-nowrap">
            {mode === 'single'
              ? 'Expressive & Voice Design (3.8 Flash TTS)'
              : 'Expressive Dialogue (3.8 Flash TTS)'}
          </span>
        </div>
      </div>

      {/* Language & Accent Controls */}
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#353A44]">Language &amp; Accent</span>
          <span className="text-xs text-[#616773]">
            {mode === 'single' ? (
              <>
                Active voice: <strong className="font-semibold text-[#141619]">{selectedVoice}</strong>
              </>
            ) : (
              <>
                Hosts: <strong className="font-semibold text-[#1E3A5F]">{hostAVoice}</strong> &amp;{' '}
                <strong className="font-semibold text-[#B45309]">{hostBVoice}</strong>
              </>
            )}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Language and accent">
          {LANGUAGE_OPTIONS.map((lang) => {
            const active = languageCode === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                aria-pressed={active}
                className={`rounded-md border px-3 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  active
                    ? 'border-[#1E3A5F] bg-[#F0F4F8] text-[#141619]'
                    : 'border-[#DCDCE0] bg-white text-[#4B515C] hover:border-[#B8BCC6] hover:bg-[#FAFBFB]'
                }`}
              >
                <span className="block truncate text-xs font-semibold">{lang.label}</span>
                <span className="mt-0.5 block truncate text-[11px] text-[#616773]">
                  {lang.nativeLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* One-Click Sample Scripts */}
      <div className="mt-4">
        <span className="block text-xs font-semibold text-[#353A44]">
          One-Click Sample Scripts
        </span>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {visibleSamples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onApplySample(sample)}
              className="rounded-md border border-[#DCDCE0] bg-[#FAFBFB] px-2.5 py-1.5 text-xs font-medium text-[#2A2E37] transition-colors hover:border-[#1E3A5F] hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
            >
              {sample.title} · {sample.language}
            </button>
          ))}
        </div>
      </div>

      {/* Dialogue Host Naming Row */}
      {mode === 'dialogue' && (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-md border border-[#E3E4E8] bg-[#FAFBFB] p-3 sm:grid-cols-2">
          <div>
            <label htmlFor="host-a-name" className="block text-xs font-medium text-[#353A44]">
              Host A Speaker Label ({hostAVoice})
            </label>
            <input
              id="host-a-name"
              type="text"
              value={hostAName}
              onChange={(e) => onChangeHostAName(e.target.value)}
              maxLength={28}
              className="mt-1 w-full rounded-md border border-[#D4D6DC] bg-white px-3 py-1.5 text-sm text-[#141619] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="host-b-name" className="block text-xs font-medium text-[#353A44]">
              Host B Speaker Label ({hostBVoice})
            </label>
            <input
              id="host-b-name"
              type="text"
              value={hostBName}
              onChange={(e) => onChangeHostBName(e.target.value)}
              maxLength={28}
              className="mt-1 w-full rounded-md border border-[#D4D6DC] bg-white px-3 py-1.5 text-sm text-[#141619] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Script Textarea */}
      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="studio-script-textarea" className="text-xs font-semibold text-[#353A44]">
            {mode === 'single' ? 'Narration Script (Bangla / English)' : 'Dialogue Script'}
          </label>
          <span className="font-mono-tabular text-xs text-[#616773]">
            {text.length} / {MAX_SCRIPT_CHARS} chars
          </span>
        </div>

        <textarea
          ref={textareaRef}
          id="studio-script-textarea"
          rows={3}
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder={
            mode === 'single'
              ? 'এখানে আপনার বাংলা বা ইংরেজি স্ক্রিপ্ট লিখুন...'
              : `${hostAName || 'Host A'}: স্বাগতম সবাইকে!\n${hostBName || 'Host B'}: ধন্যবাদ, |হ্যাঁ| আজ দারুণ কিছু শুনব।`
          }
          className="mt-1.5 w-full rounded-md border border-[#D4D6DC] bg-white p-3 text-[15px] leading-relaxed text-[#141619] placeholder:text-[#868C98] focus:border-[#1E3A5F] focus:outline-none"
        />

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#616773]">Insert cue:</span>
          {mode === 'dialogue' && (
            <>
              <button
                type="button"
                onClick={() => insertSnippet(`${hostAName || 'Host A'}: `)}
                className="rounded border border-[#DCDCE0] bg-[#FAFBFB] px-2 py-1 font-mono-tabular text-[11px] text-[#1E3A5F] hover:bg-white"
              >
                + {hostAName || 'Host A'}:
              </button>
              <button
                type="button"
                onClick={() => insertSnippet(`${hostBName || 'Host B'}: `)}
                className="rounded border border-[#DCDCE0] bg-[#FAFBFB] px-2 py-1 font-mono-tabular text-[11px] text-[#B45309] hover:bg-white"
              >
                + {hostBName || 'Host B'}:
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => insertSnippet('<breath> ')}
            className="rounded border border-[#DCDCE0] bg-[#FAFBFB] px-2 py-1 font-mono-tabular text-[11px] text-[#353A44] hover:bg-white"
          >
            &lt;breath&gt;
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<laugh> ')}
            className="rounded border border-[#DCDCE0] bg-[#FAFBFB] px-2 py-1 font-mono-tabular text-[11px] text-[#353A44] hover:bg-white"
          >
            &lt;laugh&gt;
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('|mhm| ')}
            className="rounded border border-[#DCDCE0] bg-[#FAFBFB] px-2 py-1 font-mono-tabular text-[11px] text-[#353A44] hover:bg-white"
          >
            |mhm|
          </button>
        </div>
      </div>

      {/* Voice Style Presets */}
      <div className="mt-4">
        <span className="block text-xs font-semibold text-[#353A44]">Voice Style Preset</span>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Voice style presets">
          {STYLE_PRESETS.map((preset) => {
            const active = styleId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeStyle(preset.id)}
                aria-pressed={active}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  active
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                    : 'border-[#DCDCE0] bg-white text-[#353A44] hover:bg-[#FAFBFB]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Speed & Pitch + Custom Direction */}
      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#ECEDF0] pt-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="speed-slider" className="text-xs font-semibold text-[#353A44]">
              Speaking Speed
            </label>
            <span className="font-mono-tabular text-xs font-semibold text-[#1E3A5F]">
              {speed.toFixed(2)}x
            </span>
          </div>
          <input
            id="speed-slider"
            type="range"
            min="0.7"
            max="1.4"
            step="0.05"
            value={speed}
            onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
            className="studio-slider mt-2.5 w-full"
          />
          <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-[#767D8A]">
            <span>0.70x Slow</span>
            <span>1.00x Natural</span>
            <span>1.40x Fast</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="pitch-slider" className="text-xs font-semibold text-[#353A44]">
              Vocal Pitch Register
            </label>
            <span className="font-mono-tabular text-xs font-semibold text-[#1E3A5F]">
              {pitch > 0 ? `+${pitch}` : pitch} st
            </span>
          </div>
          <input
            id="pitch-slider"
            type="range"
            min="-6"
            max="6"
            step="1"
            value={pitch}
            onChange={(e) => onChangePitch(parseInt(e.target.value, 10))}
            className="studio-slider mt-2.5 w-full"
          />
          <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-[#767D8A]">
            <span>-6 Deep</span>
            <span>0 Natural</span>
            <span>+6 Bright</span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="custom-direction-input" className="block text-xs font-medium text-[#5A606D]">
          Optional Vocal Direction
        </label>
        <input
          id="custom-direction-input"
          type="text"
          value={customDirection}
          onChange={(e) => onChangeCustomDirection(e.target.value)}
          placeholder="e.g., Warm studio close-mic tone, pause briefly after every comma"
          className="mt-1.5 w-full rounded-md border border-[#DCDCE0] bg-[#FAFBFB] px-3 py-2 text-xs text-[#141619] placeholder:text-[#868C98] focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-md border border-[#F5C2C7] bg-[#FDF2F2] p-3.5 text-xs text-[#991B1B]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <p className="leading-relaxed font-medium">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="shrink-0 font-semibold text-[#991B1B] underline-offset-2 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Action Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEDF0] pt-3.5">
        <button
          type="button"
          onClick={() => {
            onChangeSpeed(1.0);
            onChangePitch(0);
            onChangeCustomDirection('');
          }}
          className="text-xs font-medium text-[#616773] hover:text-[#141619] focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
        >
          Reset speed &amp; pitch
        </button>

        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 rounded-md bg-[#1E3A5F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162C49] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
        >
          {isGenerating ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Generating Audio...
            </>
          ) : (
            <>
              <Sparkles aria-hidden="true" className="h-4 w-4" />
              {mode === 'dialogue' ? 'Generate Dialogue' : 'Generate Speech'}
            </>
          )}
        </button>
      </div>
    </section>
  );
};
