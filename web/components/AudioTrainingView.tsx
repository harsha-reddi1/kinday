"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Volume2,
  HelpCircle,
  Sparkles,
  Gift,
  Music,
  RotateCcw,
  Play,
  Pause,
} from "lucide-react";
import { AUDIO_CARDS, AUDIO_PACKS, AudioCardItem, PackId } from "@/lib/content";
import {
  playCelebrationChord,
  playGentleNudge,
  playSoundEffect,
  playTone,
  SARGAM_NOTES,
  speakTelugu,
  speakTeluguTrain,
  stopSpeech,
} from "@/lib/audio";
import { CardArtwork, PeekabooHiderSvg } from "@/components/Illustrations";

interface AudioTrainingViewProps {
  slowSpeech: boolean;
  childVoice: boolean;
  repeatTraining: boolean;
  chimesEnabled: boolean;
  showPhoneticHints: boolean;
  forcePhonetic: boolean;
  onAudioTap: () => void;
  onQuizMatch: () => void;
}

const PEEKABOO_HIDERS: Array<{ kind: "tree" | "cloud" | "gift" | "basket"; label: string; bg: string }> = [
  { kind: "tree", label: "చెట్టు", bg: "bg-emerald-50 border-emerald-300" },
  { kind: "cloud", label: "మబ్బు", bg: "bg-sky-50 border-sky-300" },
  { kind: "gift", label: "పెట్టె", bg: "bg-rose-50 border-rose-300" },
  { kind: "basket", label: "బుట్ట", bg: "bg-amber-50 border-amber-300" },
];

