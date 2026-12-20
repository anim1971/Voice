export type VoiceGender = 'male' | 'female';

export interface VoicePreset {
  id: string;
  name: string;
  gender: VoiceGender;
  timbre: string;
  character: string;
  bestFor: string;
}

export type LanguageCode = 'bn-BD' | 'bn-IN' | 'en-US' | 'en-GB';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  nativeLabel: string;
  directive: string;
}

export type StylePresetId =
  | 'documentary'
  | 'news'
  | 'storyteller'
  | 'explainer'
  | 'energetic';

export interface StylePreset {
  id: StylePresetId;
  label: string;
  shortDesc: string;
  directive: string;
}

export interface SampleScript {
  id: string;
  title: string;
  language: LanguageCode;
  mode: 'single' | 'dialogue';
  styleId: StylePresetId;
  text: string;
}

export const MALE_VOICES: VoicePreset[] = [
  {
    id: 'Charon',
    name: 'Charon',
    gender: 'male',
    timbre: 'Deep Baritone',
    character: 'Steady, authoritative, resonant warmth',
    bestFor: 'Documentary · News',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    gender: 'male',
    timbre: 'Gravelly Bass',
    character: 'Commanding, textured, cinematic weight',
    bestFor: 'Storyteller · Trailers',
  },
  {
    id: 'Puck',
    name: 'Puck',
    gender: 'male',
    timbre: 'Bright Tenor',
    character: 'Lively, articulate, conversational spark',
    bestFor: 'Energetic Host · Dialogue',
  },
  {
    id: 'Orus',
    name: 'Orus',
    gender: 'male',
    timbre: 'Crisp Baritone',
    character: 'Broadcast-ready, composed, clear diction',
    bestFor: 'News Anchor · Briefings',
  },
  {
    id: 'Achird',
    name: 'Achird',
    gender: 'male',
    timbre: 'Warm Mid-Low',
    character: 'Approachable, natural, calm reassurance',
    bestFor: 'Calm Explainer · Guides',
  },
  {
    id: 'Algenib',
    name: 'Algenib',
    gender: 'male',
    timbre: 'Rich Bass-Baritone',
    character: 'Grounded, measured, thoughtful gravity',
    bestFor: 'Documentary · Essays',
  },
  {
    id: 'Algieba',
    name: 'Algieba',
    gender: 'male',
    timbre: 'Smooth Baritone',
    character: 'Velvety, lyrical, unhurried cadence',
    bestFor: 'Storyteller · Audiobooks',
  },
  {
    id: 'Alnilam',
    name: 'Alnilam',
    gender: 'male',
    timbre: 'Firm Mid-Tone',
    character: 'Direct, confident, sharp articulation',
    bestFor: 'News Anchor · Corporate',
  },
  {
    id: 'Enceladus',
    name: 'Enceladus',
    gender: 'male',
    timbre: 'Soft Baritone',
    character: 'Gentle, breathy, intimate microphone feel',
    bestFor: 'Calm Explainer · Poetry',
  },
  {
    id: 'Iapetus',
    name: 'Iapetus',
    gender: 'male',
    timbre: 'Clear Tenor-Baritone',
    character: 'Curious, balanced, clean pacing',
    bestFor: 'Explainer · Podcasts',
  },
  {
    id: 'Rasalgethi',
    name: 'Rasalgethi',
    gender: 'male',
    timbre: 'Seasoned Baritone',
    character: 'Reflective, mature, narrative depth',
    bestFor: 'Documentary · History',
  },
  {
    id: 'Sadachbia',
    name: 'Sadachbia',
    gender: 'male',
    timbre: 'Light Tenor',
    character: 'Upbeat, agile, modern host energy',
    bestFor: 'Energetic Host · Dialogue',
  },
  {
    id: 'Sadaltager',
    name: 'Sadaltager',
    gender: 'male',
    timbre: 'Balanced Mid-Range',
    character: 'Informative, neutral, steady focus',
    bestFor: 'News · Tutorials',
  },
  {
    id: 'Schedar',
    name: 'Schedar',
    gender: 'male',
    timbre: 'Earthy Baritone',
    character: 'Candid, conversational, natural rhythm',
    bestFor: 'Dialogue · Storytelling',
  },
  {
    id: 'Umbriel',
    name: 'Umbriel',
    gender: 'male',
    timbre: 'Low Velvet',
    character: 'Quietly dramatic, poised, late-night tone',
    bestFor: 'Deep Storyteller · Drama',
  },
  {
    id: 'Zubenelgenubi',
    name: 'Zubenelgenubi',
    gender: 'male',
    timbre: 'Resonant Baritone',
    character: 'Formal, dignified, ceremonial clarity',
    bestFor: 'Documentary · Announcements',
  },
];

