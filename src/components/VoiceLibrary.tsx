import React from 'react';
import { Search, User } from 'lucide-react';
import { ALL_VOICES, type VoicePreset } from '../data/voices';
import { filterVoices, type StudioMode } from '../utils/ttsHelpers';

interface VoiceLibraryProps {
  mode: StudioMode;
  selectedVoice: string;
  hostAVoice: string;
  hostBVoice: string;
  hostAName: string;
  hostBName: string;
  activeDialogueTarget: 'hostA' | 'hostB';
  onChangeDialogueTarget: (target: 'hostA' | 'hostB') => void;
  onSelectVoice: (voiceId: string) => void;
  showFemale: boolean;
  onToggleFemale: (show: boolean) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const VoiceLibrary: React.FC<VoiceLibraryProps> = ({
  mode,
  selectedVoice,
  hostAVoice,
  hostBVoice,
  hostAName,
  hostBName,
  activeDialogueTarget,
  onChangeDialogueTarget,
  onSelectVoice,
  showFemale,
  onToggleFemale,
  searchQuery,
  onSearchChange,
}) => {
  const filteredVoices = filterVoices(ALL_VOICES, { showFemale, searchQuery });

  const isSelectedForSingle = (v: VoicePreset) => mode === 'single' && v.id === selectedVoice;
  const isHostA = (v: VoicePreset) => mode === 'dialogue' && v.id === hostAVoice;
  const isHostB = (v: VoicePreset) => mode === 'dialogue' && v.id === hostBVoice;

  return (
    <aside
      aria-label="Gemini TTS Voice Library"
      className="flex flex-col rounded-lg border border-[#E3E4E8] bg-white"
    >
      <div className="border-b border-[#ECEDF0] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#141619]">Voice Library</h2>
            <p className="mt-0.5 text-xs text-[#616773] tabular-nums">
              {showFemale ? '16 Male + 14 Female Presets' : '16 Male Presets (Default)'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={showFemale}
            onClick={() => onToggleFemale(!showFemale)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
              showFemale
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                : 'border-[#D4D6DC] bg-[#F8F9FA] text-[#353A44] hover:bg-[#EFEFF2]'
            }`}
          >
            {showFemale ? 'Female Voices: Shown' : 'Show Female Voices'}
          </button>
        </div>

        {mode === 'dialogue' && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-medium text-[#4B515C]">
              Assigning voice for:
            </p>
            <div className="grid grid-cols-2 gap-1.5 rounded-md bg-[#F3F4F6] p-1">
              <button
                type="button"
                onClick={() => onChangeDialogueTarget('hostA')}
                className={`rounded px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  activeDialogueTarget === 'hostA'
                    ? 'bg-white font-semibold text-[#141619] shadow-xs'
                    : 'text-[#5A606D] hover:text-[#141619]'
                }`}
              >
                <span className="block truncate">{hostAName || 'Host A'}</span>
                <span className="mt-0.5 block truncate font-mono-tabular text-[11px] text-[#1E3A5F]">
                  {hostAVoice}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onChangeDialogueTarget('hostB')}
                className={`rounded px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  activeDialogueTarget === 'hostB'
                    ? 'bg-white font-semibold text-[#141619] shadow-xs'
                    : 'text-[#5A606D] hover:text-[#141619]'
                }`}
              >
                <span className="block truncate">{hostBName || 'Host B'}</span>
                <span className="mt-0.5 block truncate font-mono-tabular text-[11px] text-[#B45309]">
                  {hostBVoice}
                </span>
              </button>
            </div>
          </div>
        )}

        <div className="relative mt-3.5">
          <label htmlFor="voice-search-input" className="sr-only">
            Filter voices by name or timbre
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A808C]"
          />
          <input
            id="voice-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by name, timbre, or tone..."
            className="w-full rounded-md border border-[#DCDCE0] bg-[#FAFBFB] py-2 pr-3 pl-9 text-sm text-[#141619] placeholder:text-[#868C98] focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div
        data-testid="voice-list"
        className="max-h-[560px] divide-y divide-[#F0F1F4] overflow-y-auto"
      >
        {filteredVoices.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm font-medium text-[#353A44]">No matching voices found</p>
            <p className="mt-1 text-xs text-[#616773]">
              Clear your search filter or toggle female voices on.
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="mt-3 rounded-md border border-[#D4D6DC] px-3 py-1.5 text-xs font-medium text-[#141619] hover:bg-[#F3F4F6]"
            >
              Clear Search
            </button>
          </div>
        ) : (
          filteredVoices.map((voice) => {
            const singleActive = isSelectedForSingle(voice);
            const hostAActive = isHostA(voice);
            const hostBActive = isHostB(voice);
            const isActive = singleActive || hostAActive || hostBActive;

            let roleTag = '';
            if (singleActive) roleTag = 'Selected';
            else if (hostAActive && hostBActive) roleTag = 'Host A & B';
            else if (hostAActive) roleTag = 'Host A';
            else if (hostBActive) roleTag = 'Host B';

            return (
              <button
                key={voice.id}
                type="button"
                onClick={() => onSelectVoice(voice.id)}
                aria-pressed={isActive}
                className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E3A5F] sm:px-5 ${
                  isActive
                    ? 'bg-[#F0F4F8]'
                    : 'bg-white hover:bg-[#F9FAFB]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <User
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-[#1E3A5F]' : 'text-[#7A808C]'
                      }`}
                    />
                    <span className="text-sm font-semibold text-[#141619]">
                      {voice.name}
                    </span>
                    <span className="text-xs text-[#7A808C]" aria-hidden="true">
                      ·
                    </span>
                    <span className="truncate text-xs font-medium text-[#4B515C]">
                      {voice.timbre}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A606D]">
                    {voice.character}
                  </p>
                  <p className="mt-1 text-[11px] text-[#767D8A]">
                    {voice.gender === 'male' ? 'Male' : 'Female'} · {voice.bestFor}
                  </p>
                </div>

                {roleTag && (
                  <span
                    className={`shrink-0 pt-0.5 text-xs font-semibold whitespace-nowrap ${
                      hostBActive && !hostAActive ? 'text-[#B45309]' : 'text-[#1E3A5F]'
                    }`}
                  >
                    {roleTag}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};
