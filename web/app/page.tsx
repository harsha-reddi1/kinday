"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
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

export default function KinDayTeluguKidsHome() {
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
  const [mascotBounceKey, setMascotBounceKey] = useState(0);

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
    setMascotBounceKey((k) => k + 1);
    setStats((prev) => {
      const next = { ...prev, [key]: prev[key] + 1 };
      savePlayStats(next);
      return next;
    });
  };

  const isTimeUp =
    settings.dailyLimitMinutes > 0 && stats.secondsPlayed >= settings.dailyLimitMinutes * 60;
  const forcePhonetic = settings.voicePreference === "phonetic";

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50/40 to-sky-50/50 text-stone-900 flex flex-col relative overflow-x-hidden">
      {/* Soft Animated Floating Background Friends */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <motion.span
          animate={{ y: [0, -18, 0], x: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
          className="absolute top-24 left-6 text-4xl opacity-25"
        >
          ☁️
        </motion.span>
        <motion.span
          animate={{ y: [0, 16, 0], rotate: [0, 15, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          className="absolute top-36 right-8 text-3xl opacity-25"
        >
          ⭐
        </motion.span>
        <motion.span
          animate={{ y: [0, -14, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
          className="absolute bottom-16 left-10 text-3xl opacity-20"
        >
          🦋
        </motion.span>
      </div>

      {/* Telugu Kids Top Bar with Bouncing Mascot */}
      <header className="bg-white/90 backdrop-blur border-b border-amber-200/70 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <motion.div
            key={mascotBounceKey}
            animate={{ y: [0, -10, 0], rotate: [0, -10, 10, 0], scale: [1, 1.18, 1] }}
            transition={{ duration: 0.55 }}
            className="w-11 h-11 rounded-2xl bg-amber-300 flex items-center justify-center text-2xl shadow-sm"
          >
            🐥
          </motion.div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-stone-900">
              kin<span className="text-orange-600">Day</span> తెలుగు Kids
            </h1>
            <p className="text-[11px] font-semibold text-stone-500">
              {settings.ageMode === "toddler_1_2"
                ? "1–2 ఏళ్ల తెలుగు మాటల శిక్షణ"
                : settings.ageMode === "kids_3_6"
                  ? "తెలుగు ఆటలు & అంకెలు"
                  : "1–2 ఏళ్ల తెలుగు మాటలు • పిల్లల ఆటలు"}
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
                <span>తెలుగు మాటలు (1–2)</span>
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
                <span>ఆటలు (3–6)</span>
              </button>
            </div>
          )}

          <button
            onClick={() => setSupervisionOpen(true)}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 rounded-2xl border border-stone-200 text-stone-600 text-xs font-bold flex items-center gap-1.5"
            title="Parent Supervision (PIN locked)"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">పెద్దలు</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8">
        {isTimeUp ? (
          <div className="bg-white border-2 border-amber-200 rounded-3xl max-w-md mx-auto my-12 p-8 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto text-indigo-600">
              <Moon className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-stone-900">విశ్రాంతి సమయం!</h2>
            <p className="text-sm text-stone-600">
              ఈరోజు {settings.dailyLimitMinutes} నిమిషాలు ఆడావు. ఇప్పుడు కాసేపు ఆఫ్‌లైన్‌లో ఆడుకుందాం!
            </p>
            <button
              onClick={() => setSupervisionOpen(true)}
              className="px-5 py-2.5 bg-stone-900 text-white rounded-2xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> పెద్దల అన్‌లాక్
            </button>
          </div>
        ) : activeSection === "audio" ? (
          <AudioTrainingView
            slowSpeech={settings.slowSpeech}
            childVoice={settings.childVoice}
            repeatTraining={settings.repeatTraining}
            chimesEnabled={settings.chimesEnabled}
            showPhoneticHints={settings.showPhoneticHints}
            forcePhonetic={forcePhonetic}
            onAudioTap={() => bumpStat("audioTaps")}
            onQuizMatch={() => bumpStat("quizMatches")}
          />
        ) : (
          <KidsGamesView
            slowSpeech={settings.slowSpeech}
            childVoice={settings.childVoice}
            chimesEnabled={settings.chimesEnabled}
            showPhoneticHints={settings.showPhoneticHints}
            forcePhonetic={forcePhonetic}
            onGameComplete={() => bumpStat("gamesFinished")}
          />
        )}
      </main>

      <footer className="relative z-10 py-4 px-6 text-center text-[11px] text-stone-400 flex items-center justify-center gap-2">
        <Shield className="w-3.5 h-3.5" />
        <span>kinDay తెలుగు • Child-friendly voice &amp; animations • Zero tracking</span>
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
