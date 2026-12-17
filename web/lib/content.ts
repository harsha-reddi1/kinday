import { SoundEffectType } from "./audio";

export type AgeMode = "all" | "toddler_1_2" | "kids_3_6";
export type VoicePreference = "auto" | "phonetic";

export type PackId =
  | "animals"
  | "words"
  | "body"
  | "food"
  | "actions"
  | "achulu"
  | "colors"
  | "objects";

export interface AudioCardItem {
  id: string;
  teluguLabel: string;
  phoneticLabel: string;
  englishHint: string;
  spokenTelugu: string;
  spokenPhonetic: string;
  emoji: string;
  pack: PackId;
  bgClass: string;
  borderClass: string;
  soundEffect?: SoundEffectType;
}

export const AUDIO_PACKS: Array<{
  id: PackId;
  teluguLabel: string;
  phoneticLabel: string;
  emoji: string;
}> = [
  { id: "animals", teluguLabel: "జంతువులు", phoneticLabel: "Animals", emoji: "🐮" },
  { id: "words", teluguLabel: "మొదటి మాటలు", phoneticLabel: "Family & Words", emoji: "🗣️" },
  { id: "body", teluguLabel: "శరీర భాగాలు", phoneticLabel: "Body Parts", emoji: "👀" },
  { id: "food", teluguLabel: "పండ్లు & తిండి", phoneticLabel: "Yummy Food", emoji: "🍌" },
  { id: "actions", teluguLabel: "శబ్దాలు & పనులు", phoneticLabel: "Sounds & Fun", emoji: "👏" },
  { id: "achulu", teluguLabel: "అచ్చులు", phoneticLabel: "Vowels", emoji: "🔤" },
  { id: "colors", teluguLabel: "రంగులు", phoneticLabel: "Colors", emoji: "🎨" },
  { id: "objects", teluguLabel: "నా వస్తువులు", phoneticLabel: "Everyday", emoji: "🧸" },
];

