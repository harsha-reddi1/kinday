"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { RotateCcw, Volume2, Sparkles } from "lucide-react";
import { TELUGU_NUMBERS } from "@/lib/content";
import {
  playCelebrationChord,
  playCountNote,
  playGentleNudge,
  playTapPop,
  speakTelugu,
  stopSpeech,
} from "@/lib/audio";
import { CardArtwork } from "@/components/Illustrations";

interface KidsGamesViewProps {
  slowSpeech: boolean;
  childVoice: boolean;
  chimesEnabled: boolean;
  showPhoneticHints: boolean;
  forcePhonetic: boolean;
  onGameComplete: () => void;
}

const MEMORY_PAIR_IDS = ["simham", "aavu", "maamidi", "enugu", "baathu", "apple"];

interface MemoryCard {
  uid: number;
  artId: string;
  flipped: boolean;
  matched: boolean;
}

const SHAPE_OPTIONS = [
  { id: "erupu-vrutham", telugu: "ఎరుపు వృత్తం", phonetic: "Erupu Vrutham (Red Circle)", color: "#EF4444", shape: "circle" },
  { id: "neelam-nakshathram", telugu: "నీలం నక్షత్రం", phonetic: "Neelam Nakshathram (Blue Star)", color: "#3B82F6", shape: "star" },
  { id: "aakupachha-chathurasram", telugu: "ఆకుపచ్చ చతురస్రం", phonetic: "Green Square", color: "#10B981", shape: "square" },
  { id: "pasupu-tribhujam", telugu: "పసుపు త్రిభుజం", phonetic: "Pasupu Tribhujam (Yellow Triangle)", color: "#F59E0B", shape: "triangle" },
  { id: "oodaa-hrudayam", telugu: "ఊదా హృదయం", phonetic: "Oodaa Hrudayam (Purple Heart)", color: "#A855F7", shape: "heart" },
  { id: "naaranja-vrutham", telugu: "నారింజ వృత్తం", phonetic: "Naaranja Vrutham (Orange Circle)", color: "#F97316", shape: "circle" },
];

