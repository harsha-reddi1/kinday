// Offline Telugu + Phonetic Web Speech & Gentle Web Audio Chimes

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

export function playTapPop(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.12, 0, "sine", 0.12);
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

export function findTeluguVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("te")) ||
    voices.find((v) => /telugu/i.test(v.name)) ||
    null
  );
}

export function speakTelugu(
  teluguText: string,
  phoneticFallback: string,
  slowMode = true,
  forcePhonetic = false
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const teluguVoice = forcePhonetic ? null : findTeluguVoice();
    const utterance = new SpeechSynthesisUtterance(teluguVoice ? teluguText : phoneticFallback);

    if (teluguVoice) {
      utterance.voice = teluguVoice;
      utterance.lang = teluguVoice.lang || "te-IN";
    } else {
      const voices = window.speechSynthesis.getVoices();
      const enIndia =
        voices.find((v) => v.lang.toLowerCase() === "en-in") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en"));
      if (enIndia) utterance.voice = enIndia;
      utterance.lang = enIndia?.lang || "en-IN";
    }

    utterance.rate = slowMode ? 0.78 : 0.94;
    utterance.pitch = 1.08;
    utterance.volume = 1.0;

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore if speech synthesis is unavailable
  }
}
