"use client";

import { useState, useEffect, useCallback } from "react";
import confetti from "canvas-confetti";
import { RotateCcw, Volume2, Sparkles } from "lucide-react";
import { playCelebrationChord, playCountNote, playGentleNudge, playTapPop, speakPhrase } from "@/lib/audio";

interface KidsGamesViewProps {
  slowSpeech: boolean;
  chimesEnabled: boolean;
  onGameComplete: () => void;
}

const MEMORY_EMOJIS = ["🦁", "🐼", "🦊", "🐸", "🍓", "🦋"];

interface MemoryCard {
  uid: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

const SHAPE_OPTIONS = [
  { id: "red-circle", label: "Red Circle", color: "#EF4444", shape: "circle" },
  { id: "blue-star", label: "Blue Star", color: "#3B82F6", shape: "star" },
  { id: "green-square", label: "Green Square", color: "#10B981", shape: "square" },
  { id: "yellow-triangle", label: "Yellow Triangle", color: "#F59E0B", shape: "triangle" },
  { id: "purple-heart", label: "Purple Heart", color: "#A855F7", shape: "heart" },
  { id: "orange-circle", label: "Orange Circle", color: "#F97316", shape: "circle" },
];

export default function KidsGamesView({
  slowSpeech,
  chimesEnabled,
  onGameComplete,
}: KidsGamesViewProps) {
  const [activeGame, setActiveGame] = useState<"memory" | "shapes" | "counting">("memory");

  // --- Game 1: Memory Pairs ---
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [memoryWon, setMemoryWon] = useState(false);

  const resetMemoryGame = useCallback(() => {
    const deck = [...MEMORY_EMOJIS, ...MEMORY_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({ uid: idx, emoji, flipped: false, matched: false }));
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

      if (first.emoji === second.emoji) {
        setTimeout(() => {
          setCards((prev) => {
            const next = prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
            );
            if (next.every((c) => c.matched)) {
              setMemoryWon(true);
              playCelebrationChord(chimesEnabled);
              confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
              speakPhrase("Great job! You found every pair!", slowSpeech);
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

  // --- Game 2: Shape & Color Match ---
  const [shapeChoices, setShapeChoices] = useState(SHAPE_OPTIONS.slice(0, 4));
  const [shapeTarget, setShapeTarget] = useState(SHAPE_OPTIONS[0]);
  const [shapeMessage, setShapeMessage] = useState("Find the shape!");

  const startShapeRound = useCallback(() => {
    const shuffled = [...SHAPE_OPTIONS].sort(() => Math.random() - 0.5).slice(0, 4);
    const pick = shuffled[Math.floor(Math.random() * shuffled.length)];
    setShapeChoices(shuffled);
    setShapeTarget(pick);
    setShapeMessage(`Find the ${pick.label}!`);
    speakPhrase(`Find the ${pick.label}`, slowSpeech);
  }, [slowSpeech]);

  useEffect(() => {
    if (activeGame === "shapes") {
      startShapeRound();
    }
  }, [activeGame, startShapeRound]);

  const handleShapeTap = (item: typeof SHAPE_OPTIONS[0]) => {
    if (item.id === shapeTarget.id) {
      playCelebrationChord(chimesEnabled);
      confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
      setShapeMessage(`Awesome! ${item.label}!`);
      speakPhrase(`Awesome! ${item.label}!`, slowSpeech);
      onGameComplete();
      setTimeout(startShapeRound, 1400);
    } else {
      playGentleNudge(chimesEnabled);
      setShapeMessage(`That's ${item.label}. Try ${shapeTarget.label}!`);
      speakPhrase(`That is ${item.label}. Find the ${shapeTarget.label}`, slowSpeech);
    }
  };

  // --- Game 3: Calm Counting 1 to 10 ---
  const [countedUpTo, setCountedUpTo] = useState(0);
  const NUMBER_WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

  const handleCountTap = (numIndex: number) => {
    const num = numIndex + 1;
    if (num <= countedUpTo) return;
    if (num !== countedUpTo + 1) {
      speakPhrase(`Tap number ${countedUpTo + 1} next!`, slowSpeech);
      playGentleNudge(chimesEnabled);
      return;
    }
    setCountedUpTo(num);
    playCountNote(numIndex, chimesEnabled);
    speakPhrase(NUMBER_WORDS[numIndex], slowSpeech);
    if (num === 10) {
      setTimeout(() => {
        playCelebrationChord(chimesEnabled);
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        speakPhrase("Hooray! You counted to ten!", slowSpeech);
        onGameComplete();
      }, 450);
    }
  };

  const renderSvgShape = (shape: string, color: string) => {
    switch (shape) {
      case "circle":
        return <circle cx="50" cy="50" r="38" fill={color} />;
      case "square":
        return <rect x="14" y="14" width="72" height="72" rx="14" fill={color} />;
      case "triangle":
        return <polygon points="50,12 88,84 12,84" fill={color} />;
      case "star":
        return (
          <polygon
            points="50,8 61,36 92,38 68,58 76,88 50,71 24,88 32,58 8,38 39,36"
            fill={color}
          />
        );
      default:
        return (
          <path
            d="M50 84 C50 84 14 58 14 34 C14 21 24 12 35 12 C43 12 48 17 50 22 C52 17 57 12 65 12 C76 12 86 21 86 34 C86 58 50 84 50 84 Z"
            fill={color}
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Game Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "memory", label: "Memory Pairs", emoji: "🃏" },
          { id: "shapes", label: "Shapes & Colors", emoji: "🔷" },
          { id: "counting", label: "Count 1–10", emoji: "⭐" },
        ].map((g) => (
          <button
            key={g.id}
            onClick={() => setActiveGame(g.id as typeof activeGame)}
            className={`px-4 py-2.5 rounded-2xl text-sm font-extrabold border-2 transition-all flex items-center gap-2 ${
              activeGame === g.id
                ? "bg-sky-400 border-sky-500 text-stone-950 shadow-sm"
                : "bg-white border-stone-200 text-stone-700 hover:border-sky-300"
            }`}
          >
            <span>{g.emoji}</span>
            <span>{g.label}</span>
          </button>
        ))}
      </div>

      {/* GAME 1: MEMORY PAIRS */}
      {activeGame === "memory" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-stone-200 rounded-2xl p-4">
            <p className="text-sm font-bold text-stone-800">
              {memoryWon ? "🎉 All pairs matched!" : "Tap two cards to find matching animal & fruit pairs"}
            </p>
            <button
              onClick={resetMemoryGame}
              className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Play Again
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto">
            {cards.map((card) => {
              const revealed = card.flipped || card.matched;
              return (
                <button
                  key={card.uid}
                  onClick={() => handleFlipCard(card.uid)}
                  className={`rounded-3xl border-4 flex items-center justify-center transition-all duration-200 active:scale-95 select-none ${
                    card.matched
                      ? "bg-emerald-50 border-emerald-400 scale-[0.98]"
                      : revealed
                        ? "bg-white border-amber-400 shadow-md"
                        : "bg-amber-200/80 border-amber-300 hover:bg-amber-200 shadow-sm"
                  }`}
                  style={{ minHeight: "120px" }}
                >
                  <span className="text-5xl sm:text-6xl">
                    {revealed ? card.emoji : "✨"}
                  </span>
                </button>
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
              <Sparkles className="w-6 h-6 text-sky-500" />
              <p className="text-lg sm:text-xl font-black text-stone-900">{shapeMessage}</p>
            </div>
            <button
              onClick={() => speakPhrase(`Find the ${shapeTarget.label}`, slowSpeech)}
              className="px-4 py-2.5 bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs rounded-2xl flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> Say Again
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-2xl mx-auto">
            {shapeChoices.map((item) => (
              <button
                key={item.id}
                onClick={() => handleShapeTap(item)}
                className="bg-white rounded-3xl border-4 border-stone-200 hover:border-sky-400 p-6 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
                style={{ minHeight: "170px" }}
              >
                <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
                  {renderSvgShape(item.shape, item.color)}
                </svg>
                <span className="text-sm font-bold text-stone-700">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GAME 3: CALM COUNTING */}
      {activeGame === "counting" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-stone-200 rounded-2xl p-4">
            <p className="text-sm font-bold text-stone-800">
              {countedUpTo === 10
                ? "🌟 You counted from 1 to 10!"
                : `Tap the next star in order! (${countedUpTo} / 10)`}
            </p>
            <button
              onClick={() => setCountedUpTo(0)}
              className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Start Over
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 10 }, (_, idx) => {
              const num = idx + 1;
              const done = num <= countedUpTo;
              const isNext = num === countedUpTo + 1;
              return (
                <button
                  key={num}
                  onClick={() => handleCountTap(idx)}
                  className={`rounded-3xl border-4 p-5 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                    done
                      ? "bg-emerald-50 border-emerald-400"
                      : isNext
                        ? "bg-amber-100 border-amber-400 shadow-md animate-pulse"
                        : "bg-white border-stone-200"
                  }`}
                  style={{ minHeight: "120px" }}
                >
                  <span className="text-3xl">{done ? "🌟" : "⭐"}</span>
                  <span className="text-3xl font-black text-stone-900">{num}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
