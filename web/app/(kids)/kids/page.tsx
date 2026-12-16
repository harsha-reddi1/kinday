"use client";

import { useEffect, useState, useCallback } from "react";
import confetti from "canvas-confetti";
import {
  Star,
  Lock,
  CheckCircle2,
  Circle,
  Clock,
  Moon,
  Sparkles,
  BookOpen,
  Shirt,
  Backpack,
  Loader2,
  Smartphone,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { api, KidsTodayResponse } from "@/lib/api";
import { supabase } from "@/lib/supabase";

export default function KidsZonePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [needsPairing, setNeedsPairing] = useState(false);
  const [data, setData] = useState<KidsTodayResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Pairing Code inputs
  const [pairingCode, setPairingCode] = useState("");
  const [pairingBusy, setPairingBusy] = useState(false);

  // Parent PIN modal
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const loadKidsToday = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const deviceToken = localStorage.getItem("kinday_device_token") || undefined;
      const pairedChildId = localStorage.getItem("kinday_paired_child_id");

      if (deviceToken && pairedChildId) {
        const res = await api.getKidsToday(pairedChildId, deviceToken);
        setData(res);
        setNeedsPairing(false);
        setLoading(false);
        return;
      }

      // Otherwise check shared parent session
      const { data: sessData } = await supabase.auth.getSession();
      const sharedChildId = localStorage.getItem("kinday_shared_child_id");
      if (sessData.session && sharedChildId) {
        const res = await api.getKidsToday(sharedChildId);
        setData(res);
        setNeedsPairing(false);
        setLoading(false);
        return;
      }

      setNeedsPairing(true);
    } catch (err: any) {
      if (err?.status === 401) {
        // Revoked device or expired session
        localStorage.removeItem("kinday_device_token");
        localStorage.removeItem("kinday_paired_child_id");
        localStorage.removeItem("kinday_paired_child_name");
        setNeedsPairing(true);
        setErrorMsg(err?.message || "Device pairing expired or revoked.");
      } else {
        setErrorMsg(err?.message || "Unable to load My Day.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKidsToday();
  }, [loadKidsToday]);

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FBBF24", "#F59E0B", "#10B981", "#38BDF8", "#EC4899"],
    });
  };

  const handlePairDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setPairingBusy(true);
    setErrorMsg(null);
    try {
      const deviceLabel = navigator.userAgent.includes("Android")
        ? "Android Web Tablet"
        : "Web Browser";
      const res = await api.redeemPairingCode(pairingCode, deviceLabel);
      localStorage.setItem("kinday_device_token", res.device_token);
      localStorage.setItem("kinday_paired_child_id", res.child_id);
      localStorage.setItem("kinday_paired_child_name", res.child_nickname);
      setPairingCode("");
      await loadKidsToday();
    } catch (err: any) {
      setErrorMsg(err?.message || "Invalid or expired pairing code.");
    } finally {
      setPairingBusy(false);
    }
  };

  const handleCompleteRoutine = async (routineId: string, currentStatus: string) => {
    if (!data || currentStatus !== "to_do") return;

    const deviceToken = localStorage.getItem("kinday_device_token") || undefined;
    const idempotencyKey =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${routineId}-${data.today_date}-${Date.now()}`;

    try {
      triggerCelebration();
      const res = await api.completeKidRoutine(
        data.child.id,
        {
          routine_id: routineId,
          completion_date: data.today_date,
          client_idempotency_key: idempotencyKey,
        },
        deviceToken
      );

      setData((prev) =>
        prev
          ? {
              ...prev,
              star_balance: res.star_balance,
              routines: prev.routines.map((r) =>
                r.id === routineId
                  ? {
                      ...r,
                      status: r.needs_approval ? "waiting_approval" : "done",
                    }
                  : r
              ),
            }
          : prev
      );
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not record completion.");
    }
  };

  const handleVerifyPin = async () => {
    setPinError(null);
    if (!/^\d{4}$/.test(pinInput)) {
      setPinError("Enter your 4-digit Parent PIN.");
      return;
    }
    try {
      const res = await api.verifyParentPin(pinInput);
      if (res.valid) {
        router.push("/dashboard");
      } else {
        setPinError("Incorrect PIN.");
        setPinInput("");
      }
    } catch (err: any) {
      setPinError(err?.message || "PIN check failed.");
    }
  };

  const renderIcon = (name: string) => {
    switch (name) {
      case "dress_up":
      case "prepare_clothes":
        return <Shirt className="w-8 h-8 text-indigo-500" />;
      case "schoolbag":
        return <Backpack className="w-8 h-8 text-amber-600" />;
      case "read_book":
      case "homework":
        return <BookOpen className="w-8 h-8 text-emerald-600" />;
      case "sleep":
        return <Moon className="w-8 h-8 text-purple-600" />;
      default:
        return <Sparkles className="w-8 h-8 text-amber-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50/50 flex items-center justify-center text-stone-600 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-amber-600" /> Loading My Day...
      </div>
    );
  }

  if (needsPairing || !data) {
    return (
      <div className="min-h-screen bg-amber-50/50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-amber-200 max-w-md w-full p-8 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto text-amber-700">
            <Smartphone className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-stone-900">Pair Kids Zone</h1>
          <p className="text-xs text-stone-500">
            Ask a grown-up to generate an 8-character pairing code in the Parent Hub.
          </p>
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
              {errorMsg}
            </div>
          )}
          <form onSubmit={handlePairDevice} className="space-y-4">
            <input
              type="text"
              maxLength={8}
              required
              value={pairingCode}
              onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
              placeholder="8-CHAR CODE"
              className="w-full text-center text-2xl font-mono font-bold tracking-widest py-3 border-2 border-amber-200 rounded-2xl focus:border-orange-500 focus:outline-none uppercase"
            />
            <button
              type="submit"
              disabled={pairingBusy || pairingCode.length < 8}
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-2xl font-bold text-sm"
            >
              {pairingBusy ? "Pairing..." : "Connect My Day"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const nextReward = data.rewards[0];

  return (
    <div className="min-h-screen bg-amber-50/50 p-4 sm:p-8 flex flex-col justify-between">
      {/* Header */}
      <header className="flex items-center justify-between pb-6 border-b border-amber-200/60">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-amber-200 flex items-center justify-center text-3xl shadow-sm">
            {data.child.avatar_preset}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              {data.child.nickname}&apos;s Day
            </h1>
            <p className="text-xs sm:text-sm font-medium text-stone-500">{data.today_date}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-amber-100/90 border border-amber-300/80 px-4 py-2 rounded-2xl shadow-sm">
            <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
            <span className="text-xl sm:text-2xl font-black text-amber-900">{data.star_balance}</span>
          </div>

          {data.mode === "parent_shared" && (
            <button
              onClick={() => setShowPinModal(true)}
              className="p-3 bg-white hover:bg-stone-100 rounded-2xl border border-stone-200 text-stone-600 shadow-sm transition-all"
              title="Exit to Parent Hub"
            >
              <Lock className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {errorMsg && (
        <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Fluid Grid */}
      <main className="my-8 flex-1">
        {data.routines.length === 0 ? (
          <div className="text-center py-16 text-stone-500 text-sm">
            No routines scheduled for today!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {data.routines.map((routine) => {
              const isDone = routine.status === "done";
              const isWaiting = routine.status === "waiting_approval";
              return (
                <div
                  key={routine.id}
                  onClick={() => handleCompleteRoutine(routine.id, routine.status)}
                  className={`select-none rounded-3xl p-6 transition-all duration-200 flex flex-col justify-between border-2 shadow-sm ${
                    isDone
                      ? "bg-emerald-50/90 border-emerald-400 opacity-90"
                      : isWaiting
                        ? "bg-amber-100/70 border-amber-400"
                        : "bg-white border-amber-200 hover:border-amber-400 hover:shadow-md cursor-pointer"
                  }`}
                  style={{ minHeight: "150px" }}
                >
                  <div className="flex items-start justify-between">
                    <div className="p-3 rounded-2xl bg-stone-50 border border-stone-100">
                      {renderIcon(routine.icon_preset)}
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 text-xs font-bold text-amber-800">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      +{routine.star_value}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div>
                      <h3
                        className={`text-xl font-bold tracking-tight ${
                          isDone ? "line-through text-stone-400" : "text-stone-900"
                        }`}
                      >
                        {routine.title}
                      </h3>
                      <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                        {isWaiting ? "Waiting for grown-up" : routine.time_of_day}
                      </span>
                    </div>

                    <div>
                      {isDone ? (
                        <CheckCircle2 className="w-10 h-10 text-emerald-500 fill-emerald-100" />
                      ) : isWaiting ? (
                        <Clock className="w-10 h-10 text-amber-600" />
                      ) : (
                        <Circle className="w-10 h-10 text-stone-300" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Rewards Footer */}
      <footer className="bg-white/80 border border-amber-200/60 rounded-3xl p-4 sm:p-5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-amber-500" />
          <span className="text-sm sm:text-base font-bold text-stone-800">
            {nextReward ? `Goal: ${nextReward.title}` : "Keep earning stars!"}
          </span>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-stone-500">
          {nextReward ? `${data.star_balance} / ${nextReward.star_cost} Stars` : `${data.star_balance} Stars`}
        </div>
      </footer>

      {/* Parent PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-600">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-stone-900">Parent Access</h3>
            <p className="text-xs text-stone-500">Enter your 4-digit Parent PIN to exit the Kids Zone.</p>

            <input
              type="password"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              className="w-36 text-center text-3xl font-mono tracking-widest py-3 border-2 border-stone-200 rounded-2xl mx-auto focus:border-orange-500 focus:outline-none"
              autoFocus
            />

            {pinError && <p className="text-xs text-rose-500 font-semibold">{pinError}</p>}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  setShowPinModal(false);
                  setPinError(null);
                  setPinInput("");
                }}
                className="flex-1 py-3 bg-stone-100 rounded-2xl text-stone-600 font-semibold text-sm hover:bg-stone-200"
              >
                Cancel
              </button>
              <button
                onClick={handleVerifyPin}
                className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-semibold text-sm shadow-sm"
              >
                Unlock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
