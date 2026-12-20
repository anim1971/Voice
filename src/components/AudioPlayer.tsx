import React, { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { formatTimecode } from '../utils/ttsHelpers';

export interface GeneratedAudioClip {
  id: string;
  url: string;
  filename: string;
  title: string;
  voiceLabel: string;
  languageCode: string;
  styleLabel: string;
  modelUsed: string;
  sampleRate: number;
  durationSeconds: number;
  peaks: number[];
  createdAt: string;
}

interface AudioPlayerProps {
  clip: GeneratedAudioClip | null;
  isGenerating: boolean;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ clip, isGenerating }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Sync audio element when clip changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(clip?.durationSeconds || 0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [clip?.id]);

  // Keep playbackRate synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Animation loop for smooth playhead updates while playing
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (audioRef.current && !audioRef.current.paused) {
        setCurrentTime(audioRef.current.currentTime);
        rafId = requestAnimationFrame(tick);
      }
    };
    if (isPlaying) {
      rafId = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Draw waveform onto canvas whenever peaks, progress, or resize changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !clip) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = Math.floor(rect.height) || 72;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const peaks = clip.peaks.length > 0 ? clip.peaks : [0.2, 0.4, 0.3];
    const barCount = peaks.length;
    const gap = 3;
    const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
    const totalDur = duration > 0 ? duration : clip.durationSeconds || 1;
    const progressRatio = Math.max(0, Math.min(1, currentTime / totalDur));
    const midY = height / 2;

    for (let i = 0; i < barCount; i++) {
      const x = i * (barWidth + gap);
      const barCenterRatio = (i + 0.5) / barCount;
      const amp = Math.max(0.08, Math.min(1, peaks[i]));
      const barHeight = Math.max(6, amp * (height - 14));
      const y = midY - barHeight / 2;

      ctx.fillStyle = barCenterRatio <= progressRatio ? '#1E3A5F' : '#CFD4DC';
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 1.5);
      ctx.fill();
    }

    ctx.restore();
  }, [clip, currentTime, duration]);

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !clip) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = async () => {
    const audio = audioRef.current;
    if (!audio || !clip) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleWaveformClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const audio = audioRef.current;
    if (!canvas || !audio || !clip) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = rect.width > 0 ? clickX / rect.width : 0;
    const totalDur = duration > 0 ? duration : clip.durationSeconds;
    const targetTime = ratio * totalDur;

    audio.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleDownload = () => {
    if (!clip) return;
    const link = document.createElement('a');
    link.href = clip.url;
    link.download = clip.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const displayDuration = duration > 0 ? duration : clip?.durationSeconds || 0;

  return (
    <section
      aria-label="Audio output and waveform player"
      className="rounded-lg border border-[#E3E4E8] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#141619]">Master Output</h2>
          {clip ? (
            <p className="mt-0.5 text-xs text-[#616773]">
              {clip.voiceLabel} · {clip.languageCode} · {clip.styleLabel} ·{' '}
              <span className="font-mono-tabular">{Math.round(clip.sampleRate / 1000)}kHz WAV</span>
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-[#616773]">
              Generated WAV audio and interactive waveform appear here.
            </p>
          )}
        </div>

        {clip && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C49] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5" />
            Download Audio
          </button>
        )}
      </div>

      {isGenerating && !clip ? (
        <div className="mt-5 flex h-24 items-center justify-center rounded-md border border-[#ECEDF0] bg-[#FAFBFB]">
          <p className="text-sm font-medium text-[#4B515C]">
            Synthesizing Gemini studio audio...
          </p>
        </div>
      ) : !clip ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-md border border-dashed border-[#D4D6DC] bg-[#FAFBFB] px-4 py-7 text-center">
          <Volume2 aria-hidden="true" className="h-5 w-5 text-[#7A808C]" />
          <p className="mt-2 text-sm font-medium text-[#353A44]">No audio rendered yet</p>
          <p className="mt-1 max-w-md text-xs text-[#616773]">
            Pick a Bangla or English sample script above, select a male voice preset, and click Generate Speech.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <audio
            ref={audioRef}
            src={clip.url}
            onLoadedMetadata={() => {
              if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
                setDuration(audioRef.current.duration);
              }
            }}
            onTimeUpdate={() => {
              if (audioRef.current) {
                setCurrentTime(audioRef.current.currentTime);
              }
            }}
            onEnded={() => {
              setIsPlaying(false);
              if (audioRef.current) {
                setCurrentTime(audioRef.current.duration || displayDuration);
              }
            }}
            className="hidden"
          />

          <div className="rounded-md border border-[#ECEDF0] bg-[#FAFBFB] px-3 py-3">
            <canvas
              ref={canvasRef}
              data-testid="waveform-canvas"
              onClick={handleWaveformClick}
              aria-label="Audio waveform scrubber"
              className="h-[72px] w-full cursor-pointer"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                className="inline-flex items-center gap-2 rounded-md border border-[#1E3A5F] bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C49] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                {isPlaying ? (
                  <>
                    <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play aria-hidden="true" className="h-3.5 w-3.5" />
                    Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay audio from start"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D6DC] bg-white px-3.5 py-2 text-xs font-medium text-[#141619] transition-colors hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                Replay
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="font-mono-tabular text-xs font-medium text-[#353A44]">
                {formatTimecode(currentTime)} / {formatTimecode(displayDuration)}
              </div>

              <div className="flex items-center gap-1 rounded-md bg-[#F3F4F6] p-1">
                {[0.85, 1, 1.15].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`rounded px-2 py-1 font-mono-tabular text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      playbackRate === rate
                        ? 'bg-white text-[#141619] shadow-xs'
                        : 'text-[#616773] hover:text-[#141619]'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