export const AUDIO_CARDS: AudioCardItem[] = [
  // 1. జంతువులు (Animals — 12 cards!)
  { id: "aavu", teluguLabel: "ఆవు", phoneticLabel: "Aavu", englishHint: "Cow", spokenTelugu: "ఆవు! అంబా!", spokenPhonetic: "Aa-vu! Am-baa!", emoji: "🐮", pack: "animals", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "moo" },
  { id: "baathu", teluguLabel: "బాతు", phoneticLabel: "Baathu", englishHint: "Duck", spokenTelugu: "బాతు! క్వాక్ క్వాక్!", spokenPhonetic: "Baa-thu! Quack quack!", emoji: "🦆", pack: "animals", bgClass: "bg-yellow-50", borderClass: "border-yellow-300", soundEffect: "chirp" },
  { id: "simham", teluguLabel: "సింహం", phoneticLabel: "Simham", englishHint: "Lion", spokenTelugu: "సింహం! రోర్!", spokenPhonetic: "Sim-ham! Roar!", emoji: "🦁", pack: "animals", bgClass: "bg-orange-50", borderClass: "border-orange-300", soundEffect: "roar" },
  { id: "pilli", teluguLabel: "పిల్లి", phoneticLabel: "Pilli", englishHint: "Cat", spokenTelugu: "పిల్లి! మ్యావ్!", spokenPhonetic: "Pil-li! Meow!", emoji: "🐱", pack: "animals", bgClass: "bg-rose-50", borderClass: "border-rose-300", soundEffect: "chirp" },
  { id: "kukka", teluguLabel: "కుక్క", phoneticLabel: "Kukka", englishHint: "Dog", spokenTelugu: "కుక్క! భౌ భౌ!", spokenPhonetic: "Kuk-ka! Bow bow!", emoji: "🐶", pack: "animals", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "bounce" },
  { id: "gorre", teluguLabel: "గొర్రె", phoneticLabel: "Gorre", englishHint: "Sheep", spokenTelugu: "గొర్రె! మే!", spokenPhonetic: "Gor-re! Meh!", emoji: "🐑", pack: "animals", bgClass: "bg-emerald-50", borderClass: "border-emerald-300", soundEffect: "moo" },
  { id: "kappa", teluguLabel: "కప్ప", phoneticLabel: "Kappa", englishHint: "Frog", spokenTelugu: "కప్ప! బెక బెక!", spokenPhonetic: "Kap-pa! Beka beka!", emoji: "🐸", pack: "animals", bgClass: "bg-lime-50", borderClass: "border-lime-300", soundEffect: "bounce" },
  { id: "enugu", teluguLabel: "ఏనుగు", phoneticLabel: "Enugu", englishHint: "Elephant", spokenTelugu: "ఏనుగు!", spokenPhonetic: "Ae-nu-gu!", emoji: "🐘", pack: "animals", bgClass: "bg-indigo-50", borderClass: "border-indigo-300", soundEffect: "roar" },
  { id: "kothi", teluguLabel: "కోతి", phoneticLabel: "Kothi", englishHint: "Monkey", spokenTelugu: "కోతి! ఊ ఊ ఆ ఆ!", spokenPhonetic: "Ko-thi! Oo oo aa aa!", emoji: "🐒", pack: "animals", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "bounce" },
  { id: "kodi", teluguLabel: "కోడి", phoneticLabel: "Kodi", englishHint: "Rooster", spokenTelugu: "కోడి! కొక్కొరొక్కో!", spokenPhonetic: "Ko-di! Kokkorokko!", emoji: "🐓", pack: "animals", bgClass: "bg-red-50", borderClass: "border-red-300", soundEffect: "chirp" },
  { id: "chepa", teluguLabel: "చేప", phoneticLabel: "Chepa", englishHint: "Fish", spokenTelugu: "చేప! జల జల!", spokenPhonetic: "Che-pa! Jala jala!", emoji: "🐟", pack: "animals", bgClass: "bg-cyan-50", borderClass: "border-cyan-300", soundEffect: "water" },
  { id: "pakshi", teluguLabel: "పక్షి", phoneticLabel: "Pakshi", englishHint: "Bird", spokenTelugu: "పక్షి! కిచ కిచ!", spokenPhonetic: "Pak-shi! Kicha kicha!", emoji: "🐦", pack: "animals", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "chirp" },

  // 2. మొదటి మాటలు (Family & First Words)
  { id: "amma", teluguLabel: "అమ్మ", phoneticLabel: "Amma", englishHint: "Mama", spokenTelugu: "అమ్మ!", spokenPhonetic: "Am-ma!", emoji: "👩", pack: "words", bgClass: "bg-rose-50", borderClass: "border-rose-300", soundEffect: "lullaby" },
  { id: "naanna", teluguLabel: "నాన్న", phoneticLabel: "Naanna", englishHint: "Dada", spokenTelugu: "నాన్న!", spokenPhonetic: "Naan-na!", emoji: "👨", pack: "words", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "lullaby" },
  { id: "thaatha", teluguLabel: "తాత", phoneticLabel: "Thaatha", englishHint: "Grandpa", spokenTelugu: "తాతయ్య!", spokenPhonetic: "Thaa-thay-ya!", emoji: "👴", pack: "words", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "lullaby" },
  { id: "ammamma", teluguLabel: "అమ్మమ్మ", phoneticLabel: "Ammamma", englishHint: "Grandma", spokenTelugu: "అమ్మమ్మ!", spokenPhonetic: "Am-mam-ma!", emoji: "👵", pack: "words", bgClass: "bg-purple-50", borderClass: "border-purple-300", soundEffect: "lullaby" },
  { id: "paalu", teluguLabel: "పాలు", phoneticLabel: "Paalu", englishHint: "Milk", spokenTelugu: "పాలు!", spokenPhonetic: "Paa-lu!", emoji: "🥛", pack: "words", bgClass: "bg-stone-50", borderClass: "border-stone-300", soundEffect: "water" },
  { id: "neellu", teluguLabel: "నీళ్లు", phoneticLabel: "Neellu", englishHint: "Water", spokenTelugu: "నీళ్లు!", spokenPhonetic: "Neel-lu!", emoji: "💧", pack: "words", bgClass: "bg-cyan-50", borderClass: "border-cyan-300", soundEffect: "water" },
  { id: "banthi", teluguLabel: "బంతి", phoneticLabel: "Banthi", englishHint: "Ball", spokenTelugu: "బంతి! టప్ టప్!", spokenPhonetic: "Ban-thi! Bounce!", emoji: "⚽", pack: "words", bgClass: "bg-emerald-50", borderClass: "border-emerald-300", soundEffect: "bounce" },
  { id: "chandamaama", teluguLabel: "చందమామ", phoneticLabel: "Chandamaama", englishHint: "Moon", spokenTelugu: "చందమామ రావే!", spokenPhonetic: "Chan-da-maa-ma raave!", emoji: "🌙", pack: "words", bgClass: "bg-yellow-50", borderClass: "border-yellow-300", soundEffect: "lullaby" },

  // 3. శరీర భాగాలు (Body Parts — 1-2 yrs essential!)
  { id: "kallu", teluguLabel: "కళ్ళు", phoneticLabel: "Kallu", englishHint: "Eyes", spokenTelugu: "కళ్ళు! బ్లింక్ బ్లింక్!", spokenPhonetic: "Kal-lu! Blink blink!", emoji: "👀", pack: "body", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "pop" },
  { id: "mukku", teluguLabel: "ముక్కు", phoneticLabel: "Mukku", englishHint: "Nose", spokenTelugu: "ముక్కు! బూప్!", spokenPhonetic: "Muk-ku! Boop!", emoji: "👃", pack: "body", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "bounce" },
  { id: "noru", teluguLabel: "నోరు", phoneticLabel: "Noru", englishHint: "Mouth", spokenTelugu: "నోరు! ఆ!", spokenPhonetic: "No-ru! Aah!", emoji: "👄", pack: "body", bgClass: "bg-rose-50", borderClass: "border-rose-300", soundEffect: "pop" },
  { id: "chevulu", teluguLabel: "చెవులు", phoneticLabel: "Chevulu", englishHint: "Ears", spokenTelugu: "చెవులు!", spokenPhonetic: "Che-vu-lu!", emoji: "👂", pack: "body", bgClass: "bg-orange-50", borderClass: "border-orange-300", soundEffect: "pop" },
  { id: "chethulu", teluguLabel: "చేతులు", phoneticLabel: "Chethulu", englishHint: "Hands", spokenTelugu: "చేతులు! చప్పట్లు!", spokenPhonetic: "Che-thu-lu! Clap!", emoji: "🙌", pack: "body", bgClass: "bg-emerald-50", borderClass: "border-emerald-300", soundEffect: "clap" },
  { id: "kaallu", teluguLabel: "కాళ్ళు", phoneticLabel: "Kaallu", englishHint: "Feet", spokenTelugu: "కాళ్ళు! టప్ టప్!", spokenPhonetic: "Kaal-lu! Tap tap!", emoji: "🦶", pack: "body", bgClass: "bg-purple-50", borderClass: "border-purple-300", soundEffect: "bounce" },

  // 4. పండ్లు & తిండి (Fruits & Yummy Food)
  { id: "aratipandu", teluguLabel: "అరటిపండు", phoneticLabel: "Aratipandu", englishHint: "Banana", spokenTelugu: "అరటిపండు!", spokenPhonetic: "A-ra-ti-pan-du!", emoji: "🍌", pack: "food", bgClass: "bg-yellow-50", borderClass: "border-yellow-300", soundEffect: "pop" },
  { id: "maamidi", teluguLabel: "మామిడి", phoneticLabel: "Maamidi", englishHint: "Mango", spokenTelugu: "మామిడి పండు!", spokenPhonetic: "Maa-mi-di pan-du!", emoji: "🥭", pack: "food", bgClass: "bg-orange-50", borderClass: "border-orange-300", soundEffect: "pop" },
  { id: "apple", teluguLabel: "ఆపిల్", phoneticLabel: "Apple", englishHint: "Apple", spokenTelugu: "ఆపిల్! కరకర!", spokenPhonetic: "Ap-ple! Crunch!", emoji: "🍎", pack: "food", bgClass: "bg-red-50", borderClass: "border-red-300", soundEffect: "bounce" },
  { id: "draaksha", teluguLabel: "ద్రాక్ష", phoneticLabel: "Draaksha", englishHint: "Grapes", spokenTelugu: "ద్రాక్ష!", spokenPhonetic: "Draak-sha!", emoji: "🍇", pack: "food", bgClass: "bg-purple-50", borderClass: "border-purple-300", soundEffect: "pop" },
  { id: "annam", teluguLabel: "అన్నం", phoneticLabel: "Annam", englishHint: "Food / Rice", spokenTelugu: "అన్నం! ఆమ్ ఆమ్!", spokenPhonetic: "An-nam! Yum yum!", emoji: "🍚", pack: "food", bgClass: "bg-stone-50", borderClass: "border-stone-300", soundEffect: "pop" },
  { id: "laddu", teluguLabel: "లడ్డు", phoneticLabel: "Laddu", englishHint: "Sweet", spokenTelugu: "లడ్డు! తియ్యగా ఉంది!", spokenPhonetic: "Lad-du! Yummy!", emoji: "🟠", pack: "food", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "lullaby" },

  // 5. శబ్దాలు & పనులు (Action Sounds & Toddler Fun)
  { id: "chappatlu", teluguLabel: "చప్పట్లు", phoneticLabel: "Chappatlu", englishHint: "Clap!", spokenTelugu: "చప్పట్లు! భలే!", spokenPhonetic: "Chap-pat-lu! Clap clap!", emoji: "👏", pack: "actions", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "clap" },
  { id: "byebye", teluguLabel: "బై బై", phoneticLabel: "Bye Bye", englishHint: "Wave!", spokenTelugu: "బై బై! టాటా!", spokenPhonetic: "Bye bye! Taa taa!", emoji: "👋", pack: "actions", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "chirp" },
  { id: "nidra", teluguLabel: "నిద్ర", phoneticLabel: "Nidra", englishHint: "Sleep", spokenTelugu: "జో జో! నిద్ర!", spokenPhonetic: "Jo jo! Ni-dra!", emoji: "😴", pack: "actions", bgClass: "bg-indigo-50", borderClass: "border-indigo-300", soundEffect: "lullaby" },
  { id: "navvu", teluguLabel: "నవ్వు", phoneticLabel: "Navvu", englishHint: "Laugh", spokenTelugu: "నవ్వు! హా హా హా!", spokenPhonetic: "Nav-vu! Ha ha ha!", emoji: "😄", pack: "actions", bgClass: "bg-yellow-50", borderClass: "border-yellow-300", soundEffect: "bounce" },
  { id: "railu", teluguLabel: "రైలు", phoneticLabel: "Railu", englishHint: "Train", spokenTelugu: "రైలు! చుక్ చుక్!", spokenPhonetic: "Rai-lu! Chuk chuk!", emoji: "🚂", pack: "actions", bgClass: "bg-red-50", borderClass: "border-red-300", soundEffect: "train" },
  { id: "varsham", teluguLabel: "వాన", phoneticLabel: "Vaana", englishHint: "Rain", spokenTelugu: "వాన! టప్ టప్!", spokenPhonetic: "Vaa-na! Tip tip!", emoji: "🌧️", pack: "actions", bgClass: "bg-cyan-50", borderClass: "border-cyan-300", soundEffect: "water" },

  // 6. అచ్చులు (Telugu Vowels)
  { id: "letter-a", teluguLabel: "అ — అమ్మ", phoneticLabel: "A — Amma", englishHint: "Mother", spokenTelugu: "అ! అమ్మ!", spokenPhonetic: "A! Am-ma!", emoji: "అ", pack: "achulu", bgClass: "bg-rose-50", borderClass: "border-rose-300", soundEffect: "pop" },
  { id: "letter-aa", teluguLabel: "ఆ — ఆవు", phoneticLabel: "Aa — Aavu", englishHint: "Cow", spokenTelugu: "ఆ! ఆవు!", spokenPhonetic: "Aa! Aa-vu!", emoji: "ఆ", pack: "achulu", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "moo" },
  { id: "letter-i", teluguLabel: "ఇ — ఇల్లు", phoneticLabel: "I — Illu", englishHint: "House", spokenTelugu: "ఇ! ఇల్లు!", spokenPhonetic: "I! Il-lu!", emoji: "ఇ", pack: "achulu", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "pop" },
  { id: "letter-ee", teluguLabel: "ఈ — ఈగ", phoneticLabel: "Ee — Eega", englishHint: "Fly", spokenTelugu: "ఈ! ఈగ!", spokenPhonetic: "Ee! Ee-ga!", emoji: "ఈ", pack: "achulu", bgClass: "bg-lime-50", borderClass: "border-lime-300", soundEffect: "chirp" },
  { id: "letter-u", teluguLabel: "ఉ — ఉడుత", phoneticLabel: "U — Udutha", englishHint: "Squirrel", spokenTelugu: "ఉ! ఉడుత!", spokenPhonetic: "U! U-du-tha!", emoji: "ఉ", pack: "achulu", bgClass: "bg-orange-50", borderClass: "border-orange-300", soundEffect: "bounce" },
  { id: "letter-oo", teluguLabel: "ఊ — ఊయల", phoneticLabel: "Oo — Ooyala", englishHint: "Cradle", spokenTelugu: "ఊ! ఊయల!", spokenPhonetic: "Oo! Oo-ya-la!", emoji: "ఊ", pack: "achulu", bgClass: "bg-purple-50", borderClass: "border-purple-300", soundEffect: "lullaby" },
  { id: "letter-e", teluguLabel: "ఎ — ఎలుక", phoneticLabel: "E — Eluka", englishHint: "Mouse", spokenTelugu: "ఎ! ఎలుక!", spokenPhonetic: "E! E-lu-ka!", emoji: "ఎ", pack: "achulu", bgClass: "bg-teal-50", borderClass: "border-teal-300", soundEffect: "chirp" },
  { id: "letter-ae", teluguLabel: "ఏ — ఏనుగు", phoneticLabel: "Ae — Enugu", englishHint: "Elephant", spokenTelugu: "ఏ! ఏనుగు!", spokenPhonetic: "Ae! Ae-nu-gu!", emoji: "ఏ", pack: "achulu", bgClass: "bg-indigo-50", borderClass: "border-indigo-300", soundEffect: "roar" },

  // 7. రంగులు (Colors)
  { id: "erupu", teluguLabel: "ఎరుపు", phoneticLabel: "Erupu", englishHint: "Red", spokenTelugu: "ఎరుపు!", spokenPhonetic: "E-ru-pu!", emoji: "❤️", pack: "colors", bgClass: "bg-red-100", borderClass: "border-red-400", soundEffect: "pop" },
  { id: "neelam", teluguLabel: "నీలం", phoneticLabel: "Neelam", englishHint: "Blue", spokenTelugu: "నీలం!", spokenPhonetic: "Nee-lam!", emoji: "💙", pack: "colors", bgClass: "bg-blue-100", borderClass: "border-blue-400", soundEffect: "water" },
  { id: "pasupu", teluguLabel: "పసుపు", phoneticLabel: "Pasupu", englishHint: "Yellow", spokenTelugu: "పసుపు!", spokenPhonetic: "Pa-su-pu!", emoji: "💛", pack: "colors", bgClass: "bg-yellow-100", borderClass: "border-yellow-400", soundEffect: "lullaby" },
  { id: "aakupachha", teluguLabel: "ఆకుపచ్చ", phoneticLabel: "Aakupachha", englishHint: "Green", spokenTelugu: "ఆకుపచ్చ!", spokenPhonetic: "Aa-ku-pach-ha!", emoji: "💚", pack: "colors", bgClass: "bg-emerald-100", borderClass: "border-emerald-400", soundEffect: "bounce" },
  { id: "naaranja", teluguLabel: "నారింజ", phoneticLabel: "Naaranja", englishHint: "Orange", spokenTelugu: "నారింజ!", spokenPhonetic: "Naa-ran-ja!", emoji: "🧡", pack: "colors", bgClass: "bg-orange-100", borderClass: "border-orange-400", soundEffect: "pop" },
  { id: "oodaa", teluguLabel: "ఊదా", phoneticLabel: "Oodaa", englishHint: "Purple", spokenTelugu: "ఊదా!", spokenPhonetic: "Oo-daa!", emoji: "💜", pack: "colors", bgClass: "bg-purple-100", borderClass: "border-purple-400", soundEffect: "lullaby" },

  // 8. నా వస్తువులు (Everyday Objects)
  { id: "chenchaa", teluguLabel: "చెంచా", phoneticLabel: "Chenchaa", englishHint: "Spoon", spokenTelugu: "చెంచా!", spokenPhonetic: "Chen-chaa!", emoji: "🥄", pack: "objects", bgClass: "bg-stone-100", borderClass: "border-stone-300", soundEffect: "pop" },
  { id: "cheppu", teluguLabel: "చెప్పు", phoneticLabel: "Cheppu", englishHint: "Shoe", spokenTelugu: "చెప్పు!", spokenPhonetic: "Chep-pu!", emoji: "👟", pack: "objects", bgClass: "bg-sky-50", borderClass: "border-sky-300", soundEffect: "bounce" },
  { id: "pusthakam", teluguLabel: "పుస్తకం", phoneticLabel: "Pusthakam", englishHint: "Book", spokenTelugu: "పుస్తకం!", spokenPhonetic: "Pus-tha-kam!", emoji: "📖", pack: "objects", bgClass: "bg-amber-50", borderClass: "border-amber-300", soundEffect: "pop" },
  { id: "kaaru", teluguLabel: "కారు", phoneticLabel: "Kaaru", englishHint: "Car", spokenTelugu: "కారు! పీప్ పీప్!", spokenPhonetic: "Kaa-ru! Peep peep!", emoji: "🚗", pack: "objects", bgClass: "bg-red-50", borderClass: "border-red-300", soundEffect: "train" },
  { id: "sooryudu", teluguLabel: "సూర్యుడు", phoneticLabel: "Sooryudu", englishHint: "Sun", spokenTelugu: "సూర్యుడు!", spokenPhonetic: "Soor-yu-du!", emoji: "☀️", pack: "objects", bgClass: "bg-yellow-50", borderClass: "border-yellow-300", soundEffect: "lullaby" },
  { id: "nakshathram", teluguLabel: "నక్షత్రం", phoneticLabel: "Nakshathram", englishHint: "Star", spokenTelugu: "నక్షత్రం!", spokenPhonetic: "Nak-sha-thram!", emoji: "⭐", pack: "objects", bgClass: "bg-indigo-50", borderClass: "border-indigo-300", soundEffect: "lullaby" },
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
  childVoice: boolean;
  repeatTraining: boolean;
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

const SETTINGS_KEY = "kinday_telugu_supervision_v2";
const STATS_KEY = "kinday_telugu_stats_v1";

export const DEFAULT_SETTINGS: SupervisionSettings = {
  ageMode: "all",
  slowSpeech: true,
  childVoice: true,
  repeatTraining: true,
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
