import React from 'react';
import { Download, Play, Trash2 } from 'lucide-react';
import type { GeneratedAudioClip } from './AudioPlayer';
import { formatTimecode } from '../utils/ttsHelpers';

interface RecentClipsProps {
  clips: GeneratedAudioClip[];
  activeClipId: string | null;
  onSelectClip: (clip: GeneratedAudioClip) => void;
  onDeleteClip: (id: string) => void;
  onBackToStudio: () => void;
}

export const RecentClips: React.FC<RecentClipsProps> = ({
  clips,
  activeClipId,
  onSelectClip,
  onDeleteClip,
  onBackToStudio,
}) => {
  const handleDownload = (clip: GeneratedAudioClip) => {
    const link = document.createElement('a');
    link.href = clip.url;
    link.download = clip.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E3E4E8] bg-white p-5 sm:p-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141619]">Session Takes</h1>
          <p className="mt-1 text-sm text-[#5A606D]">
            Audio clips rendered during this studio session. Load any take back into the waveform player or export as WAV.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToStudio}
          className="rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] whitespace-nowrap shrink-0"
        >
          Back to Gemini Studio
        </button>
      </div>

      {clips.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D4D6DC] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#141619]">No takes generated yet</p>
          <p className="mt-1 text-xs text-[#616773]">
            Generate speech in Single Narrator or Two-Host Dialogue mode to review and compare takes here.
          </p>
          <button
            type="button"
            onClick={onBackToStudio}
            className="mt-4 rounded-md border border-[#D4D6DC] bg-white px-4 py-2 text-xs font-semibold text-[#141619] hover:bg-[#F3F4F6]"
          >
            Create First Take
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E3E4E8] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#ECEDF0] bg-[#FAFBFB] text-xs font-semibold text-[#5A606D]">
                  <th className="px-5 py-3">Take</th>
                  <th className="px-5 py-3">Voices</th>
                  <th className="px-5 py-3">Language &amp; Style</th>
                  <th className="px-5 py-3 text-right">Duration</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {clips.map((clip) => {
                  const isActive = clip.id === activeClipId;
                  return (
                    <tr
                      key={clip.id}
                      className={isActive ? 'bg-[#F0F4F8]' : 'hover:bg-[#FAFBFB]'}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#141619]">{clip.title}</p>
                        <p className="mt-0.5 font-mono-tabular text-xs text-[#616773]">
                          {clip.createdAt}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-[#353A44]">
                        {clip.voiceLabel}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#5A606D]">
                        {clip.languageCode} · {clip.styleLabel}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular text-xs font-medium text-[#141619]">
                        {formatTimecode(clip.durationSeconds)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectClip(clip)}
                            className="inline-flex items-center gap-1 rounded border border-[#D4D6DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141619] hover:bg-[#F3F4F6]"
                          >
                            <Play aria-hidden="true" className="h-3 w-3" />
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownload(clip)}
                            aria-label={`Download ${clip.filename}`}
                            className="inline-flex items-center gap-1 rounded border border-[#D4D6DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141619] hover:bg-[#F3F4F6]"
                          >
                            <Download aria-hidden="true" className="h-3 w-3" />
                            WAV
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteClip(clip.id)}
                            aria-label={`Delete ${clip.title}`}
                            className="rounded border border-[#E3E4E8] bg-white p-1.5 text-[#616773] hover:text-[#DC2626]"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
