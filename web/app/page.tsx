"use client";

import { useEffect, useState } from "react";
import { Lock, Volume2, Gamepad2, Moon, Shield } from "lucide-react";
import AudioTrainingView from "@/components/AudioTrainingView";
import KidsGamesView from "@/components/KidsGamesView";
import SupervisionDrawer from "@/components/SupervisionDrawer";
import {
  DEFAULT_SETTINGS,
  loadPlayStats,
  loadSupervisionSettings,
  PlayStats,
  savePlayStats,
  saveSupervisionSettings,
  SupervisionSettings,
  todayIso,
} from "@/lib/content";

export default function KinDayKidsHome() {
  const [settings, setSettings] = useState<SupervisionSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<PlayStats>({
    date: todayIso(),
    audioTaps: 0,
    quizMatches: 0,
    gamesFinished: 0,
    secondsPlayed: 0,
  });
  const [activeSection, setActiveSection] = useState<"audio" | "games">("audio");
  const [supervisionOpen, setSupervisionOpen] = useState(false);

  // Hydrate persisted supervision settings & stats
  useEffect(() => {
    const loadedSettings = loadSupervisionSettings();
    setSettings(loadedSettings);
    setStats(loadPlayStats());
    if (loadedSettings.ageMode === "kids_3_6") {
      setActiveSection("games");
    } else {
      setActiveSection("audio");
    }
  }, []);

  // Screen-time tracker (ticks every 5 seconds while open)
  useEffect(() => {
    const id = setInterval(() => {
      setStats((prev) => {
        const next = { ...prev, secondsPlayed: prev.secondsPlayed + 5 };
        savePlayStats(next);
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const handleUpdateSettings = (next: SupervisionSettings) => {
    setSettings(next);
    saveSupervisionSettings(next);
    if (next.ageMode === "toddler_1_2") setActiveSection("audio");
    if (next.ageMode === "kids_3_6") setActiveSection("games");
  };

  const bumpStat = (key: "audioTaps" | "quizMatches" | "gamesFinished") => {
    setStats((prev) => {
      const next = { ...prev, [key]: prev[key] + 1 };
      savePlayStats(next);
      return next;
    });
  };

  const isTimeUp =
    settings.dailyLimitMinutes > 0 && stats.secondsPlayed >= settings.dailyLimitMinutes * 60;

  return (
    <div className="min-h-screen bg-amber-50/50 text-stone-900 flex flex-col">
      {/* Kids-First Top Bar */}
      <header className="bg-white/90 backdrop-blur border-b border-amber-200/70 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-300 flex items-center justify-center text-xl shadow-sm">
            🐥
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-stone-900">
              kin<span className="text-orange-600">Day</span> Kids
            </h1>
            <p className="text-[11px] font-semibold text-stone-500">
              {settings.ageMode === "toddler_1_2"
                ? "1–2 Yrs Audio Training"
                : settings.ageMode === "kids_3_6"
                  ? "Calm Kids Games"
                  : "Audio Training & Calm Play"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {settings.ageMode === "all" && (
            <div className="flex bg-amber-100/80 p-1 rounded-2xl border border-amber-200">
              <button
                onClick={() => setActiveSection("audio")}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                  activeSection === "audio"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Volume2 className="w-4 h-4 text-orange-600" />
                <span>Audio (1–2 yrs)</span>
              </button>
              <button
                onClick={() => setActiveSection("games")}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                  activeSection === "games"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Gamepad2 className="w-4 h-4 text-sky-600" />
                <span>Games (3–6 yrs)</span>
              </button>
            </div>
          )}

          {/* Discreet Grown-Up Supervision Gate */}
          <button
            onClick={() => setSupervisionOpen(true)}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 rounded-2xl border border-stone-200 text-stone-600 text-xs font-bold flex items-center gap-1.5"
            title="Parent Supervision (PIN locked)"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Grown-Up</span>
          </button>
        </div>
      </header>

      {/* Main Play Space or Screen-Time Rest Screen */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8">
        {isTimeUp ? (
          <div className="bg-white border-2 border-amber-200 rounded-3xl max-w-md mx-auto my-12 p-8 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto text-indigo-600">
              <Moon className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-stone-900">Time for a Break!</h2>
            <p className="text-sm text-stone-600">
              You played for {settings.dailyLimitMinutes} minutes today. Time to stretch and play offline!
            </p>
            <button
              onClick={() => setSupervisionOpen(true)}
              className="px-5 py-2.5 bg-stone-900 text-white rounded-2xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Grown-Up Unlock
            </button>
          </div>
        ) : activeSection === "audio" ? (
          <AudioTrainingView
            slowSpeech={settings.slowSpeech}
            chimesEnabled={settings.chimesEnabled}
            onAudioTap={() => bumpStat("audioTaps")}
            onQuizMatch={() => bumpStat("quizMatches")}
          />
        ) : (
          <KidsGamesView
            slowSpeech={settings.slowSpeech}
            chimesEnabled={settings.chimesEnabled}
            onGameComplete={() => bumpStat("gamesFinished")}
          />
        )}
      </main>

      <footer className="py-4 px-6 text-center text-[11px] text-stone-400 flex items-center justify-center gap-2">
        <Shield className="w-3.5 h-3.5" />
        <span>Ad-free • Offline voice &amp; chimes • Zero tracking</span>
      </footer>

      <SupervisionDrawer
        open={supervisionOpen}
        onClose={() => setSupervisionOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        stats={stats}
        onResetTimer={() => {
          const reset = { ...stats, secondsPlayed: 0 };
          setStats(reset);
          savePlayStats(reset);
        }}
      />
    </div>
  );
}
