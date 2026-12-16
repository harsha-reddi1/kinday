export type AgeMode = "all" | "toddler_1_2" | "kids_3_6";

export interface AudioCardItem {
  id: string;
  label: string;
  spokenPhrase: string;
  emoji: string;
  pack: "animals" | "words" | "colors" | "objects";
  bgClass: string;
  borderClass: string;
  accentTone?: number;
}

export const AUDIO_PACKS: Array<{ id: AudioCardItem["pack"]; label: string; emoji: string }> = [
  { id: "animals", label: "Animals", emoji: "🐮" },
  { id: "words", label: "First Words", emoji: "🗣️" },
  { id: "colors", label: "Colors", emoji: "🎨" },
  { id: "objects", label: "Everyday", emoji: "🧸" },
];

export const AUDIO_CARDS: AudioCardItem[] = [
  // Animals (1-2 yr audio training)
  { id: "cow", label: "Cow", spokenPhrase: "Cow! Moo!", emoji: "🐮", pack: "animals", bgClass: "bg-amber-50", borderClass: "border-amber-300", accentTone: 261.63 },
  { id: "duck", label: "Duck", spokenPhrase: "Duck! Quack quack!", emoji: "🦆", pack: "animals", bgClass: "bg-yellow-50", borderClass: "border-yellow-300", accentTone: 587.33 },
  { id: "lion", label: "Lion", spokenPhrase: "Lion! Roar!", emoji: "🦁", pack: "animals", bgClass: "bg-orange-50", borderClass: "border-orange-300", accentTone: 220.0 },
  { id: "cat", label: "Cat", spokenPhrase: "Cat! Meow!", emoji: "🐱", pack: "animals", bgClass: "bg-rose-50", borderClass: "border-rose-300", accentTone: 523.25 },
  { id: "dog", label: "Dog", spokenPhrase: "Dog! Woof woof!", emoji: "🐶", pack: "animals", bgClass: "bg-sky-50", borderClass: "border-sky-300", accentTone: 392.0 },
  { id: "sheep", label: "Sheep", spokenPhrase: "Sheep! Baa!", emoji: "🐑", pack: "animals", bgClass: "bg-emerald-50", borderClass: "border-emerald-300", accentTone: 440.0 },
  { id: "frog", label: "Frog", spokenPhrase: "Frog! Ribbit ribbit!", emoji: "🐸", pack: "animals", bgClass: "bg-lime-50", borderClass: "border-lime-300", accentTone: 493.88 },
  { id: "elephant", label: "Elephant", spokenPhrase: "Elephant! Pawoo!", emoji: "🐘", pack: "animals", bgClass: "bg-indigo-50", borderClass: "border-indigo-300", accentTone: 196.0 },

  // First Words
  { id: "mama", label: "Mama", spokenPhrase: "Ma-ma! Mama!", emoji: "👩", pack: "words", bgClass: "bg-rose-50", borderClass: "border-rose-300" },
  { id: "dada", label: "Dada", spokenPhrase: "Da-da! Dada!", emoji: "👨", pack: "words", bgClass: "bg-sky-50", borderClass: "border-sky-300" },
  { id: "ball", label: "Ball", spokenPhrase: "Ball! Bounce, ball!", emoji: "⚽", pack: "words", bgClass: "bg-emerald-50", borderClass: "border-emerald-300" },
  { id: "apple", label: "Apple", spokenPhrase: "Apple! Crunch!", emoji: "🍎", pack: "words", bgClass: "bg-red-50", borderClass: "border-red-300" },
  { id: "water", label: "Water", spokenPhrase: "Water! Sip, sip!", emoji: "💧", pack: "words", bgClass: "bg-cyan-50", borderClass: "border-cyan-300" },
  { id: "book", label: "Book", spokenPhrase: "Book! Open the book!", emoji: "📖", pack: "words", bgClass: "bg-amber-50", borderClass: "border-amber-300" },
  { id: "car", label: "Car", spokenPhrase: "Car! Vroom vroom!", emoji: "🚗", pack: "words", bgClass: "bg-orange-50", borderClass: "border-orange-300" },
  { id: "sun", label: "Sun", spokenPhrase: "Sun! Bright sun!", emoji: "☀️", pack: "words", bgClass: "bg-yellow-50", borderClass: "border-yellow-300" },

  // Colors
  { id: "red", label: "Red", spokenPhrase: "Red!", emoji: "❤️", pack: "colors", bgClass: "bg-red-100", borderClass: "border-red-400" },
  { id: "blue", label: "Blue", spokenPhrase: "Blue!", emoji: "💙", pack: "colors", bgClass: "bg-blue-100", borderClass: "border-blue-400" },
  { id: "yellow", label: "Yellow", spokenPhrase: "Yellow!", emoji: "💛", pack: "colors", bgClass: "bg-yellow-100", borderClass: "border-yellow-400" },
  { id: "green", label: "Green", spokenPhrase: "Green!", emoji: "💚", pack: "colors", bgClass: "bg-emerald-100", borderClass: "border-emerald-400" },
  { id: "orange", label: "Orange", spokenPhrase: "Orange!", emoji: "🧡", pack: "colors", bgClass: "bg-orange-100", borderClass: "border-orange-400" },
  { id: "purple", label: "Purple", spokenPhrase: "Purple!", emoji: "💜", pack: "colors", bgClass: "bg-purple-100", borderClass: "border-purple-400" },

  // Everyday Objects
  { id: "spoon", label: "Spoon", spokenPhrase: "Spoon!", emoji: "🥄", pack: "objects", bgClass: "bg-stone-100", borderClass: "border-stone-300" },
  { id: "shoe", label: "Shoe", spokenPhrase: "Shoe!", emoji: "👟", pack: "objects", bgClass: "bg-sky-50", borderClass: "border-sky-300" },
  { id: "bed", label: "Bed", spokenPhrase: "Bed! Nighty night!", emoji: "🛏️", pack: "objects", bgClass: "bg-indigo-50", borderClass: "border-indigo-300" },
  { id: "moon", label: "Moon", spokenPhrase: "Moon!", emoji: "🌙", pack: "objects", bgClass: "bg-amber-50", borderClass: "border-amber-300" },
  { id: "star", label: "Star", spokenPhrase: "Star! Twinkle star!", emoji: "⭐", pack: "objects", bgClass: "bg-yellow-50", borderClass: "border-yellow-300" },
  { id: "tree", label: "Tree", spokenPhrase: "Tree!", emoji: "🌳", pack: "objects", bgClass: "bg-emerald-50", borderClass: "border-emerald-300" },
];

export interface SupervisionSettings {
  ageMode: AgeMode;
  slowSpeech: boolean;
  chimesEnabled: boolean;
  dailyLimitMinutes: number; // 0 = unlimited
  pin: string;
}

export interface PlayStats {
  date: string;
  audioTaps: number;
  quizMatches: number;
  gamesFinished: number;
  secondsPlayed: number;
}

const SETTINGS_KEY = "kinday_supervision_settings_v2";
const STATS_KEY = "kinday_play_stats_v2";

export const DEFAULT_SETTINGS: SupervisionSettings = {
  ageMode: "all",
  slowSpeech: true,
  chimesEnabled: true,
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
