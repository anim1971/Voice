import {
  ALL_VOICES,
  LANGUAGE_OPTIONS,
  STYLE_PRESETS,
  type LanguageCode,
  type StylePresetId,
  type VoicePreset,
} from '../data/voices.ts';

export type StudioMode = 'single' | 'dialogue';
export type GeminiTtsModel = 'gemini-3.8-flash-tts';
export const GEMINI_TTS_MODEL: GeminiTtsModel = 'gemini-3.8-flash-tts';
export const MAX_SCRIPT_CHARS = 20000;

export interface VoiceFilterOptions {
  showFemale: boolean;
  searchQuery: string;
}

export interface StylePromptParams {
  languageCode: LanguageCode;
  styleId: StylePresetId;
  speed: number;
  pitch: number;
  customDirection?: string;
}

export interface DialogueTurn {
  speakerKey: 'hostA' | 'hostB';
  speakerLabel: string;
  text: string;
}

export interface TtsValidationInput {
  mode: StudioMode;
  text: string;
  voiceName: string;
  hostAVoice: string;
  hostBVoice: string;
  hostAName: string;
  hostBName: string;
}

export interface TtsValidationResult {
  valid: boolean;
  error?: string;
  turns?: DialogueTurn[];
}

export interface WavMetrics {
  isValidWav: boolean;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  dataBytes: number;
  durationSeconds: number;
  peaks: number[];
}

/**
 * Filter voices male-first by default, optionally revealing female voices and matching search text.
 */
export function filterVoices(
  voices: VoicePreset[],
  { showFemale, searchQuery }: VoiceFilterOptions,
): VoicePreset[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return voices.filter((voice) => {
    if (!showFemale && voice.gender !== 'male') {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      voice.name.toLowerCase().includes(normalizedQuery) ||
      voice.timbre.toLowerCase().includes(normalizedQuery) ||
      voice.character.toLowerCase().includes(normalizedQuery) ||
      voice.bestFor.toLowerCase().includes(normalizedQuery)
    );
  });
}

/**
 * Select the Gemini TTS model. Both single narration and dialogue use gemini-3.8-flash-tts.
 */
export function selectGeminiTtsModel(_mode: StudioMode): GeminiTtsModel {
  return GEMINI_TTS_MODEL;
}

/**
 * Describe numeric speed & pitch sliders as clear vocal direction cues for Gemini speechMetadata.style.
 */
export function describeSpeedAndPitch(speed: number, pitch: number): string {
  const parts: string[] = [];

  if (speed <= 0.85) {
    parts.push('Speak at a slow, deliberate pace');
  } else if (speed < 0.96) {
    parts.push('Speak at a slightly unhurried pace');
  } else if (speed > 1.18) {
    parts.push('Speak at a brisk, energetic pace');
  } else if (speed > 1.05) {
    parts.push('Speak at a slightly brisk pace');
  } else {
    parts.push('Speak at a natural, balanced pace');
  }

  if (pitch <= -3) {
    parts.push('with a noticeably deeper, lower vocal register');
  } else if (pitch <= -1) {
    parts.push('with a slightly lower, grounded vocal pitch');
  } else if (pitch >= 3) {
    parts.push('with a brighter, higher vocal register');
  } else if (pitch >= 1) {
    parts.push('with a slightly elevated, crisp vocal pitch');
  } else {
    parts.push('with a natural vocal pitch');
  }

  return `${parts.join(' ')}.`;
}

/**
 * Compose full speechMetadata.style directive from language, style preset, speed, pitch, and optional custom notes.
 */
export function buildSpeechStylePrompt({
  languageCode,
  styleId,
  speed,
  pitch,
  customDirection,
}: StylePromptParams): string {
  const lang = LANGUAGE_OPTIONS.find((l) => l.code === languageCode) ?? LANGUAGE_OPTIONS[0];
  const style = STYLE_PRESETS.find((s) => s.id === styleId) ?? STYLE_PRESETS[0];

  const segments = [
    lang.directive,
    style.directive,
    describeSpeedAndPitch(speed, pitch),
  ];

  const trimmedCustom = customDirection?.trim();
  if (trimmedCustom) {
    segments.push(trimmedCustom);
  }

  return segments.join(' ');
}

