export type AgeMode = "all" | "toddler_1_2" | "kids_3_6";
export type VoicePreference = "auto" | "phonetic";

export interface AudioCardItem {
  id: string;
  teluguLabel: string;
  phoneticLabel: string;
  englishHint: string;
  spokenTelugu: string;
  spokenPhonetic: string;
  emoji: string;
  pack: "animals" | "words" | "colors" | "achulu" | "objects";
  bgClass: string;
  borderClass: string;
  accentTone?: number;
}

export const AUDIO_PACKS: Array<{
  id: AudioCardItem["pack"];
  teluguLabel: string;
  phoneticLabel: string;
  emoji: string;
}> = [
  { id: "animals", teluguLabel: "జంతువులు", phoneticLabel: "Animals", emoji: "🐮" },
  { id: "words", teluguLabel: "మొదటి మాటలు", phoneticLabel: "First Words", emoji: "🗣️" },
  { id: "achulu", teluguLabel: "అచ్చులు", phoneticLabel: "Vowels", emoji: "🔤" },
  { id: "colors", teluguLabel: "రంగులు", phoneticLabel: "Colors", emoji: "🎨" },
  { id: "objects", teluguLabel: "నా వస్తువులు", phoneticLabel: "Everyday", emoji: "🧸" },
];

export const AUDIO_CARDS: AudioCardItem[] = [
  // 1. జంతువులు (Animals)
  {
    id: "aavu",
    teluguLabel: "ఆవు",
    phoneticLabel: "Aavu",
    englishHint: "Cow",
    spokenTelugu: "ఆవు! అంబా!",
    spokenPhonetic: "Aa-vu! Am-baa!",
    emoji: "🐮",
    pack: "animals",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
    accentTone: 261.63,
  },
  {
    id: "baathu",
    teluguLabel: "బాతు",
    phoneticLabel: "Baathu",
    englishHint: "Duck",
    spokenTelugu: "బాతు! క్వాక్ క్వాక్!",
    spokenPhonetic: "Baa-thu! Quack quack!",
    emoji: "🦆",
    pack: "animals",
    bgClass: "bg-yellow-50",
    borderClass: "border-yellow-300",
    accentTone: 587.33,
  },
  {
    id: "simham",
    teluguLabel: "సింహం",
    phoneticLabel: "Simham",
    englishHint: "Lion",
    spokenTelugu: "సింహం! రోర్!",
    spokenPhonetic: "Sim-ham! Roar!",
    emoji: "🦁",
    pack: "animals",
    bgClass: "bg-orange-50",
    borderClass: "border-orange-300",
    accentTone: 220.0,
  },
  {
    id: "pilli",
    teluguLabel: "పిల్లి",
    phoneticLabel: "Pilli",
    englishHint: "Cat",
    spokenTelugu: "పిల్లి! మ్యావ్!",
    spokenPhonetic: "Pil-li! Meow!",
    emoji: "🐱",
    pack: "animals",
    bgClass: "bg-rose-50",
    borderClass: "border-rose-300",
    accentTone: 523.25,
  },
  {
    id: "kukka",
    teluguLabel: "కుక్క",
    phoneticLabel: "Kukka",
    englishHint: "Dog",
    spokenTelugu: "కుక్క! భౌ భౌ!",
    spokenPhonetic: "Kuk-ka! Bow bow!",
    emoji: "🐶",
    pack: "animals",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-300",
    accentTone: 392.0,
  },
  {
    id: "gorre",
    teluguLabel: "గొర్రె",
    phoneticLabel: "Gorre",
    englishHint: "Sheep",
    spokenTelugu: "గొర్రె! మే!",
    spokenPhonetic: "Gor-re! Meh!",
    emoji: "🐑",
    pack: "animals",
    bgClass: "bg-emerald-50",
    borderClass: "border-emerald-300",
    accentTone: 440.0,
  },
  {
    id: "kappa",
    teluguLabel: "కప్ప",
    phoneticLabel: "Kappa",
    englishHint: "Frog",
    spokenTelugu: "కప్ప! బెక బెక!",
    spokenPhonetic: "Kap-pa! Beka beka!",
    emoji: "🐸",
    pack: "animals",
    bgClass: "bg-lime-50",
    borderClass: "border-lime-300",
    accentTone: 493.88,
  },
  {
    id: "enugu",
    teluguLabel: "ఏనుగు",
    phoneticLabel: "Enugu",
    englishHint: "Elephant",
    spokenTelugu: "ఏనుగు!",
    spokenPhonetic: "Ae-nu-gu!",
    emoji: "🐘",
    pack: "animals",
    bgClass: "bg-indigo-50",
    borderClass: "border-indigo-300",
    accentTone: 196.0,
  },

  // 2. మొదటి మాటలు (First Words)
  {
    id: "amma",
    teluguLabel: "అమ్మ",
    phoneticLabel: "Amma",
    englishHint: "Mama",
    spokenTelugu: "అమ్మ!",
    spokenPhonetic: "Am-ma!",
    emoji: "👩",
    pack: "words",
    bgClass: "bg-rose-50",
    borderClass: "border-rose-300",
  },
  {
    id: "naanna",
    teluguLabel: "నాన్న",
    phoneticLabel: "Naanna",
    englishHint: "Dada",
    spokenTelugu: "నాన్న!",
    spokenPhonetic: "Naan-na!",
    emoji: "👨",
    pack: "words",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-300",
  },
  {
    id: "thaatha",
    teluguLabel: "తాత",
    phoneticLabel: "Thaatha",
    englishHint: "Grandpa",
    spokenTelugu: "తాతయ్య!",
    spokenPhonetic: "Thaa-thay-ya!",
    emoji: "👴",
    pack: "words",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
  },
  {
    id: "ammamma",
    teluguLabel: "అమ్మమ్మ",
    phoneticLabel: "Ammamma",
    englishHint: "Grandma",
    spokenTelugu: "అమ్మమ్మ!",
    spokenPhonetic: "Am-mam-ma!",
    emoji: "👵",
    pack: "words",
    bgClass: "bg-purple-50",
    borderClass: "border-purple-300",
  },
  {
    id: "paalu",
    teluguLabel: "పాలు",
    phoneticLabel: "Paalu",
    englishHint: "Milk",
    spokenTelugu: "పాలు!",
    spokenPhonetic: "Paa-lu!",
    emoji: "🥛",
    pack: "words",
    bgClass: "bg-stone-50",
    borderClass: "border-stone-300",
  },
  {
    id: "neellu",
    teluguLabel: "నీళ్లు",
    phoneticLabel: "Neellu",
    englishHint: "Water",
    spokenTelugu: "నీళ్లు!",
    spokenPhonetic: "Neel-lu!",
    emoji: "💧",
    pack: "words",
    bgClass: "bg-cyan-50",
    borderClass: "border-cyan-300",
  },
  {
    id: "banthi",
    teluguLabel: "బంతి",
    phoneticLabel: "Banthi",
    englishHint: "Ball",
    spokenTelugu: "బంతి!",
    spokenPhonetic: "Ban-thi!",
    emoji: "⚽",
    pack: "words",
    bgClass: "bg-emerald-50",
    borderClass: "border-emerald-300",
  },
  {
    id: "chandamaama",
    teluguLabel: "చందమామ",
    phoneticLabel: "Chandamaama",
    englishHint: "Moon",
    spokenTelugu: "చందమామ!",
    spokenPhonetic: "Chan-da-maa-ma!",
    emoji: "🌙",
    pack: "words",
    bgClass: "bg-yellow-50",
    borderClass: "border-yellow-300",
  },

  // 3. అచ్చులు (Telugu Vowels for Toddlers)
  {
    id: "letter-a",
    teluguLabel: "అ — అమ్మ",
    phoneticLabel: "A — Amma",
    englishHint: "Mother",
    spokenTelugu: "అ! అమ్మ!",
    spokenPhonetic: "A! Am-ma!",
    emoji: "అ",
    pack: "achulu",
    bgClass: "bg-rose-50",
    borderClass: "border-rose-300",
  },
  {
    id: "letter-aa",
    teluguLabel: "ఆ — ఆవు",
    phoneticLabel: "Aa — Aavu",
    englishHint: "Cow",
    spokenTelugu: "ఆ! ఆవు!",
    spokenPhonetic: "Aa! Aa-vu!",
    emoji: "ఆ",
    pack: "achulu",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
  },
  {
    id: "letter-i",
    teluguLabel: "ఇ — ఇల్లు",
    phoneticLabel: "I — Illu",
    englishHint: "House",
    spokenTelugu: "ఇ! ఇల్లు!",
    spokenPhonetic: "I! Il-lu!",
    emoji: "ఇ",
    pack: "achulu",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-300",
  },
  {
    id: "letter-ee",
    teluguLabel: "ఈ — ఈగ",
    phoneticLabel: "Ee — Eega",
    englishHint: "Fly",
    spokenTelugu: "ఈ! ఈగ!",
    spokenPhonetic: "Ee! Ee-ga!",
    emoji: "ఈ",
    pack: "achulu",
    bgClass: "bg-lime-50",
    borderClass: "border-lime-300",
  },
  {
    id: "letter-u",
    teluguLabel: "ఉ — ఉడుత",
    phoneticLabel: "U — Udutha",
    englishHint: "Squirrel",
    spokenTelugu: "ఉ! ఉడుత!",
    spokenPhonetic: "U! U-du-tha!",
    emoji: "ఉ",
    pack: "achulu",
    bgClass: "bg-orange-50",
    borderClass: "border-orange-300",
  },
  {
    id: "letter-oo",
    teluguLabel: "ఊ — ఊయల",
    phoneticLabel: "Oo — Ooyala",
    englishHint: "Cradle",
    spokenTelugu: "ఊ! ఊయల!",
    spokenPhonetic: "Oo! Oo-ya-la!",
    emoji: "ఊ",
    pack: "achulu",
    bgClass: "bg-purple-50",
    borderClass: "border-purple-300",
  },
  {
    id: "letter-e",
    teluguLabel: "ఎ — ఎలుక",
    phoneticLabel: "E — Eluka",
    englishHint: "Mouse",
    spokenTelugu: "ఎ! ఎలుక!",
    spokenPhonetic: "E! E-lu-ka!",
    emoji: "ఎ",
    pack: "achulu",
    bgClass: "bg-teal-50",
    borderClass: "border-teal-300",
  },
  {
    id: "letter-ae",
    teluguLabel: "ఏ — ఏనుగు",
    phoneticLabel: "Ae — Enugu",
    englishHint: "Elephant",
    spokenTelugu: "ఏ! ఏనుగు!",
    spokenPhonetic: "Ae! Ae-nu-gu!",
    emoji: "ఏ",
    pack: "achulu",
    bgClass: "bg-indigo-50",
    borderClass: "border-indigo-300",
  },

  // 4. రంగులు (Colors)
  {
    id: "erupu",
    teluguLabel: "ఎరుపు",
    phoneticLabel: "Erupu",
    englishHint: "Red",
    spokenTelugu: "ఎరుపు!",
    spokenPhonetic: "E-ru-pu!",
    emoji: "❤️",
    pack: "colors",
    bgClass: "bg-red-100",
    borderClass: "border-red-400",
  },
  {
    id: "neelam",
    teluguLabel: "నీలం",
    phoneticLabel: "Neelam",
    englishHint: "Blue",
    spokenTelugu: "నీలం!",
    spokenPhonetic: "Nee-lam!",
    emoji: "💙",
    pack: "colors",
    bgClass: "bg-blue-100",
    borderClass: "border-blue-400",
  },
  {
    id: "pasupu",
    teluguLabel: "పసుపు",
    phoneticLabel: "Pasupu",
    englishHint: "Yellow",
    spokenTelugu: "పసుపు!",
    spokenPhonetic: "Pa-su-pu!",
    emoji: "💛",
    pack: "colors",
    bgClass: "bg-yellow-100",
    borderClass: "border-yellow-400",
  },
  {
    id: "aakupachha",
    teluguLabel: "ఆకుపచ్చ",
    phoneticLabel: "Aakupachha",
    englishHint: "Green",
    spokenTelugu: "ఆకుపచ్చ!",
    spokenPhonetic: "Aa-ku-pach-ha!",
    emoji: "💚",
    pack: "colors",
    bgClass: "bg-emerald-100",
    borderClass: "border-emerald-400",
  },
  {
    id: "naaranja",
    teluguLabel: "నారింజ",
    phoneticLabel: "Naaranja",
    englishHint: "Orange",
    spokenTelugu: "నారింజ!",
    spokenPhonetic: "Naa-ran-ja!",
    emoji: "🧡",
    pack: "colors",
    bgClass: "bg-orange-100",
    borderClass: "border-orange-400",
  },
  {
    id: "oodaa",
    teluguLabel: "ఊదా",
    phoneticLabel: "Oodaa",
    englishHint: "Purple",
    spokenTelugu: "ఊదా!",
    spokenPhonetic: "Oo-daa!",
    emoji: "💜",
    pack: "colors",
    bgClass: "bg-purple-100",
    borderClass: "border-purple-400",
  },

  // 5. నా వస్తువులు (Everyday Objects)
  {
    id: "chenchaa",
    teluguLabel: "చెంచా",
    phoneticLabel: "Chenchaa",
    englishHint: "Spoon",
    spokenTelugu: "చెంచా!",
    spokenPhonetic: "Chen-chaa!",
    emoji: "🥄",
    pack: "objects",
    bgClass: "bg-stone-100",
    borderClass: "border-stone-300",
  },
  {
    id: "cheppu",
    teluguLabel: "చెప్పు",
    phoneticLabel: "Cheppu",
    englishHint: "Shoe",
    spokenTelugu: "చెప్పు!",
    spokenPhonetic: "Chep-pu!",
    emoji: "👟",
    pack: "objects",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-300",
  },
  {
    id: "pusthakam",
    teluguLabel: "పుస్తకం",
    phoneticLabel: "Pusthakam",
    englishHint: "Book",
    spokenTelugu: "పుస్తకం!",
    spokenPhonetic: "Pus-tha-kam!",
    emoji: "📖",
    pack: "objects",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
  },
  {
    id: "kaaru",
    teluguLabel: "కారు",
    phoneticLabel: "Kaaru",
    englishHint: "Car",
    spokenTelugu: "కారు! పీప్ పీప్!",
    spokenPhonetic: "Kaa-ru! Peep peep!",
    emoji: "🚗",
    pack: "objects",
    bgClass: "bg-red-50",
    borderClass: "border-red-300",
  },
  {
    id: "sooryudu",
    teluguLabel: "సూర్యుడు",
    phoneticLabel: "Sooryudu",
    englishHint: "Sun",
    spokenTelugu: "సూర్యుడు!",
    spokenPhonetic: "Soor-yu-du!",
    emoji: "☀️",
    pack: "objects",
    bgClass: "bg-yellow-50",
    borderClass: "border-yellow-300",
  },
  {
    id: "nakshathram",
    teluguLabel: "నక్షత్రం",
    phoneticLabel: "Nakshathram",
    englishHint: "Star",
    spokenTelugu: "నక్షత్రం!",
    spokenPhonetic: "Nak-sha-thram!",
    emoji: "⭐",
    pack: "objects",
    bgClass: "bg-indigo-50",
    borderClass: "border-indigo-300",
  },
];

