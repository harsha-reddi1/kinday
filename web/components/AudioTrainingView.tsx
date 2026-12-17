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
} from "@/lib/audio";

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

const PEEKABOO_HIDERS = [
  { icon: "🌳", label: "చెట్టు", bg: "bg-emerald-100 border-emerald-400" },
  { icon: "☁️", label: "మబ్బు", bg: "bg-sky-100 border-sky-400" },
  { icon: "🎁", label: "పెట్టె", bg: "bg-rose-100 border-rose-400" },
  { icon: "🧺", label: "బుట్ట", bg: "bg-amber-100 border-amber-400" },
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

  // Auto-Train mode for effortless 1-2 yr listening
  const [autoTrainActive, setAutoTrainActive] = useState(false);
  const [autoTrainIndex, setAutoTrainIndex] = useState(0);

  // Peek-a-Boo state
  const [peekCards, setPeekCards] = useState<AudioCardItem[]>([]);
  const [peekOpened, setPeekOpened] = useState<boolean[]>([false, false, false, false]);

  // Piano active bar state
  const [activePianoIdx, setActivePianoIdx] = useState<number | null>(null);

  // Listen & Find Quiz state (Easy 2-card default for 1-2 yr olds)
  const [quizChoiceCount, setQuizChoiceCount] = useState<2 | 4>(2);
  const [quizChoices, setQuizChoices] = useState<AudioCardItem[]>([]);
  const [targetCard, setTargetCard] = useState<AudioCardItem | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string>("విని సరియైన బొమ్మను నొక్కండి!");

  const packCards = AUDIO_CARDS.filter((c) => c.pack === selectedPack);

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

  // Auto-Train timer loop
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
    }, 900);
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
      {/* Interactive Mode Switcher + Auto-Train Toggle */}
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
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                subMode === m.id
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-stone-600 hover:bg-amber-50 hover:text-stone-900"
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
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
                  ? "bg-emerald-500 border-emerald-600 text-white"
                  : "bg-white border-amber-300 text-stone-800 hover:bg-amber-100"
              }`}
            >
              {autoTrainActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{autoTrainActive ? "ఆటో ఆపు (Stop)" : "ఆటో శిక్షణ (Auto-Train)"}</span>
            </button>
          )}

          <AnimatePresence mode="wait">
            {activeBubbleText && subMode === "explore" && (
              <motion.div
                key={activeBubbleText}
                initial={{ opacity: 0, scale: 0.85, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="px-4 py-2 bg-orange-100 border-2 border-orange-300 rounded-2xl text-sm font-black text-orange-900 flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4 text-orange-600 animate-pulse" />
                <span>{activeBubbleText}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Category Pack Pills */}
      {(subMode === "explore" || subMode === "quiz") && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
          {AUDIO_PACKS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => setSelectedPack(pack.id)}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                selectedPack === pack.id
                  ? "bg-amber-400 border-amber-500 text-stone-900 shadow-sm scale-[1.02]"
                  : "bg-white border-amber-200/80 text-stone-700 hover:border-amber-300"
              }`}
            >
              <span className="text-lg">{pack.emoji}</span>
              <span>{pack.teluguLabel}</span>
              {showPhoneticHints && (
                <span className="text-[11px] font-semibold opacity-70">({pack.phoneticLabel})</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* AUTO-TRAIN HERO CARD (Effortless 1-Year-Old Audio Mode) */}
      {subMode === "explore" && autoTrainActive && heroCard && (
        <motion.div
          key={heroCard.id}
          initial={{ scale: 0.82, opacity: 0, rotate: -3 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          onClick={() => speakCardAudio(heroCard)}
          className={`max-w-lg mx-auto rounded-[2.5rem] border-4 p-10 text-center cursor-pointer shadow-lg space-y-4 ${heroCard.bgClass} ${heroCard.borderClass}`}
        >
          <motion.div
            animate={{ scale: [1, 1.15, 0.96, 1.06, 1], rotate: [0, -6, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
            className="text-8xl sm:text-9xl leading-none font-black text-orange-700"
          >
            {heroCard.emoji}
          </motion.div>
          <h2 className="text-4xl font-black text-stone-900">{heroCard.teluguLabel}</h2>
          <p className="text-base font-bold text-orange-700">{heroCard.spokenTelugu}</p>
          {showPhoneticHints && (
            <p className="text-xs font-bold text-stone-500">
              {heroCard.phoneticLabel} • {heroCard.englishHint}
            </p>
          )}
        </motion.div>
      )}

      {/* MODE 1: TAP, SQUISH & HEAR GRID */}
      {subMode === "explore" && !autoTrainActive && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {packCards.map((card) => {
            const isSpeaking = activeCardId === card.id;
            const isTeluguGlyph = selectedPack === "achulu";
            return (
              <motion.button
                key={card.id}
                whileTap={{ scale: 0.86, rotate: -3 }}
                animate={
                  isSpeaking
                    ? { scale: [1, 1.14, 0.93, 1.06, 1], rotate: [0, -6, 6, -3, 0] }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ duration: 0.55 }}
                onClick={() => handleExploreTap(card)}
                className={`relative overflow-visible rounded-[2rem] border-4 p-5 flex flex-col items-center justify-center gap-2 text-center select-none shadow-sm ${
                  card.bgClass
                } ${card.borderClass} ${isSpeaking ? "ring-4 ring-orange-400 shadow-xl" : "hover:shadow-md"}`}
                style={{ minHeight: "192px" }}
              >
                {/* Floating Emoji & Sparkle Shower when tapped */}
                {isSpeaking && (
                  <>
                    <motion.span
                      initial={{ opacity: 1, y: 0, x: 0, scale: 0.7 }}
                      animate={{ opacity: 0, y: -48, x: -18, scale: 1.4 }}
                      transition={{ duration: 0.75 }}
                      className="absolute -top-2 left-5 text-2xl pointer-events-none"
                    >
                      ⭐
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 1, y: 0, x: 0, scale: 0.7 }}
                      animate={{ opacity: 0, y: -54, x: 18, scale: 1.5 }}
                      transition={{ duration: 0.8 }}
                      className="absolute -top-2 right-5 text-2xl pointer-events-none"
                    >
                      {isTeluguGlyph ? "✨" : card.emoji}
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 1, y: 0, scale: 0.6 }}
                      animate={{ opacity: 0, y: -42, scale: 1.3 }}
                      transition={{ duration: 0.7 }}
                      className="absolute top-2 text-xl pointer-events-none"
                    >
                      🎵
                    </motion.span>
                  </>
                )}

                <motion.span
                  animate={isSpeaking ? { y: [0, -10, 0] } : { y: 0 }}
                  transition={{ duration: 0.45 }}
                  className={`leading-none ${
                    isTeluguGlyph
                      ? "text-6xl sm:text-7xl font-black text-orange-700"
                      : "text-6xl sm:text-7xl"
                  }`}
                >
                  {card.emoji}
                </motion.span>
                <span className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                  {card.teluguLabel}
                </span>
                {showPhoneticHints && (
                  <span className="text-xs font-bold text-stone-500">
                    {card.phoneticLabel} • {card.englishHint}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* MODE 2: PEEK-A-BOO SURPRISE BOXES */}
      {subMode === "peekaboo" && (
        <div className="space-y-5">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-stone-900">
                దాగుడుమూతలు! (Peek-a-Boo)
              </h2>
              <p className="text-xs text-stone-500">
                బొమ్మను నొక్కి లోపల ఎవరు దాక్కున్నారో చూడండి!
              </p>
            </div>
            <button
              onClick={setupPeekaboo}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-stone-900 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
            >
              <RotateCcw className="w-4 h-4" /> మళ్ళీ దాచు (Hide Again)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
            {peekCards.map((card, idx) => {
              const opened = peekOpened[idx];
              const hider = PEEKABOO_HIDERS[idx % PEEKABOO_HIDERS.length];
              return (
                <motion.button
                  key={`${card.id}-${idx}`}
                  whileTap={{ scale: 0.88 }}
                  animate={
                    !opened
                      ? { y: [0, -7, 0], rotate: [0, -3, 3, 0] }
                      : { scale: [0.8, 1.1, 1] }
                  }
                  transition={
                    !opened
                      ? { repeat: Infinity, duration: 1.9, delay: idx * 0.25 }
                      : { type: "spring", stiffness: 280, damping: 14 }
                  }
                  onClick={() => handlePeekTap(idx)}
                  className={`rounded-[2rem] border-4 p-8 flex flex-col items-center justify-center gap-3 shadow-sm ${
                    opened ? `${card.bgClass} ${card.borderClass}` : hider.bg
                  }`}
                  style={{ minHeight: "205px" }}
                >
                  {opened ? (
                    <>
                      <span className="text-7xl sm:text-8xl leading-none">{card.emoji}</span>
                      <span className="text-2xl font-black text-stone-900">{card.teluguLabel}</span>
                      {showPhoneticHints && (
                        <span className="text-xs font-bold text-stone-600">{card.spokenPhonetic}</span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="text-7xl sm:text-8xl leading-none">{hider.icon}</span>
                      <span className="text-lg font-black text-stone-800">ఎవరున్నారు? నొక్కు!</span>
                      {showPhoneticHints && (
                        <span className="text-xs font-bold text-stone-500">Tap {hider.label}!</span>
                      )}
                    </>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: TELUGU SARGAM XYLOPHONE */}
      {subMode === "piano" && (
        <div className="space-y-5">
          <div className="bg-white border-2 border-purple-200 rounded-3xl p-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-stone-900">
                సరిగమ పియానో! (Musical Notes)
              </h2>
              <p className="text-xs text-stone-500">
                రంగు బటన్లు నొక్కి సంగీతం &amp; తెలుగు స్వరాలు వినండి
              </p>
            </div>
            <Music className="w-7 h-7 text-purple-500" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {SARGAM_NOTES.map((note, idx) => {
              const active = activePianoIdx === idx;
              return (
                <motion.button
                  key={`${note.phonetic}-${idx}`}
                  whileTap={{ scale: 0.9, y: 8 }}
                  animate={active ? { scale: 1.09, y: -8 } : { scale: 1, y: 0 }}
                  onClick={() => handlePianoTap(idx)}
                  className={`relative rounded-[2rem] border-4 p-5 flex flex-col items-center justify-end gap-2 shadow-md select-none ${note.colorClass}`}
                  style={{ minHeight: `${160 + (7 - idx) * 8}px` }}
                >
                  {active && (
                    <motion.span
                      initial={{ opacity: 1, y: 0 }}
                      animate={{ opacity: 0, y: -36 }}
                      className="absolute top-3 text-2xl pointer-events-none"
                    >
                      🎶
                    </motion.span>
                  )}
                  <span className="text-4xl font-black">{note.sargam}</span>
                  {showPhoneticHints && (
                    <span className="text-xs font-extrabold opacity-90">{note.phonetic}</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 4: LISTEN & FIND QUIZ (Easy 2-Card Default) */}
      {subMode === "quiz" && targetCard && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-stone-900">{quizFeedback}</p>
                <p className="text-xs text-stone-500">తెలుగు మాట విని పెద్ద బొమ్మను నొక్కండి</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex bg-stone-100 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setQuizChoiceCount(2)}
                  className={`px-3 py-1.5 rounded-lg ${quizChoiceCount === 2 ? "bg-white shadow-sm text-stone-900" : "text-stone-500"}`}
                >
                  సులభం (2)
                </button>
                <button
                  onClick={() => setQuizChoiceCount(4)}
                  className={`px-3 py-1.5 rounded-lg ${quizChoiceCount === 4 ? "bg-white shadow-sm text-stone-900" : "text-stone-500"}`}
                >
                  4 బొమ్మలు
                </button>
              </div>
              <button
                onClick={() => speakPromptForCard(targetCard)}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-stone-900 font-extrabold text-xs sm:text-sm rounded-2xl flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <Volume2 className="w-4 h-4" /> మళ్ళీ విను
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:gap-8 max-w-3xl mx-auto">
            {quizChoices.map((card) => (
              <motion.button
                key={card.id}
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.03 }}
                onClick={() => handleQuizTap(card)}
                className={`rounded-[2rem] border-4 p-8 flex flex-col items-center justify-center gap-3 shadow-sm hover:shadow-md ${card.bgClass} ${card.borderClass}`}
                style={{ minHeight: quizChoiceCount === 2 ? "240px" : "190px" }}
              >
                <span className="text-8xl leading-none font-black text-orange-700">
                  {card.emoji}
                </span>
                <span className="text-2xl font-black text-stone-900">{card.teluguLabel}</span>
                {showPhoneticHints && (
                  <span className="text-xs font-bold text-stone-500">{card.phoneticLabel}</span>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