/**
 * Parse a two-host dialogue script into speaker turns.
 * Recognizes "Host A:", "Host B:", or custom host names followed by ":" (or full-width "：").
 */
export function parseDialogueScript(
  scriptText: string,
  hostAName = 'Host A',
  hostBName = 'Host B',
): DialogueTurn[] {
  const cleanHostA = hostAName.trim() || 'Host A';
  const cleanHostB = hostBName.trim() || 'Host B';
  const lines = scriptText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const turns: DialogueTurn[] = [];
  let lastSpeakerKey: 'hostA' | 'hostB' = 'hostA';

  for (const line of lines) {
    const colonIdx = line.search(/[:：]/);
    if (colonIdx > 0 && colonIdx <= 32) {
      const prefix = line.slice(0, colonIdx).trim();
      const body = line.slice(colonIdx + 1).trim();
      const lowerPrefix = prefix.toLowerCase();

      const isHostA =
        lowerPrefix === cleanHostA.toLowerCase() ||
        lowerPrefix === 'host a' ||
        lowerPrefix === 'speaker 1' ||
        lowerPrefix === 'speaker a' ||
        lowerPrefix === 'a';

      const isHostB =
        lowerPrefix === cleanHostB.toLowerCase() ||
        lowerPrefix === 'host b' ||
        lowerPrefix === 'speaker 2' ||
        lowerPrefix === 'speaker b' ||
        lowerPrefix === 'b';

      if (isHostA && body) {
        lastSpeakerKey = 'hostA';
        turns.push({ speakerKey: 'hostA', speakerLabel: cleanHostA, text: body });
        continue;
      }
      if (isHostB && body) {
        lastSpeakerKey = 'hostB';
        turns.push({ speakerKey: 'hostB', speakerLabel: cleanHostB, text: body });
        continue;
      }
    }

    // If no explicit speaker prefix, alternate or attach cleanly
    if (turns.length === 0) {
      turns.push({ speakerKey: 'hostA', speakerLabel: cleanHostA, text: line });
      lastSpeakerKey = 'hostA';
    } else {
      const nextKey: 'hostA' | 'hostB' = lastSpeakerKey === 'hostA' ? 'hostB' : 'hostA';
      const nextLabel = nextKey === 'hostA' ? cleanHostA : cleanHostB;
      turns.push({ speakerKey: nextKey, speakerLabel: nextLabel, text: line });
      lastSpeakerKey = nextKey;
    }
  }

  return turns;
}

/**
 * Validate TTS generation input before sending to backend.
 */
export function validateTtsRequest(input: TtsValidationInput): TtsValidationResult {
  const trimmed = input.text.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a Bangla or English script before generating audio.' };
  }
  if (trimmed.length > MAX_SCRIPT_CHARS) {
    return {
      valid: false,
      error: `Script is ${trimmed.length} characters. Keep scripts under ${MAX_SCRIPT_CHARS.toLocaleString()} characters per take.`,
    };
  }

  const validIds = new Set(ALL_VOICES.map((v) => v.id));

  if (input.mode === 'single') {
    if (!validIds.has(input.voiceName)) {
      return { valid: false, error: 'Please select a valid Gemini voice preset.' };
    }
    return { valid: true };
  }

  if (!validIds.has(input.hostAVoice) || !validIds.has(input.hostBVoice)) {
    return { valid: false, error: 'Please select valid Gemini voices for both Host A and Host B.' };
  }

  const cleanHostA = input.hostAName.trim() || 'Host A';
  const cleanHostB = input.hostBName.trim() || 'Host B';
  if (cleanHostA.toLowerCase() === cleanHostB.toLowerCase()) {
    return {
      valid: false,
      error: 'Host A and Host B need distinct speaker names for two-host dialogue.',
    };
  }

  const turns = parseDialogueScript(trimmed, cleanHostA, cleanHostB);
  if (turns.length === 0) {
    return { valid: false, error: 'Add at least one dialogue line using "Host A:" and "Host B:".' };
  }

  return { valid: true, turns };
}