export const TELUGU_NUMBERS = [
  { num: 1, glyph: "౧", telugu: "ఒకటి", phonetic: "O-ka-ti" },
  { num: 2, glyph: "౨", telugu: "రెండు", phonetic: "Ren-du" },
  { num: 3, glyph: "౩", telugu: "మూడు", phonetic: "Moo-du" },
  { num: 4, glyph: "౪", telugu: "నాలుగు", phonetic: "Naa-lu-gu" },
  { num: 5, glyph: "౫", telugu: "అయిదు", phonetic: "Ai-du" },
  { num: 6, glyph: "౬", telugu: "ఆరు", phonetic: "Aa-ru" },
  { num: 7, glyph: "౭", telugu: "ఏడు", phonetic: "Ae-du" },
  { num: 8, glyph: "౮", telugu: "ఎనిమిది", phonetic: "E-ni-mi-di" },
  { num: 9, glyph: "౯", telugu: "తొమ్మిది", phonetic: "Tom-mi-di" },
  { num: 10, glyph: "౧౦", telugu: "పది", phonetic: "Pa-di" },
];

export interface SupervisionSettings {
  ageMode: AgeMode;
  slowSpeech: boolean;
  chimesEnabled: boolean;
  showPhoneticHints: boolean;
  voicePreference: VoicePreference;
  dailyLimitMinutes: number;
  pin: string;
}

export interface PlayStats {
  date: string;
  audioTaps: number;
  quizMatches: number;
  gamesFinished: number;
  secondsPlayed: number;
}

const SETTINGS_KEY = "kinday_telugu_supervision_v1";
const STATS_KEY = "kinday_telugu_stats_v1";

export const DEFAULT_SETTINGS: SupervisionSettings = {
  ageMode: "all",
  slowSpeech: true,
  chimesEnabled: true,
  showPhoneticHints: true,
  voicePreference: "auto",
  dailyLimitMinutes: 15,
  pin: "1234",
};

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadSupervisionSettings(): SupervisionSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSupervisionSettings(s: SupervisionSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function loadPlayStats(): PlayStats {
  const today = todayIso();
  const empty: PlayStats = { date: today, audioTaps: 0, quizMatches: 0, gamesFinished: 0, secondsPlayed: 0 };
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as PlayStats;
    return parsed.date === today ? parsed : empty;
  } catch {
    return empty;
  }
}

export function savePlayStats(stats: PlayStats) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}