export const FEMALE_VOICES: VoicePreset[] = [
  {
    id: 'Kore',
    name: 'Kore',
    gender: 'female',
    timbre: 'Clear Mezzo',
    character: 'Polished, poised, natural clarity',
    bestFor: 'News · Explainer',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    gender: 'female',
    timbre: 'Bright Alto',
    character: 'Breezy, expressive, conversational flow',
    bestFor: 'Energetic Host · Dialogue',
  },
  {
    id: 'Aoede',
    name: 'Aoede',
    gender: 'female',
    timbre: 'Warm Soprano',
    character: 'Melodic, gentle, engaging delivery',
    bestFor: 'Storyteller · Narration',
  },
  {
    id: 'Leda',
    name: 'Leda',
    gender: 'female',
    timbre: 'Youthful Soprano',
    character: 'Fresh, articulate, uplifting presence',
    bestFor: 'Explainer · Guides',
  },
  {
    id: 'Callirrhoe',
    name: 'Callirrhoe',
    gender: 'female',
    timbre: 'Smooth Alto',
    character: 'Relaxed, thoughtful, natural warmth',
    bestFor: 'Calm Explainer · Podcasts',
  },
  {
    id: 'Autonoe',
    name: 'Autonoe',
    gender: 'female',
    timbre: 'Bright Mid-Range',
    character: 'Crisp, upbeat, steady cadence',
    bestFor: 'News · Briefings',
  },
  {
    id: 'Despina',
    name: 'Despina',
    gender: 'female',
    timbre: 'Soft Mezzo',
    character: 'Intimate, soothing, even pacing',
    bestFor: 'Storyteller · Audiobooks',
  },
  {
    id: 'Erinome',
    name: 'Erinome',
    gender: 'female',
    timbre: 'Focused Alto',
    character: 'Composed, informative, clear enunciation',
    bestFor: 'Documentary · Reports',
  },
  {
    id: 'Gacrux',
    name: 'Gacrux',
    gender: 'female',
    timbre: 'Mature Alto',
    character: 'Assured, grounded, editorial authority',
    bestFor: 'Documentary · News',
  },
  {
    id: 'Laomedeia',
    name: 'Laomedeia',
    gender: 'female',
    timbre: 'Lively Mezzo',
    character: 'Animated, warm, engaging host tone',
    bestFor: 'Energetic Host · Dialogue',
  },
  {
    id: 'Pulcherrima',
    name: 'Pulcherrima',
    gender: 'female',
    timbre: 'Expressive Soprano',
    character: 'Forward, vivid, theatrical range',
    bestFor: 'Storyteller · Drama',
  },
  {
    id: 'Sulafat',
    name: 'Sulafat',
    gender: 'female',
    timbre: 'Warm Mezzo',
    character: 'Friendly, reassuring, balanced rhythm',
    bestFor: 'Calm Explainer · Tutorials',
  },
  {
    id: 'Vindemiatrix',
    name: 'Vindemiatrix',
    gender: 'female',
    timbre: 'Gentle Alto',
    character: 'Reflective, unhurried, serene depth',
    bestFor: 'Documentary · Essays',
  },
  {
    id: 'Achernar',
    name: 'Achernar',
    gender: 'female',
    timbre: 'Light Soprano',
    character: 'Clean, airy, precise articulation',
    bestFor: 'Explainer · Narration',
  },
];

