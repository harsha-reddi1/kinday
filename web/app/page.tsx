"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Lock, Volume2, Gamepad2, Moon, Shield } from "lucide-react";
import AudioTrainingView from "@/components/AudioTrainingView";
import KidsGamesView from "@/components/KidsGamesView";
import SupervisionDrawer from "@/components/SupervisionDrawer";
import { KinDayMascot } from "@/components/Illustrations";
import { stopSpeech } from "@/lib/audio";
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

  const isTimeUp =
    settings.dailyLimitMinutes > 0 && stats.secondsPlayed >= settings.dailyLimitMinutes * 60;

  useEffect(() => {
    if (isTimeUp) stopSpeech();
  }, [isTimeUp]);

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

  const forcePhonetic = settings.voicePreference === "phonetic";

  return (
    <div className="min-h-screen bg-[#FFFBF2] text-stone-900 flex flex-col">
      {/* Clean Studio Header */}
      <header className="bg-white/95 backdrop-blur border-b-2 border-amber-200/80 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <motion.div
            key={mascotBounceKey}
            animate={{ y: [0, -6, 0], rotate: [0, -6, 6, 0] }}
            transition={{ duration: 0.45 }}
            className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center shadow-sm"
          >
            <KinDayMascot className="w-9 h-9" />
          </motion.div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-stone-900">
              kin<span className="text-orange-600">Day</span>{" "}
              <span className="font-telugu">తెలుగు</span>
            </h1>
            <p className="font-telugu text-[11px] font-bold text-stone-600">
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
                onClick={() => {
                  stopSpeech();
                  setActiveSection("audio");
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                  activeSection === "audio"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-700 hover:text-stone-900"
                }`}
              >
                <Volume2 className="w-4 h-4 text-orange-600" />
                <span className="font-telugu">మాటలు (1–2)</span>
              </button>
              <button
                onClick={() => {
                  stopSpeech();
                  setActiveSection("games");
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                  activeSection === "games"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-700 hover:text-stone-900"
                }`}
              >
                <Gamepad2 className="w-4 h-4 text-sky-600" />
                <span className="font-telugu">ఆటలు (3–6)</span>
              </button>
            </div>
          )}

          <button
            onClick={() => setSupervisionOpen(true)}
            aria-label="Grown-Up Supervision Settings"
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 rounded-2xl border border-stone-300 text-stone-700 text-xs font-bold flex items-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="font-telugu hidden sm:inline">పెద్దలు</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8">
        {isTimeUp ? (
          <div className="bg-white border-2 border-amber-300 rounded-3xl max-w-md mx-auto my-12 p-8 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto text-indigo-700">
              <Moon className="w-8 h-8" />
            </div>
            <h2 className="font-telugu text-2xl font-black text-stone-900">విశ్రాంతి సమయం!</h2>
            <p className="font-telugu text-sm text-stone-600">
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

      <footer className="py-4 px-6 text-center text-[11px] text-stone-500 flex items-center justify-center gap-2">
        <Shield className="w-3.5 h-3.5" />
        <span>kinDay తెలుగు • Offline Audio &amp; Calm Play • Zero Ads or Tracking</span>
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