/**
 * Parse a 44-byte RIFF WAV header and extract duration + normalized RMS waveform peaks.
 */
export function extractWavMetrics(bytes: Uint8Array, barCount = 72): WavMetrics {
  const fallback: WavMetrics = {
    isValidWav: false,
    sampleRate: 24000,
    channels: 1,
    bitsPerSample: 16,
    dataBytes: 0,
    durationSeconds: 0,
    peaks: new Array(barCount).fill(0.15),
  };

  if (bytes.byteLength < 44) {
    return fallback;
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const riff =
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === 'RIFF';
  const wave =
    String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === 'WAVE';

  if (!riff || !wave) {
    return fallback;
  }

  const channels = view.getUint16(22, true) || 1;
  const sampleRate = view.getUint32(24, true) || 24000;
  const bitsPerSample = view.getUint16(34, true) || 16;

  // Locate the 'data' subchunk safely (usually at byte 36, but handle extra metadata chunks)
  let offset = 12;
  let dataOffset = 44;
  let dataBytes = Math.max(0, bytes.byteLength - 44);

  while (offset + 8 <= bytes.byteLength) {
    const chunkId = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3],
    );
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataBytes = Math.min(chunkSize, bytes.byteLength - dataOffset);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  const bytesPerSample = Math.max(1, bitsPerSample / 8);
  const totalSamples = Math.floor(dataBytes / (bytesPerSample * channels));
  const durationSeconds = sampleRate > 0 ? totalSamples / sampleRate : 0;

  if (totalSamples <= 0 || bitsPerSample !== 16) {
    return {
      isValidWav: true,
      sampleRate,
      channels,
      bitsPerSample,
      dataBytes,
      durationSeconds,
      peaks: new Array(barCount).fill(0.15),
    };
  }

  const step = Math.max(1, Math.floor(totalSamples / barCount));
  const peaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < barCount; i++) {
    const startSample = i * step;
    const endSample = Math.min(totalSamples, startSample + step);
    let sumSq = 0;
    let count = 0;

    // Sample stride inside bucket for speed on long clips
    const innerStride = Math.max(1, Math.floor((endSample - startSample) / 64));
    for (let s = startSample; s < endSample; s += innerStride) {
      const bytePos = dataOffset + s * channels * 2;
      if (bytePos + 1 < bytes.byteLength) {
        const sampleVal = view.getInt16(bytePos, true) / 32768;
        sumSq += sampleVal * sampleVal;
        count++;
      }
    }

    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    if (rms > maxPeak) maxPeak = rms;
    peaks.push(rms);
  }

  const normalizedPeaks = peaks.map((p) => {
    const scaled = p / maxPeak;
    return Math.max(0.08, Math.min(1, Number(scaled.toFixed(3))));
  });

  return {
    isValidWav: true,
    sampleRate,
    channels,
    bitsPerSample,
    dataBytes,
    durationSeconds,
    peaks: normalizedPeaks,
  };
}

/**
 * Format seconds into MM:SS for tabular timecode readouts.
 */
export function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Generate a clean, descriptive WAV filename for downloads.
 */
export function buildExportFilename(params: {
  mode: StudioMode;
  voiceName: string;
  hostBVoice?: string;
  languageCode: LanguageCode;
}): string {
  const sanitize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const lang = sanitize(params.languageCode);
  if (params.mode === 'dialogue') {
    const v1 = sanitize(params.voiceName);
    const v2 = sanitize(params.hostBVoice || 'host-b');
    return `kantho-dialogue-${v1}-${v2}-${lang}.wav`;
  }
  return `kantho-${sanitize(params.voiceName)}-${lang}.wav`;
}