export const ALL_VOICES: VoicePreset[] = [...MALE_VOICES, ...FEMALE_VOICES];

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'bn-BD',
    label: 'Bangla - Bangladesh',
    shortLabel: 'Bangla (BD)',
    nativeLabel: 'বাংলা (বাংলাদেশ)',
    directive:
      'Speak in natural Bangladeshi Bengali (bn-BD) with authentic Dhaka pronunciation, vowel resonance, and natural cadence.',
  },
  {
    code: 'bn-IN',
    label: 'Bangla - India',
    shortLabel: 'Bangla (IN)',
    nativeLabel: 'বাংলা (ভারত)',
    directive:
      'Speak in natural Indian Bengali (bn-IN) with refined Kolkata pronunciation and literary cadence.',
  },
  {
    code: 'en-US',
    label: 'English - US',
    shortLabel: 'English (US)',
    nativeLabel: 'English (United States)',
    directive:
      'Speak in natural American English (en-US) with clear, modern studio diction.',
  },
  {
    code: 'en-GB',
    label: 'English - UK',
    shortLabel: 'English (UK)',
    nativeLabel: 'English (United Kingdom)',
    directive:
      'Speak in natural British English (en-GB) with measured, crisp diction.',
  },
];

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'documentary',
    label: 'Documentary Narrator',
    shortDesc: 'Measured, cinematic gravitas',
    directive:
      'Deliver as an authoritative documentary narrator with measured pauses, steady breath control, and quiet gravitas.',
  },
  {
    id: 'news',
    label: 'News Anchor',
    shortDesc: 'Crisp, broadcast authority',
    directive:
      'Deliver as a seasoned television news anchor with crisp articulation, confident projection, and journalistic neutrality.',
  },
  {
    id: 'storyteller',
    label: 'Deep Storyteller',
    shortDesc: 'Warm, immersive cadence',
    directive:
      'Deliver as a deep, atmospheric storyteller with rich emotional texture, unhurried pacing, and vivid imagery.',
  },
  {
    id: 'explainer',
    label: 'Calm Explainer',
    shortDesc: 'Clear, steady guidance',
    directive:
      'Deliver as a calm, patient explainer with clear emphasis on key ideas, warm reassurance, and accessible rhythm.',
  },
  {
    id: 'energetic',
    label: 'Energetic Host',
    shortDesc: 'Upbeat, conversational drive',
    directive:
      'Deliver as an engaging, energetic podcast host with lively inflection, natural momentum, and conversational warmth.',
  },
];