export default function KidsGamesView({
  slowSpeech,
  childVoice,
  chimesEnabled,
  showPhoneticHints,
  forcePhonetic,
  onGameComplete,
}: KidsGamesViewProps) {
  const [activeGame, setActiveGame] = useState<"memory" | "shapes" | "counting">("memory");

  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [memoryWon, setMemoryWon] = useState(false);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const resetMemoryGame = useCallback(() => {
    const deck = [...MEMORY_PAIR_IDS, ...MEMORY_PAIR_IDS]
      .sort(() => Math.random() - 0.5)
      .map((artId, idx) => ({ uid: idx, artId, flipped: false, matched: false }));
    setCards(deck);
    setFlippedIds([]);
    setMemoryWon(false);
  }, []);

  useEffect(() => {
    resetMemoryGame();
  }, [resetMemoryGame]);

  const handleFlipCard = (uid: number) => {
    if (flippedIds.length === 2) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    playTapPop(chimesEnabled);
    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextFlipped = [...flippedIds, uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstId, secondId] = nextFlipped;
      const first = updated.find((c) => c.uid === firstId)!;
      const second = updated.find((c) => c.uid === secondId)!;

      if (first.artId === second.artId) {
        setTimeout(() => {
          setCards((prev) => {
            const next = prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
            );
            if (next.every((c) => c.matched)) {
              setMemoryWon(true);
              playCelebrationChord(chimesEnabled);
              confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
              speakTelugu("భలే! అన్నీ కలిపావు!", "Bhaley! Great job!", slowSpeech, forcePhonetic, childVoice);
              onGameComplete();
            } else {
              playCelebrationChord(chimesEnabled);
            }
            return next;
          });
          setFlippedIds([]);
        }, 350);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c))
          );
          setFlippedIds([]);
        }, 800);
      }
    }
  };

  const [shapeChoices, setShapeChoices] = useState(SHAPE_OPTIONS.slice(0, 4));
  const [shapeTarget, setShapeTarget] = useState(SHAPE_OPTIONS[0]);
  const [shapeMessage, setShapeMessage] = useState("ఆకారాన్ని కనిపెట్టండి!");

  const startShapeRound = useCallback(() => {
    const shuffled = [...SHAPE_OPTIONS].sort(() => Math.random() - 0.5).slice(0, 4);
    const pick = shuffled[Math.floor(Math.random() * shuffled.length)];
    setShapeChoices(shuffled);
    setShapeTarget(pick);
    setShapeMessage(`${pick.telugu} ఎక్కడ ఉంది?`);
    speakTelugu(`${pick.telugu} ఎక్కడ ఉంది?`, `Find ${pick.phonetic}`, slowSpeech, forcePhonetic, childVoice);
  }, [slowSpeech, forcePhonetic, childVoice]);

  useEffect(() => {
    if (activeGame === "shapes") {
      startShapeRound();
    }
  }, [activeGame, startShapeRound]);

  const handleShapeTap = (item: typeof SHAPE_OPTIONS[0]) => {
    if (item.id === shapeTarget.id) {
      playCelebrationChord(chimesEnabled);
      confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
      setShapeMessage(`భలే! ${item.telugu}!`);
      speakTelugu(`భలే! ${item.telugu}!`, `Bhaley! ${item.phonetic}`, slowSpeech, forcePhonetic, childVoice);
      onGameComplete();
      setTimeout(startShapeRound, 1500);
    } else {
      playGentleNudge(chimesEnabled);
      setShapeMessage(`అది ${item.telugu}. ${shapeTarget.telugu} వెతుకుదాం!`);
      speakTelugu(
        `అది ${item.telugu}. ${shapeTarget.telugu} ఎక్కడ ఉంది?`,
        `That is ${item.phonetic}. Find ${shapeTarget.phonetic}`,
        slowSpeech,
        forcePhonetic,
        childVoice
      );
    }
  };

  const [countedUpTo, setCountedUpTo] = useState(0);

  const handleCountTap = (numIndex: number) => {
    const num = numIndex + 1;
    if (num <= countedUpTo) return;
    if (num !== countedUpTo + 1) {
      const expected = TELUGU_NUMBERS[countedUpTo];
      speakTelugu(
        `${expected.telugu} నొక్కండి!`,
        `Tap ${expected.phonetic} next!`,
        slowSpeech,
        forcePhonetic,
        childVoice
      );
      playGentleNudge(chimesEnabled);
      return;
    }
    const item = TELUGU_NUMBERS[numIndex];
    setCountedUpTo(num);
    playCountNote(numIndex, chimesEnabled);
    speakTelugu(item.telugu, item.phonetic, slowSpeech, forcePhonetic, childVoice);
    if (num === 10) {
      setTimeout(() => {
        playCelebrationChord(chimesEnabled);
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        speakTelugu("శభాష్! పది వరకు లెక్కించావు!", "Shabash! Counted to ten!", slowSpeech, forcePhonetic, childVoice);
        onGameComplete();
      }, 450);
    }
  };

  const renderSvgShape = (shape: string, color: string) => {
    const strokeProps = { stroke: "#292524", strokeWidth: 3.5, strokeLinejoin: "round" as const };
    switch (shape) {
      case "circle":
        return <circle cx="50" cy="50" r="36" fill={color} {...strokeProps} />;
      case "square":
        return <rect x="16" y="16" width="68" height="68" rx="14" fill={color} {...strokeProps} />;
      case "triangle":
        return <polygon points="50,14 86,82 14,82" fill={color} {...strokeProps} />;
      case "star":
        return (
          <polygon
            points="50,10 61,36 90,38 68,58 75,86 50,70 25,86 32,58 10,38 39,36"
            fill={color}
            {...strokeProps}
          />
        );
      default:
        return (
          <path
            d="M50 84 C50 84 14 58 14 34 C14 21 24 12 35 12 C43 12 48 17 50 22 C52 17 57 12 65 12 C76 12 86 21 86 34 C86 58 50 84 50 84 Z"
            fill={color}
            {...strokeProps}
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "memory", label: "జతలు కలుపుదాం", hint: "Memory" },
          { id: "shapes", label: "ఆకారాలు & రంగులు", hint: "Shapes" },
          { id: "counting", label: "తెలుగు అంకెలు (1–10)", hint: "Counting" },
        ].map((g) => (
          <button
            key={g.id}
            onClick={() => setActiveGame(g.id as typeof activeGame)}
            className={`px-4 py-2.5 rounded-2xl text-sm font-extrabold border-2 transition-all flex items-center gap-2 ${
              activeGame === g.id
                ? "bg-sky-400 border-sky-600 text-stone-950 shadow-sm"
                : "bg-white border-stone-200 text-stone-700 hover:border-sky-300"
            }`}
          >
            <span className="font-telugu">{g.label}</span>
            {showPhoneticHints && <span className="text-[11px] opacity-75">({g.hint})</span>}
          </button>
        ))}
      </div>

      {/* GAME 1: MEMORY PAIRS */}
      {activeGame === "memory" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border-2 border-stone-200 rounded-2xl p-4">
            <p className="font-telugu text-sm font-bold text-stone-800">
              {memoryWon ? "భలే! అన్ని జతలు కలిపావు!" : "ఒకేలా ఉండే రెండు బొమ్మలను తెరవండి"}
            </p>
            <button
              onClick={resetMemoryGame}
              className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> మళ్ళీ ఆడుదాం
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto">
            {cards.map((card) => {
              const revealed = card.flipped || card.matched;
              return (
                <motion.button
                  type="button"
                  key={card.uid}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleFlipCard(card.uid)}
                  className={`rounded-[2rem] border-2 tactile-card flex items-center justify-center p-4 ${
                    card.matched
                      ? "bg-emerald-50 border-emerald-400"
                      : revealed
                        ? "bg-white border-amber-400 shadow-md"
                        : "bg-amber-200 border-amber-400 hover:bg-amber-300/80 shadow-sm"
                  }`}
                  style={{ minHeight: "130px" }}
                >
                  {revealed ? (
                    <CardArtwork id={card.artId} className="w-20 h-20 sm:w-24 sm:h-24" />
                  ) : (
                    <Sparkles className="w-9 h-9 text-amber-700" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 2: SHAPES & COLORS */}
      {activeGame === "shapes" && (
        <div className="space-y-5">
          <div className="bg-white border-2 border-sky-200 rounded-3xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-sky-600" />
              <p className="font-telugu text-lg sm:text-xl font-black text-stone-900">{shapeMessage}</p>
            </div>
            <button
              onClick={() =>
                speakTelugu(
                  `${shapeTarget.telugu} ఎక్కడ ఉంది?`,
                  `Find ${shapeTarget.phonetic}`,
                  slowSpeech,
                  forcePhonetic,
                  childVoice
                )
              }
              className="px-4 py-2.5 bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs rounded-2xl flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> మళ్ళీ వినండి
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-2xl mx-auto">
            {shapeChoices.map((item) => (
              <motion.button
                type="button"
                key={item.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleShapeTap(item)}
                className="bg-white rounded-[2rem] border-2 border-stone-300 hover:border-sky-400 tactile-card p-6 flex flex-col items-center justify-center gap-2 shadow-sm"
                style={{ minHeight: "175px" }}
              >
                <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28" aria-hidden="true">
                  {renderSvgShape(item.shape, item.color)}
                </svg>
                <span className="font-telugu text-base font-black text-stone-800">{item.telugu}</span>
                {showPhoneticHints && (
                  <span className="text-[11px] font-semibold text-stone-600">{item.phonetic}</span>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* GAME 3: TELUGU COUNTING 1-10 */}
      {activeGame === "counting" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border-2 border-stone-200 rounded-2xl p-4">
            <p className="font-telugu text-sm font-bold text-stone-800">
              {countedUpTo === 10
                ? "శభాష్! ఒకటి నుండి పది వరకు లెక్కించావు!"
                : `వరుసగా నొక్కండి: ${countedUpTo} / 10`}
            </p>
            <button
              onClick={() => setCountedUpTo(0)}
              className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> మళ్ళీ
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
            {TELUGU_NUMBERS.map((item, idx) => {
              const done = item.num <= countedUpTo;
              const isNext = item.num === countedUpTo + 1;
              return (
                <motion.button
                  type="button"
                  key={item.num}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleCountTap(idx)}
                  className={`rounded-[2rem] border-2 tactile-card p-4 flex flex-col items-center justify-center gap-1 ${
                    done
                      ? "bg-emerald-50 border-emerald-400"
                      : isNext
                        ? "bg-amber-100 border-amber-400 shadow-md"
                        : "bg-white border-stone-200"
                  }`}
                  style={{ minHeight: "136px" }}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-stone-900">{item.num}</span>
                    <span className="font-telugu text-xl font-black text-orange-600">{item.glyph}</span>
                  </div>
                  <span className="font-telugu text-base font-extrabold text-stone-800">{item.telugu}</span>
                  {showPhoneticHints && (
                    <span className="text-[11px] font-semibold text-stone-600">{item.phonetic}</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
