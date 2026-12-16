"use client";

import { useState, useEffect, useCallback } from "react";
import confetti from "canvas-confetti";
import { Volume2, HelpCircle, Sparkles } from "lucide-react";
import { AUDIO_CARDS, AUDIO_PACKS, AudioCardItem } from "@/lib/content";
import {
  playCelebrationChord,
  playGentleNudge,
  playTapPop,
  playTone,
  speakTelugu,
} from "@/lib/audio";

interface AudioTrainingViewProps {
  slowSpeech: boolean;
  chimesEnabled: boolean;
  showPhoneticHints: boolean;
  forcePhonetic: boolean;
  onAudioTap: () => void;
  onQuizMatch: () => void;
}

export default function AudioTrainingView({
  slowSpeech,
  chimesEnabled,
  showPhoneticHints,
  forcePhonetic,
  onAudioTap,
  onQuizMatch,
}: AudioTrainingViewProps) {
  const [selectedPack, setSelectedPack] = useState<AudioCardItem["pack"]>("animals");
  const [subMode, setSubMode] = useState<"explore" | "quiz">("explore");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const [quizChoices, setQuizChoices] = useState<AudioCardItem[]>([]);
  const [targetCard, setTargetCard] = useState<AudioCardItem | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string>("విని సరియైన బొమ్మను నొక్కండి!");

  const packCards = AUDIO_CARDS.filter((c) => c.pack === selectedPack);

  const speakPromptForCard = useCallback(
    (card: AudioCardItem) => {
      speakTelugu(
        `${card.teluguLabel} ఎక్కడ ఉంది?`,
        `Where is ${card.phoneticLabel}?`,
        slowSpeech,
        forcePhonetic
      );
    },
    [slowSpeech, forcePhonetic]
  );

  const generateQuizRound = useCallback(
    (pack: AudioCardItem["pack"]) => {
      const pool = AUDIO_CARDS.filter((c) => c.pack === pack);
      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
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
    if (subMode === "quiz") {
      generateQuizRound(selectedPack);
    }
  }, [subMode, selectedPack, generateQuizRound]);

  const handleExploreTap = (card: AudioCardItem) => {
    setActiveCardId(card.id);
    if (chimesEnabled) {
      if (card.accentTone) playTone(card.accentTone, 0.22, 0, "triangle", 0.13);
      else playTapPop(true);
    }
    speakTelugu(card.spokenTelugu, card.spokenPhonetic, slowSpeech, forcePhonetic);
    onAudioTap();
    setTimeout(() => setActiveCardId((cur) => (cur === card.id ? null : cur)), 650);
  };

  const handleQuizTap = (card: AudioCardItem) => {
    if (!targetCard) return;
    if (card.id === targetCard.id) {
      playCelebrationChord(chimesEnabled);
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.65 } });
      setQuizFeedback(`భలే! అది ${card.teluguLabel}!`);
      speakTelugu(
        `భలే! ${card.spokenTelugu}`,
        `Bhaley! ${card.spokenPhonetic}`,
        slowSpeech,
        forcePhonetic
      );
      onQuizMatch();
      setTimeout(() => generateQuizRound(selectedPack), 1600);
    } else {
      playGentleNudge(chimesEnabled);
      setQuizFeedback(`అది ${card.teluguLabel}! ${targetCard.teluguLabel} వెతుకుదాం.`);
      speakTelugu(
        `అది ${card.teluguLabel}. ${targetCard.teluguLabel} ఎక్కడ ఉంది?`,
        `That is ${card.phoneticLabel}. Where is ${targetCard.phoneticLabel}?`,
        slowSpeech,
        forcePhonetic
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-mode + Telugu Pack Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {AUDIO_PACKS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => setSelectedPack(pack.id)}
              className={`px-4 py-2.5 rounded-2xl text-sm font-extrabold border-2 transition-all flex items-center gap-2 whitespace-nowrap ${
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

        <div className="inline-flex bg-white border border-amber-200 p-1 rounded-2xl self-start">
          <button
            onClick={() => setSubMode("explore")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              subMode === "explore"
                ? "bg-orange-500 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Volume2 className="w-4 h-4" /> విను &amp; నేర్చుకో
          </button>
          <button
            onClick={() => setSubMode("quiz")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              subMode === "quiz"
                ? "bg-orange-500 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <HelpCircle className="w-4 h-4" /> విని కనిపెట్టు
          </button>
        </div>
      </div>

      {/* Mode A: Tap & Hear Cards (Ages 1-2) */}
      {subMode === "explore" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {packCards.map((card) => {
            const isSpeaking = activeCardId === card.id;
            const isTeluguGlyph = selectedPack === "achulu";
            return (
              <button
                key={card.id}
                onClick={() => handleExploreTap(card)}
                className={`group rounded-3xl border-4 p-5 flex flex-col items-center justify-center gap-2.5 text-center transition-all duration-150 select-none shadow-sm active:scale-95 ${
                  card.bgClass
                } ${card.borderClass} ${
                  isSpeaking ? "ring-4 ring-orange-400 scale-[1.03] shadow-md" : "hover:shadow-md"
                }`}
                style={{ minHeight: "178px" }}
              >
                <span
                  className={`leading-none transition-transform group-hover:scale-110 ${
                    isTeluguGlyph
                      ? "text-6xl sm:text-7xl font-black text-orange-700"
                      : "text-6xl sm:text-7xl"
                  }`}
                >
                  {card.emoji}
                </span>
                <span className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                  {card.teluguLabel}
                </span>
                {showPhoneticHints && (
                  <span className="text-xs font-bold text-stone-500">
                    {card.phoneticLabel} • {card.englishHint}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Mode B: Listen & Find Telugu Audio Quiz */}
      {subMode === "quiz" && targetCard && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-stone-900">{quizFeedback}</p>
                <p className="text-xs text-stone-500">తెలుగు మాట విని పెద్ద బొమ్మను నొక్కండి</p>
              </div>
            </div>
            <button
              onClick={() => speakPromptForCard(targetCard)}
              className="px-5 py-3 bg-amber-400 hover:bg-amber-500 text-stone-900 font-extrabold text-sm rounded-2xl flex items-center gap-2 shadow-sm active:scale-95"
            >
              <Volume2 className="w-5 h-5" /> మళ్ళీ వినండి
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
            {quizChoices.map((card) => (
              <button
                key={card.id}
                onClick={() => handleQuizTap(card)}
                className={`rounded-3xl border-4 p-8 flex flex-col items-center justify-center gap-2.5 transition-all active:scale-95 shadow-sm hover:shadow-md ${card.bgClass} ${card.borderClass}`}
                style={{ minHeight: "190px" }}
              >
                <span className="text-7xl sm:text-8xl leading-none font-black text-orange-700">
                  {card.emoji}
                </span>
                <span className="text-xl sm:text-2xl font-black text-stone-900">
                  {card.teluguLabel}
                </span>
                {showPhoneticHints && (
                  <span className="text-xs font-bold text-stone-500">{card.phoneticLabel}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