export const SAMPLE_SCRIPTS: SampleScript[] = [
  {
    id: 'bn-bd-doc',
    title: 'Padma River Documentary',
    language: 'bn-BD',
    mode: 'single',
    styleId: 'documentary',
    text: 'ভোরের কুয়াশা কেটে যখন পদ্মার বুকে প্রথম সূর্যের আলো পড়ে, তখন নদীর দুই পাড়ে জেগে ওঠে এক নতুন জীবন। শতাব্দীর পর শতাব্দী ধরে এই বিশাল জলরাশি বাংলাদেশের মানুষের গল্প, সংগ্রাম আর স্বপ্নের নীরব সাক্ষী হয়ে আছে।',
  },
  {
    id: 'bn-bd-news',
    title: 'Dhaka Evening Bulletin',
    language: 'bn-BD',
    mode: 'single',
    styleId: 'news',
    text: 'শুভ সন্ধ্যা। আজকের প্রধান সংবাদে আপনাদের স্বাগত জানাচ্ছি। রাজধানী ঢাকা ও আশেপাশের অঞ্চলে আজ সকাল থেকেই আকাশ মেঘলা ছিল এবং আবহাওয়া অধিদপ্তর জানিয়েছে আগামী চব্বিশ ঘণ্টায় হালকা থেকে মাঝারি বৃষ্টিপাতের সম্ভাবনা রয়েছে।',
  },
  {
    id: 'bn-bd-story',
    title: 'Monsoon Night Story',
    language: 'bn-BD',
    mode: 'single',
    styleId: 'storyteller',
    text: 'রাত তখন গভীর। টিনের চালে বৃষ্টির একটানা শব্দ যেন কোনো পুরনো দিনের সুর বাজিয়ে চলেছে। জানালার পাশে বসে রফিক ভাবছিল, শহরের এই কোলাহল ছেড়ে বহু দূরে তার গ্রামের শান্ত পুকুরঘাটের কথা।',
  },
  {
    id: 'bn-in-essay',
    title: 'Kolkata Morning Essay',
    language: 'bn-IN',
    mode: 'single',
    styleId: 'explainer',
    text: 'কলেজ স্ট্রিটের পুরনো বইয়ের দোকানগুলোতে হাঁটতে গেলে মনে হয় সময় যেন এখানে একটু ধীরে চলে। প্রতিটি মলাটের ভেতর লুকিয়ে আছে বাংলা সাহিত্যের অগণিত অধ্যায় আর পাঠকের দীর্ঘশ্বাস।',
  },
  {
    id: 'en-us-doc',
    title: 'Deep Ocean Narration',
    language: 'en-US',
    mode: 'single',
    styleId: 'documentary',
    text: 'Two thousand meters beneath the surface, sunlight disappears completely. Yet even in this crushing darkness, hydrothermal vents sustain entire ecosystems that have thrived untouched for millions of years.',
  },
  {
    id: 'en-gb-news',
    title: 'London Tech Briefing',
    language: 'en-GB',
    mode: 'single',
    styleId: 'news',
    text: 'Good evening. Engineers across Europe have completed the first phase of the next-generation acoustic research network, promising clearer speech synthesis across low-resource regional languages.',
  },
  {
    id: 'bn-bd-dialogue',
    title: 'Bangla Tech Podcast (Two Hosts)',
    language: 'bn-BD',
    mode: 'dialogue',
    styleId: 'energetic',
    text: `Host A: স্বাগতম সবাইকে আমাদের আজকের আড্ডায়! <breath> আজ আমরা কথা বলব বাংলা ভয়েস টেকনোলজি নিয়ে।
Host B: একদম ঠিক বলেছ, |হ্যাঁ| এখন বাংলা উচ্চারণেও কৃত্রিম কণ্ঠস্বর অনেক বেশি স্বাভাবিক শোনায়।
Host A: সবচেয়ে দারুণ ব্যাপার হলো, ডকুমেন্টারি থেকে শুরু করে পডকাস্ট—সব জায়গাতেই স্পষ্ট ঢাকাইয়া বা প্রমিত বাংলা ব্যবহার করা যাচ্ছে।
Host B: |হুম| আর শব্দের বিরতি ও আবেগটাও এখন আগের চেয়ে অনেক নিখুঁত।`,
  },
  {
    id: 'en-us-dialogue',
    title: 'Studio Craft Dialogue (Two Hosts)',
    language: 'en-US',
    mode: 'dialogue',
    styleId: 'energetic',
    text: `Host A: Welcome back to the mastering desk! <breath> Today we are testing dual male vocal dynamics for long-form storytelling.
Host B: Yeah, |mhm| the contrast between a deep baritone anchor and a brighter conversational tenor changes the whole energy of a script.
Host A: Exactly. Notice how natural pacing and subtle pauses keep the listener engaged without rushing the point.
Host B: <laugh> Couldn't agree more. Let's hear how it sounds on the monitors.`,
  },
];