export default function AudioTrainingView({
  slowSpeech,
  childVoice,
  repeatTraining,
  chimesEnabled,
  showPhoneticHints,
  forcePhonetic,
  onAudioTap,
  onQuizMatch,
}: AudioTrainingViewProps) {
  const [selectedPack, setSelectedPack] = useState<PackId>("animals");
  const [subMode, setSubMode] = useState<"explore" | "peekaboo" | "piano" | "quiz">("explore");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [activeBubbleText, setActiveBubbleText] = useState<string | null>(null);

  const [autoTrainActive, setAutoTrainActive] = useState(false);
  const [autoTrainIndex, setAutoTrainIndex] = useState(0);

  const [peekCards, setPeekCards] = useState<AudioCardItem[]>([]);
  const [peekOpened, setPeekOpened] = useState<boolean[]>([false, false, false, false]);

  const [activePianoIdx, setActivePianoIdx] = useState<number | null>(null);

  const [quizChoiceCount, setQuizChoiceCount] = useState<2 | 4>(2);
  const [quizChoices, setQuizChoices] = useState<AudioCardItem[]>([]);
  const [targetCard, setTargetCard] = useState<AudioCardItem | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string>("విని సరియైన బొమ్మను నొక్కండి!");

  const packCards = AUDIO_CARDS.filter((c) => c.pack === selectedPack);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const speakCardAudio = useCallback(
    (card: AudioCardItem) => {
      playSoundEffect(card.soundEffect || "pop", chimesEnabled);
      if (repeatTraining) {
        speakTeluguTrain(
          card.teluguLabel,
          card.spokenTelugu,
          card.phoneticLabel,
          card.spokenPhonetic,
          slowSpeech,
          forcePhonetic,
          childVoice
        );
      } else {
        speakTelugu(card.spokenTelugu, card.spokenPhonetic, slowSpeech, forcePhonetic, childVoice);
      }
    },
    [chimesEnabled, repeatTraining, slowSpeech, forcePhonetic, childVoice]
  );

  const setupPeekaboo = useCallback(() => {
    const surprisePool = AUDIO_CARDS.filter((c) =>
      ["animals", "actions", "food", "words"].includes(c.pack)
    );
    const picked = [...surprisePool].sort(() => Math.random() - 0.5).slice(0, 4);
    setPeekCards(picked);
    setPeekOpened([false, false, false, false]);
    speakTelugu(
      "దాగుడుమూతలు! ఎవరు దాక్కున్నారు?",
      "Peek a boo! Who is hiding?",
      slowSpeech,
      forcePhonetic,
      childVoice
    );
  }, [slowSpeech, forcePhonetic, childVoice]);

  const speakPromptForCard = useCallback(
    (card: AudioCardItem) => {
      speakTelugu(
        `${card.teluguLabel} ఎక్కడ ఉంది?`,
        `Where is ${card.phoneticLabel}?`,
        slowSpeech,
        forcePhonetic,
        childVoice
      );
    },
    [slowSpeech, forcePhonetic, childVoice]
  );

  const generateQuizRound = useCallback(
    (pack: PackId, count: 2 | 4) => {
      const pool = AUDIO_CARDS.filter((c) => c.pack === pack);
      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
      const target = shuffled[Math.floor(Math.random() * shuffled.length)];
      setQuizChoices(shuffled);
      setTargetCard(target);
      setQuizFeedback(
        showPhoneticHints
          ? `${target.teluguLabel} ఎక్కడ ఉంది? (${target.phoneticLabel})`
          : `${target.teluguLabel} ఎక్కడ ఉంది?`
      );
      speakPromptForCard(target);
    },
    [showPhoneticHints, speakPromptForCard]
  );

  useEffect(() => {
    setAutoTrainIndex(0);
  }, [selectedPack]);

  useEffect(() => {
    if (subMode !== "explore") setAutoTrainActive(false);
    if (subMode === "quiz") {
      generateQuizRound(selectedPack, quizChoiceCount);
    } else if (subMode === "peekaboo") {
      setupPeekaboo();
    }
  }, [subMode, selectedPack, quizChoiceCount, generateQuizRound, setupPeekaboo]);

  useEffect(() => {
    if (!autoTrainActive || subMode !== "explore" || packCards.length === 0) return;

    const currentCard = packCards[autoTrainIndex % packCards.length];
    setActiveCardId(currentCard.id);
    setActiveBubbleText(currentCard.spokenTelugu);
    speakCardAudio(currentCard);
    onAudioTap();

    const timer = setInterval(() => {
      setAutoTrainIndex((prev) => (prev + 1) % packCards.length);
    }, 4200);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTrainActive, autoTrainIndex, subMode, selectedPack]);

  const handleExploreTap = (card: AudioCardItem) => {
    setAutoTrainActive(false);
    setActiveCardId(card.id);
    setActiveBubbleText(card.spokenTelugu);
    speakCardAudio(card);
    onAudioTap();
    setTimeout(() => {
      setActiveCardId((cur) => (cur === card.id ? null : cur));
    }, 850);
  };

  const handlePeekTap = (idx: number) => {
    const card = peekCards[idx];
    if (!card) return;
    if (!peekOpened[idx]) {
      setPeekOpened((prev) => prev.map((v, i) => (i === idx ? true : v)));
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
      onAudioTap();
    }
    playSoundEffect(card.soundEffect || "pop", chimesEnabled);
    speakTelugu(
      `హాయ్! ${card.spokenTelugu}`,
      `Peek a boo! ${card.spokenPhonetic}`,
      slowSpeech,
      forcePhonetic,
      childVoice
    );
  };

  const handlePianoTap = (idx: number) => {
    const note = SARGAM_NOTES[idx];
    setActivePianoIdx(idx);
    if (chimesEnabled) {
      playTone(note.freq, 0.4, 0, "triangle", 0.16);
    }
    speakTelugu(note.sargam, note.phonetic, slowSpeech, forcePhonetic, childVoice);
    onAudioTap();
    setTimeout(() => setActivePianoIdx((cur) => (cur === idx ? null : cur)), 280);
  };

  const handleQuizTap = (card: AudioCardItem) => {
    if (!targetCard) return;
    if (card.id === targetCard.id) {
      playCelebrationChord(chimesEnabled);
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.65 } });
      setQuizFeedback(`భలే! అది ${card.teluguLabel}!`);
      speakTelugu(
        `భలే! ${card.spokenTelugu}`,
        `Bhaley! ${card.spokenPhonetic}`,
        slowSpeech,
        forcePhonetic,
        childVoice
      );
      onQuizMatch();
      setTimeout(() => generateQuizRound(selectedPack, quizChoiceCount), 1700);
    } else {
      playGentleNudge(chimesEnabled);
      setQuizFeedback(`అది ${card.teluguLabel}! ${targetCard.teluguLabel} వెతుకుదాం.`);
      speakTelugu(
        `అది ${card.teluguLabel}. ${targetCard.teluguLabel} ఎక్కడ ఉంది?`,
        `That is ${card.phoneticLabel}. Where is ${targetCard.phoneticLabel}?`,
        slowSpeech,
        forcePhonetic,
        childVoice
      );
    }
  };

  const heroCard = packCards[autoTrainIndex % Math.max(1, packCards.length)];

  return (
    <div className="space-y-5">
      {/* Mode Switcher & Auto-Train */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white border-2 border-amber-200 p-1.5 rounded-2xl gap-1 shadow-sm">
          {[
            { id: "explore", label: "విను & ఆడుకో", hint: "Tap & Hear", icon: <Volume2 className="w-4 h-4" /> },
            { id: "peekaboo", label: "దాగుడుమూతలు", hint: "Peek-a-Boo", icon: <Gift className="w-4 h-4" /> },
            { id: "piano", label: "సంగీతం", hint: "Piano", icon: <Music className="w-4 h-4" /> },
            { id: "quiz", label: "విని కనిపెట్టు", hint: "Quiz", icon: <HelpCircle className="w-4 h-4" /> },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setSubMode(m.id as typeof subMode)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                subMode === m.id
                  ? "bg-orange-600 text-white shadow-sm"
                  : "text-stone-700 hover:bg-amber-50 hover:text-stone-900"
              }`}
            >
              {m.icon}
              <span className="font-telugu">{m.label}</span>
              {showPhoneticHints && <span className="opacity-75 hidden sm:inline">({m.hint})</span>}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {subMode === "explore" && (
            <button
              onClick={() => setAutoTrainActive((v) => !v)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-1.5 border-2 transition-all shadow-sm ${
                autoTrainActive
                  ? "bg-emerald-600 border-emerald-700 text-white"
                  : "bg-white border-amber-300 text-stone-800 hover:bg-amber-100"
              }`}
            >
              {autoTrainActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="font-telugu">{autoTrainActive ? "ఆపు (Stop)" : "ఆటో శిక్షణ (Auto-Train)"}</span>
            </button>
          )}

          <AnimatePresence mode="wait">
            {activeBubbleText && subMode === "explore" && (
              <motion.div
                key={activeBubbleText}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="px-4 py-2 bg-orange-100 border-2 border-orange-300 rounded-2xl text-sm font-black text-orange-950 flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4 text-orange-600" />
                <span className="font-telugu">{activeBubbleText}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Category Pack Selector */}
      {(subMode === "explore" || subMode === "quiz") && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
          {AUDIO_PACKS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => setSelectedPack(pack.id)}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                selectedPack === pack.id
                  ? "bg-amber-300 border-amber-500 text-stone-950 shadow-sm"
                  : "bg-white border-amber-200/80 text-stone-700 hover:border-amber-300"
              }`}
            >
              <span className="font-telugu">{pack.teluguLabel}</span>
              {showPhoneticHints && (
                <span className="text-[11px] font-semibold opacity-75">({pack.phoneticLabel})</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* AUTO-TRAIN HERO CARD */}
      {subMode === "explore" && autoTrainActive && heroCard && (
        <motion.button
          type="button"
          key={heroCard.id}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          onClick={() => speakCardAudio(heroCard)}
          aria-label={`${heroCard.teluguLabel} ${heroCard.phoneticLabel}`}
          className={`w-full max-w-lg mx-auto rounded-[2.5rem] border-2 tactile-card p-10 text-center flex flex-col items-center gap-4 shadow-md ${heroCard.bgClass} ${heroCard.borderClass}`}
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] }}
            transition={{ repeat: Infinity, duration: 2.4 }}
          >
            <CardArtwork id={heroCard.id} className="w-36 h-36 sm:w-44 sm:h-44" />
          </motion.div>
          <h2 className="font-telugu text-4xl font-black text-stone-900">{heroCard.teluguLabel}</h2>
          <p className="font-telugu text-base font-bold text-orange-700">{heroCard.spokenTelugu}</p>
          {showPhoneticHints && (
            <p className="text-xs font-bold text-stone-600">
              {heroCard.phoneticLabel} • {heroCard.englishHint}
            </p>
          )}
        </motion.button>
      )}

      {/* MODE 1: TACTILE ILLUSTRATED CARDS */}
      {subMode === "explore" && !autoTrainActive && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {packCards.map((card) => {
            const isSpeaking = activeCardId === card.id;
            return (
              <motion.button
                type="button"
                key={card.id}
                aria-label={`${card.teluguLabel} (${card.phoneticLabel})`}
                animate={
                  isSpeaking
                    ? { scale: [1, 1.08, 0.96, 1.03, 1], rotate: [0, -3, 3, 0] }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ duration: 0.45 }}
                onClick={() => handleExploreTap(card)}
                className={`relative rounded-[2rem] border-2 tactile-card p-5 flex flex-col items-center justify-center gap-2.5 text-center shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400 ${
                  card.bgClass
                } ${card.borderClass} ${isSpeaking ? "ring-4 ring-orange-400 shadow-lg" : "hover:shadow-md"}`}
                style={{ minHeight: "196px" }}
              >
                <CardArtwork id={card.id} className="w-24 h-24 sm:w-28 sm:h-28" />
                <span className="font-telugu text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                  {card.teluguLabel}
                </span>
                {showPhoneticHints && (
                  <span className="text-xs font-bold text-stone-600">
                    {card.phoneticLabel} • {card.englishHint}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* MODE 2: PEEK-A-BOO */}
      {subMode === "peekaboo" && (
        <div className="space-y-5">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-telugu text-lg sm:text-xl font-black text-stone-900">
                దాగుడుమూతలు! (Peek-a-Boo)
              </h2>
              <p className="font-telugu text-xs text-stone-600">
                బొమ్మను నొక్కి లోపల ఎవరు దాక్కున్నారో చూడండి
              </p>
            </div>
            <button
              onClick={setupPeekaboo}
              className="px-4 py-2.5 bg-amber-300 hover:bg-amber-400 text-stone-950 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 border border-amber-500"
            >
              <RotateCcw className="w-4 h-4" /> మళ్ళీ దాచు
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
            {peekCards.map((card, idx) => {
              const opened = peekOpened[idx];
              const hider = PEEKABOO_HIDERS[idx % PEEKABOO_HIDERS.length];
              return (
                <motion.button
                  type="button"
                  key={`${card.id}-${idx}`}
                  animate={
                    !opened
                      ? { y: [0, -5, 0] }
                      : { scale: [0.85, 1.06, 1] }
                  }
                  transition={
                    !opened
                      ? { repeat: Infinity, duration: 2.2, delay: idx * 0.25 }
                      : { type: "spring", stiffness: 280, damping: 16 }
                  }
                  onClick={() => handlePeekTap(idx)}
                  className={`rounded-[2rem] border-2 tactile-card p-6 sm:p-8 flex flex-col items-center justify-center gap-3 shadow-sm ${
                    opened ? `${card.bgClass} ${card.borderClass}` : hider.bg
                  }`}
                  style={{ minHeight: "210px" }}
                >
                  {opened ? (
                    <>
                      <CardArtwork id={card.id} className="w-28 h-28 sm:w-32 sm:h-32" />
                      <span className="font-telugu text-2xl font-black text-stone-900">{card.teluguLabel}</span>
                      {showPhoneticHints && (
                        <span className="text-xs font-bold text-stone-600">{card.spokenPhonetic}</span>
                      )}
                    </>
                  ) : (
                    <>
                      <PeekabooHiderSvg kind={hider.kind} className="w-28 h-28" />
                      <span className="font-telugu text-lg font-black text-stone-800">ఎవరున్నారు? నొక్కు!</span>
                      {showPhoneticHints && (
                        <span className="text-xs font-bold text-stone-600">Tap {hider.label}</span>
                      )}
                    </>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: SARGAM XYLOPHONE */}
      {subMode === "piano" && (
        <div className="space-y-5">
          <div className="bg-white border-2 border-purple-200 rounded-3xl p-5 flex items-center justify-between">
            <div>
              <h2 className="font-telugu text-lg sm:text-xl font-black text-stone-900">
                సరిగమ పియానో! (Musical Notes)
              </h2>
              <p className="font-telugu text-xs text-stone-600">
                రంగు బటన్లు నొక్కి సంగీతం &amp; తెలుగు స్వరాలు వినండి
              </p>
            </div>
            <Music className="w-7 h-7 text-purple-600" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {SARGAM_NOTES.map((note, idx) => {
              const active = activePianoIdx === idx;
              return (
                <motion.button
                  type="button"
                  key={`${note.phonetic}-${idx}`}
                  animate={active ? { scale: 1.06, y: -6 } : { scale: 1, y: 0 }}
                  onClick={() => handlePianoTap(idx)}
                  className={`rounded-[2rem] border-2 tactile-card p-5 flex flex-col items-center justify-end gap-2 shadow-sm ${note.colorClass}`}
                  style={{ minHeight: `${160 + (7 - idx) * 8}px` }}
                >
                  <span className="font-telugu text-4xl font-black">{note.sargam}</span>
                  {showPhoneticHints && (
                    <span className="text-xs font-extrabold opacity-90">{note.phonetic}</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 4: LISTEN & FIND QUIZ */}
      {subMode === "quiz" && targetCard && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="font-telugu text-lg sm:text-xl font-black text-stone-900">{quizFeedback}</p>
                <p className="font-telugu text-xs text-stone-600">తెలుగు మాట విని పెద్ద బొమ్మను నొక్కండి</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex bg-stone-100 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setQuizChoiceCount(2)}
                  className={`px-3 py-1.5 rounded-lg ${quizChoiceCount === 2 ? "bg-white shadow-sm text-stone-900" : "text-stone-600"}`}
                >
                  సులభం (2)
                </button>
                <button
                  onClick={() => setQuizChoiceCount(4)}
                  className={`px-3 py-1.5 rounded-lg ${quizChoiceCount === 4 ? "bg-white shadow-sm text-stone-900" : "text-stone-600"}`}
                >
                  4 బొమ్మలు
                </button>
              </div>
              <button
                onClick={() => speakPromptForCard(targetCard)}
                className="px-4 py-2.5 bg-amber-300 hover:bg-amber-400 text-stone-950 font-extrabold text-xs sm:text-sm rounded-2xl flex items-center gap-1.5 border border-amber-500"
              >
                <Volume2 className="w-4 h-4" /> మళ్ళీ విను
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:gap-8 max-w-3xl mx-auto">
            {quizChoices.map((card) => (
              <motion.button
                type="button"
                key={card.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleQuizTap(card)}
                className={`rounded-[2rem] border-2 tactile-card p-8 flex flex-col items-center justify-center gap-3 shadow-sm hover:shadow-md ${card.bgClass} ${card.borderClass}`}
                style={{ minHeight: quizChoiceCount === 2 ? "240px" : "195px" }}
              >
                <CardArtwork id={card.id} className="w-28 h-28 sm:w-32 sm:h-32" />
                <span className="font-telugu text-2xl font-black text-stone-900">{card.teluguLabel}</span>
                {showPhoneticHints && (
                  <span className="text-xs font-bold text-stone-600">{card.phoneticLabel}</span>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
