"use client";

import { useState, useEffect } from "react";
import { Lock, X, ShieldCheck, Clock, Volume2, RotateCcw } from "lucide-react";
import { PlayStats, SupervisionSettings } from "@/lib/content";
import { findTeluguVoice, subscribeVoicesChanged } from "@/lib/audio";

interface SupervisionDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: SupervisionSettings;
  onUpdateSettings: (next: SupervisionSettings) => void;
  stats: PlayStats;
  onResetTimer: () => void;
}

export default function SupervisionDrawer({
  open,
  onClose,
  settings,
  onUpdateSettings,
  stats,
  onResetTimer,
}: SupervisionDrawerProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [pinSavedMsg, setPinSavedMsg] = useState(false);
  const [hasNativeTeluguVoice, setHasNativeTeluguVoice] = useState(false);

  useEffect(() => {
    if (!open) return;
    const syncVoice = () => setHasNativeTeluguVoice(Boolean(findTeluguVoice()));
    syncVoice();
    return subscribeVoicesChanged(syncVoice);
  }, [open]);

  if (!open) return null;

  const handleClose = () => {
    setUnlocked(false);
    setPinInput("");
    setPinError(false);
    setPinSavedMsg(false);
    onClose();
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.pin) {
      setUnlocked(true);
      setPinError(false);
      setPinInput("");
    } else {
      setPinError(true);
      setPinInput("");
    }
  };

  if (!unlocked) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-stone-200">
          <div className="flex justify-end">
            <button onClick={handleClose} className="p-1.5 text-stone-400 hover:text-stone-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto text-amber-700">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-stone-900">పెద్దల పర్యవేక్షణ • Grown-Up Gate</h2>
          <p className="text-xs text-stone-500">
            Enter 4-digit PIN (default: 1234) to adjust age mode, screen time, and Telugu audio settings.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              autoFocus
              className="w-40 text-center text-3xl font-mono tracking-widest py-3 border-2 border-stone-200 rounded-2xl mx-auto focus:border-orange-500 focus:outline-none"
            />
            {pinError && <p className="text-xs text-rose-600 font-semibold">Incorrect PIN (default is 1234)</p>}
            <button
              type="submit"
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl font-bold text-sm"
            >
              Unlock Supervision
            </button>
          </form>
        </div>
      </div>
    );
  }

  const minutesUsed = Math.floor(stats.secondsPlayed / 60);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end">
      <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-orange-600" />
            <h2 className="text-lg font-black text-stone-900">Parent Supervision (తెలుగు)</h2>
          </div>
          <button onClick={handleClose} className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Today's Play Summary */}
        <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Today&apos;s Play Summary</p>
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="bg-white rounded-xl p-2.5 border border-amber-100">
              <p className="text-xl font-black text-stone-900">{stats.audioTaps}</p>
              <p className="text-[11px] text-stone-500">Telugu Words</p>
            </div>
            <div className="bg-white rounded-xl p-2.5 border border-amber-100">
              <p className="text-xl font-black text-stone-900">{stats.quizMatches + stats.gamesFinished}</p>
              <p className="text-[11px] text-stone-500">Games Won</p>
            </div>
            <div className="bg-white rounded-xl p-2.5 border border-amber-100">
              <p className="text-xl font-black text-stone-900">{minutesUsed}m</p>
              <p className="text-[11px] text-stone-500">Play Time</p>
            </div>
          </div>
        </section>

        {/* Age Mode */}
        <section className="space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Child Age Mode</label>
          <div className="space-y-2">
            {[
              { id: "toddler_1_2", title: "1–2 Years (Telugu Audio Training Only)", desc: "Tap & Hear + Listen & Find Telugu cards" },
              { id: "kids_3_6", title: "3–6 Years (Telugu Games Only)", desc: "Memory Pairs, Shapes, Telugu Counting 1–10" },
              { id: "all", title: "All Activities (1–6 yrs)", desc: "Show both Telugu Audio Training and Games" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => onUpdateSettings({ ...settings, ageMode: opt.id as SupervisionSettings["ageMode"] })}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all ${
                  settings.ageMode === opt.id
                    ? "border-orange-500 bg-orange-50/50"
                    : "border-stone-200 hover:border-stone-300"
                }`}
              >
                <p className="text-sm font-bold text-stone-900">{opt.title}</p>
                <p className="text-xs text-stone-500">{opt.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Screen Time Limit */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Daily Screen-Time Limit
            </label>
            <button
              onClick={onResetTimer}
              className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset Timer
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[10, 15, 20, 0].map((mins) => (
              <button
                key={mins}
                onClick={() => onUpdateSettings({ ...settings, dailyLimitMinutes: mins })}
                className={`py-2.5 rounded-xl text-xs font-bold border-2 ${
                  settings.dailyLimitMinutes === mins
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-700 border-stone-200"
                }`}
              >
                {mins === 0 ? "Unlimited" : `${mins} min`}
              </button>
            ))}
          </div>
        </section>

        {/* Telugu Voice & Hints */}
        <section className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" /> Telugu Voice &amp; Display
          </label>
          <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
            Device voice status:{" "}
            <strong className="text-stone-900">
              {hasNativeTeluguVoice
                ? "Native Telugu (te-IN) voice detected ✓"
                : "Using Phonetic Telugu voice (install Telugu TTS on device for native accent)"}
            </strong>
          </div>
          <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 cursor-pointer">
            <span className="text-sm font-semibold text-stone-800">Child-like cheerful voice (పిల్లల స్వరం)</span>
            <input
              type="checkbox"
              checked={settings.childVoice}
              onChange={(e) => onUpdateSettings({ ...settings, childVoice: e.target.checked })}
              className="accent-orange-600 w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 cursor-pointer">
            <span className="text-sm font-semibold text-stone-800">2-step word training (Word → Sound)</span>
            <input
              type="checkbox"
              checked={settings.repeatTraining}
              onChange={(e) => onUpdateSettings({ ...settings, repeatTraining: e.target.checked })}
              className="accent-orange-600 w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 cursor-pointer">
            <span className="text-sm font-semibold text-stone-800">Slow, clear toddler speed (1–2 yrs)</span>
            <input
              type="checkbox"
              checked={settings.slowSpeech}
              onChange={(e) => onUpdateSettings({ ...settings, slowSpeech: e.target.checked })}
              className="accent-orange-600 w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 cursor-pointer">
            <span className="text-sm font-semibold text-stone-800">Show phonetic &amp; English hints (Aavu • Cow)</span>
            <input
              type="checkbox"
              checked={settings.showPhoneticHints}
              onChange={(e) => onUpdateSettings({ ...settings, showPhoneticHints: e.target.checked })}
              className="accent-orange-600 w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 cursor-pointer">
            <span className="text-sm font-semibold text-stone-800">Gentle musical chimes</span>
            <input
              type="checkbox"
              checked={settings.chimesEnabled}
              onChange={(e) => onUpdateSettings({ ...settings, chimesEnabled: e.target.checked })}
              className="accent-orange-600 w-4 h-4"
            />
          </label>
        </section>

        {/* Update PIN */}
        <section className="pt-2 border-t border-stone-100 space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Change 4-Digit PIN</label>
          <div className="flex gap-2">
            <input
              type="password"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
              placeholder="New 4-digit PIN"
              className="flex-1 px-3 py-2 border border-stone-200 rounded-xl text-sm font-mono"
            />
            <button
              onClick={() => {
                if (/^\d{4}$/.test(newPin)) {
                  onUpdateSettings({ ...settings, pin: newPin });
                  setNewPin("");
                  setPinSavedMsg(true);
                }
              }}
              className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold"
            >
              Save
            </button>
          </div>
          {pinSavedMsg && <p className="text-xs text-emerald-600 font-semibold">PIN updated.</p>}
        </section>
      </div>
    </div>
  );
}
