// Offline Child-Friendly Telugu Web Speech & Playful Synthesized Toddler Sound Effects

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundEffectType =
  | "pop"
  | "moo"
  | "chirp"
  | "roar"
  | "bounce"
  | "clap"
  | "water"
  | "train"
  | "lullaby";

export function playTone(
  freq: number,
  durationSec = 0.18,
  delaySec = 0,
  type: OscillatorType = "sine",
  gainPeak = 0.14
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

function playFreqSweep(
  fromFreq: number,
  toFreq: number,
  durationSec: number,
  delaySec = 0,
  type: OscillatorType = "sine",
  gainPeak = 0.14
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(fromFreq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, toFreq), start + durationSec);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

function playSoftClap(delaySec = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const bufferSize = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1200;

  const gain = ctx.createGain();
  gain.gain.value = 0.25;

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(ctx.currentTime + delaySec);
}

export function playSoundEffect(effect: SoundEffectType = "pop", enabled = true) {
  if (!enabled) return;
  switch (effect) {
    case "moo":
      playFreqSweep(190, 145, 0.36, 0, "sawtooth", 0.08);
      break;
    case "roar":
      playFreqSweep(210, 95, 0.38, 0, "triangle", 0.14);
      break;
    case "chirp":
      playFreqSweep(720, 1180, 0.11, 0, "sine", 0.12);
      playFreqSweep(780, 1240, 0.11, 0.14, "sine", 0.12);
      break;
    case "bounce":
      playFreqSweep(260, 680, 0.18, 0, "sine", 0.14);
      break;
    case "clap":
      playSoftClap(0);
      playSoftClap(0.16);
      playSoftClap(0.32);
      break;
    case "water":
      playFreqSweep(620, 1100, 0.1, 0, "sine", 0.11);
      playFreqSweep(540, 980, 0.1, 0.12, "sine", 0.1);
      playFreqSweep(700, 1250, 0.11, 0.24, "sine", 0.1);
      break;
    case "train":
      playSoftClap(0);
      playSoftClap(0.14);
      playTone(587.33, 0.18, 0.28, "triangle", 0.12);
      playTone(739.99, 0.22, 0.3, "triangle", 0.1);
      break;
    case "lullaby":
      playTone(523.25, 0.22, 0, "sine", 0.1);
      playTone(659.25, 0.22, 0.14, "sine", 0.1);
      playTone(783.99, 0.32, 0.28, "sine", 0.11);
      break;
    default:
      playTone(523.25, 0.14, 0, "triangle", 0.13);
      break;
  }
}

export function playTapPop(enabled = true) {
  if (!enabled) return;
  playTone(587.33, 0.12, 0, "sine", 0.12);
}

export function playCelebrationChord(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.22, 0.0, "triangle", 0.13);
  playTone(659.25, 0.22, 0.08, "triangle", 0.13);
  playTone(783.99, 0.35, 0.16, "triangle", 0.15);
  playTone(1046.5, 0.45, 0.24, "sine", 0.12);
}

export function playGentleNudge(enabled = true) {
  if (!enabled) return;
  playTone(392.0, 0.16, 0.0, "sine", 0.08);
  playTone(349.23, 0.22, 0.12, "sine", 0.07);
}

const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

export function playCountNote(indexZeroBased: number, enabled = true) {
  if (!enabled) return;
  const freq = PENTATONIC[indexZeroBased % PENTATONIC.length];
  playTone(freq, 0.26, 0, "triangle", 0.14);
}

export const SARGAM_NOTES = [
  { sargam: "స", phonetic: "Sa", freq: 261.63, colorClass: "bg-red-400 border-red-500 text-white" },
  { sargam: "రి", phonetic: "Ri", freq: 293.66, colorClass: "bg-orange-400 border-orange-500 text-white" },
  { sargam: "గ", phonetic: "Ga", freq: 329.63, colorClass: "bg-yellow-400 border-yellow-500 text-stone-900" },
  { sargam: "మ", phonetic: "Ma", freq: 349.23, colorClass: "bg-emerald-400 border-emerald-500 text-white" },
  { sargam: "ప", phonetic: "Pa", freq: 392.0, colorClass: "bg-sky-400 border-sky-500 text-white" },
  { sargam: "ధ", phonetic: "Dha", freq: 440.0, colorClass: "bg-indigo-400 border-indigo-500 text-white" },
  { sargam: "ని", phonetic: "Ni", freq: 493.88, colorClass: "bg-purple-400 border-purple-500 text-white" },
  { sargam: "స", phonetic: "Saa!", freq: 523.25, colorClass: "bg-pink-400 border-pink-500 text-white" },
];

export function findTeluguVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("te")) ||
    voices.find((v) => /telugu/i.test(v.name)) ||
    null
  );
}

export function subscribeVoicesChanged(onUpdate: () => void): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  const synth = window.speechSynthesis;
  synth.addEventListener("voiceschanged", onUpdate);
  return () => synth.removeEventListener("voiceschanged", onUpdate);
}

export function stopSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

function createUtterance(
  text: string,
  teluguVoice: SpeechSynthesisVoice | null,
  slowMode: boolean,
  childVoice: boolean
): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  if (teluguVoice) {
    utterance.voice = teluguVoice;
    utterance.lang = teluguVoice.lang || "te-IN";
  } else {
    const voices = window.speechSynthesis.getVoices();
    const enVoice =
      voices.find((v) => v.lang.toLowerCase() === "en-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en") && /female|samantha|aria|zira|google/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    if (enVoice) utterance.voice = enVoice;
    utterance.lang = enVoice?.lang || "en-IN";
  }

  // Child-like pitch (bright & playful) vs gentle grown-up pitch
  utterance.pitch = childVoice ? 1.42 : 1.08;
  utterance.rate = slowMode ? 0.74 : 0.9;
  utterance.volume = 1.0;
  return utterance;
}

export function speakTelugu(
  teluguText: string,
  phoneticFallback: string,
  slowMode = true,
  forcePhonetic = false,
  childVoice = true
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const teluguVoice = forcePhonetic ? null : findTeluguVoice();
    const text = teluguVoice ? teluguText : phoneticFallback;
    const utterance = createUtterance(text, teluguVoice, slowMode, childVoice);
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore if speech synthesis is unavailable
  }
}

/**
 * Speaks in a gentle 2-step toddler training cadence:
 * 1) Clear word ("ఆవు!")
 * 2) Brief pause, then full cheerful phrase ("ఆవు! అంబా!")
 */
export function speakTeluguTrain(
  wordTelugu: string,
  phraseTelugu: string,
  wordPhonetic: string,
  phrasePhonetic: string,
  slowMode = true,
  forcePhonetic = false,
  childVoice = true
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const teluguVoice = forcePhonetic ? null : findTeluguVoice();
    const first = createUtterance(teluguVoice ? wordTelugu : wordPhonetic, teluguVoice, true, childVoice);
    const second = createUtterance(teluguVoice ? phraseTelugu : phrasePhonetic, teluguVoice, slowMode, childVoice);
    window.speechSynthesis.speak(first);
    if (phraseTelugu !== wordTelugu || phrasePhonetic !== wordPhonetic) {
      window.speechSynthesis.speak(second);
    }
  } catch {
    // Ignore
  }
}
