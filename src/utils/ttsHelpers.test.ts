import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_VOICES, MALE_VOICES } from '../data/voices';
import {
  buildExportFilename,
  buildSpeechStylePrompt,
  extractWavMetrics,
  filterVoices,
  formatTimecode,
  MAX_SCRIPT_CHARS,
  parseDialogueScript,
  selectGeminiTtsModel,
  validateTtsRequest,
} from './ttsHelpers';

const EXPECTED_16_MALE_VOICES = [
  'Charon',
  'Fenrir',
  'Puck',
  'Orus',
  'Achird',
  'Algenib',
  'Algieba',
  'Alnilam',
  'Enceladus',
  'Iapetus',
  'Rasalgethi',
  'Sadachbia',
  'Sadaltager',
  'Schedar',
  'Umbriel',
  'Zubenelgenubi',
];

test('MALE_VOICES includes all 16 required Gemini TTS male presets', () => {
  assert.equal(MALE_VOICES.length, 16);
  const ids = MALE_VOICES.map((v) => v.id);
  for (const expected of EXPECTED_16_MALE_VOICES) {
    assert.ok(ids.includes(expected), `Missing male voice preset: ${expected}`);
  }
});

test('filterVoices defaults to male-only and expands when showFemale is true', () => {
  const maleOnly = filterVoices(ALL_VOICES, { showFemale: false, searchQuery: '' });
  assert.equal(maleOnly.length, 16);
  assert.ok(maleOnly.every((v) => v.gender === 'male'));

  const withFemale = filterVoices(ALL_VOICES, { showFemale: true, searchQuery: '' });
  assert.ok(withFemale.length > 16);
  assert.ok(withFemale.some((v) => v.gender === 'female'));

  const searchCharon = filterVoices(ALL_VOICES, { showFemale: false, searchQuery: 'charon' });
  assert.equal(searchCharon.length, 1);
  assert.equal(searchCharon[0].id, 'Charon');
});

test('selectGeminiTtsModel always returns gemini-3.8-flash-tts', () => {
  assert.equal(selectGeminiTtsModel('dialogue'), 'gemini-3.8-flash-tts');
  assert.equal(selectGeminiTtsModel('single'), 'gemini-3.8-flash-tts');
});

test('buildSpeechStylePrompt combines Bangla bn-BD directive, style preset, speed, and pitch', () => {
  const prompt = buildSpeechStylePrompt({
    languageCode: 'bn-BD',
    styleId: 'documentary',
    speed: 0.85,
    pitch: -3,
    customDirection: 'Emphasize river names softly.',
  });

  assert.match(prompt, /Bangladeshi Bengali \(bn-BD\)/);
  assert.match(prompt, /documentary narrator/i);
  assert.match(prompt, /slow, deliberate pace/i);
  assert.match(prompt, /deeper, lower vocal register/i);
  assert.match(prompt, /Emphasize river names softly\./);
});

test('parseDialogueScript splits Bangla and English speaker turns cleanly', () => {
  const script = `Host A: স্বাগতম সবাইকে আমাদের পডকাস্টে।
Host B: ধন্যবাদ! আজকের বিষয়টি দারুণ।
Rahim: Wait—what if someone writes another line?`;

  const turns = parseDialogueScript(script, 'Host A', 'Host B');
  assert.equal(turns.length, 3);
  assert.equal(turns[0].speakerKey, 'hostA');
  assert.equal(turns[0].text, 'স্বাগতম সবাইকে আমাদের পডকাস্টে।');
  assert.equal(turns[1].speakerKey, 'hostB');
  assert.equal(turns[1].text, 'ধন্যবাদ! আজকের বিষয়টি দারুণ।');
  assert.equal(turns[2].speakerKey, 'hostA');
});

test('validateTtsRequest validates empty text, duplicate host names, and valid requests', () => {
  const emptyRes = validateTtsRequest({
    mode: 'single',
    text: '   ',
    voiceName: 'Charon',
    hostAVoice: 'Charon',
    hostBVoice: 'Puck',
    hostAName: 'Host A',
    hostBName: 'Host B',
  });
  assert.equal(emptyRes.valid, false);

  const dupHostRes = validateTtsRequest({
    mode: 'dialogue',
    text: 'Alex: Hello\nAlex: World',
    voiceName: 'Charon',
    hostAVoice: 'Charon',
    hostBVoice: 'Puck',
    hostAName: 'Alex',
    hostBName: 'alex',
  });
  assert.equal(dupHostRes.valid, false);

  const okRes = validateTtsRequest({
    mode: 'dialogue',
    text: 'Host A: হ্যালো।\nHost B: কেমন আছেন?',
    voiceName: 'Charon',
    hostAVoice: 'Charon',
    hostBVoice: 'Puck',
    hostAName: 'Host A',
    hostBName: 'Host B',
  });
  assert.equal(okRes.valid, true);
  assert.equal(okRes.turns?.length, 2);

  assert.equal(MAX_SCRIPT_CHARS, 20000);
  const atLimitRes = validateTtsRequest({
    mode: 'single',
    text: 'a'.repeat(20000),
    voiceName: 'Charon',
    hostAVoice: 'Charon',
    hostBVoice: 'Puck',
    hostAName: 'Host A',
    hostBName: 'Host B',
  });
  assert.equal(atLimitRes.valid, true);

  const overLimitRes = validateTtsRequest({
    mode: 'single',
    text: 'a'.repeat(20001),
    voiceName: 'Charon',
    hostAVoice: 'Charon',
    hostBVoice: 'Puck',
    hostAName: 'Host A',
    hostBName: 'Host B',
  });
  assert.equal(overLimitRes.valid, false);
  assert.match(overLimitRes.error || '', /20,000/);
});

test('extractWavMetrics parses 24kHz 16-bit mono WAV header and extracts duration and peaks', () => {
  const sampleRate = 24000;
  const durationSec = 1;
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF header
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  // Write a sine wave
  for (let i = 0; i < numSamples; i++) {
    const val = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 16000);
    view.setInt16(44 + i * 2, val, true);
  }

  const metrics = extractWavMetrics(new Uint8Array(buffer), 40);
  assert.equal(metrics.isValidWav, true);
  assert.equal(metrics.sampleRate, 24000);
  assert.equal(metrics.channels, 1);
  assert.equal(metrics.bitsPerSample, 16);
  assert.equal(metrics.durationSeconds, 1);
  assert.equal(metrics.peaks.length, 40);
  assert.ok(metrics.peaks.every((p) => p >= 0.08 && p <= 1));
});

test('formatTimecode and buildExportFilename return predictable formats', () => {
  assert.equal(formatTimecode(0), '00:00');
  assert.equal(formatTimecode(65.9), '01:05');
  assert.equal(
    buildExportFilename({
      mode: 'single',
      voiceName: 'Charon',
      languageCode: 'bn-BD',
    }),
    'kantho-charon-bn-bd.wav',
  );
  assert.equal(
    buildExportFilename({
      mode: 'dialogue',
      voiceName: 'Charon',
      hostBVoice: 'Puck',
      languageCode: 'bn-BD',
    }),
    'kantho-dialogue-charon-puck-bn-bd.wav',
  );
});
