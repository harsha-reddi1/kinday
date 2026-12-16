"use client";

import { useEffect, useState, useCallback, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Calendar as CalendarIcon,
  CheckCircle,
  Sparkles,
  UploadCloud,
  AlertCircle,
  Plus,
  Check,
  X,
  Trash2,
  LogOut,
  KeyRound,
  Smartphone,
  BookHeart,
  Star,
  Gift,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  api,
  FamilyWorkspace,
  ExtractedEvent,
  ChildProfile,
} from "@/lib/api";

const AVATAR_PRESETS = ["🦁", "🚀", "🦊", "🐼", "🦄", "🦖", "🐝", "🐙"];
const JOURNAL_LABELS = [
  { value: "first_steps", label: "First Steps" },
  { value: "first_words", label: "First Words" },
  { value: "new_skill", label: "New Skill" },
  { value: "lost_tooth", label: "Lost Tooth" },
  { value: "first_day_of_school", label: "First Day of School" },
  { value: "other", label: "Other Memory" },
];

interface EditableDraftEvent extends ExtractedEvent {
  _localId: string;
  assignedChildId: string; // "" = whole family
  confirmed: boolean;
  rejected: boolean;
}

export default function ParentDashboard() {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [needsFamilySetup, setNeedsFamilySetup] = useState(false);
  const [workspace, setWorkspace] = useState<FamilyWorkspace | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Auth form state
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  // Family onboarding state
  const [familyName, setFamilyName] = useState("");
  const [familyTimezone, setFamilyTimezone] = useState("UTC");
  const [parentPinSetup, setParentPinSetup] = useState("");

  // Navigation & Child Selection
  const [activeTab, setActiveTab] = useState<"circulars" | "calendar" | "routines" | "journal">("circulars");
  const [selectedChildId, setSelectedChildId] = useState<string>("");

  // Circular AI Extraction state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [scanId, setScanId] = useState<string | null>(null);
  const [scanSummary, setScanSummary] = useState<string | null>(null);
  const [draftEvents, setDraftEvents] = useState<EditableDraftEvent[]>([]);

  // Forms: Add Child
  const [showAddChild, setShowAddChild] = useState(false);
  const [childNickname, setChildNickname] = useState("");
  const [childAvatar, setChildAvatar] = useState("🦁");
  const [childBirthMonth, setChildBirthMonth] = useState(1);
  const [childBirthYear, setChildBirthYear] = useState(2021);

  // Forms: Add Routine
  const [routineTitle, setRoutineTitle] = useState("");
  const [routineTimeOfDay, setRoutineTimeOfDay] = useState<"morning" | "afternoon" | "evening">("morning");
  const [routineStars, setRoutineStars] = useState(1);
  const [routineNeedsApproval, setRoutineNeedsApproval] = useState(true);

  // Forms: Add Reward
  const [rewardTitle, setRewardTitle] = useState("");
  const [rewardCost, setRewardCost] = useState(10);

  // Forms: Pairing & PIN
  const [generatedPairingCode, setGeneratedPairingCode] = useState<string | null>(null);
  const [pairedDevices, setPairedDevices] = useState<Array<{ id: string; device_name: string; last_sync_at: string }>>([]);
  const [newPin, setNewPin] = useState("");

  // Forms: Manual Calendar Event
  const [calFilterChildId, setCalFilterChildId] = useState<string>("all");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newEventKind, setNewEventKind] = useState<"school" | "homework" | "fee" | "activity" | "other">("school");

  // Forms: Journal & Activity filter
  const [journalNote, setJournalNote] = useState("");
  const [journalLabel, setJournalLabel] = useState("other");
  const [journalDate, setJournalDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [activityCategory, setActivityCategory] = useState("All");

  const showToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 3500);
  };

  useEffect(() => {
    try {
      setFamilyTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    } catch {
      setFamilyTimezone("UTC");
    }
  }, []);

  const loadWorkspace = useCallback(async () => {
    setErrorBanner(null);
    try {
      const ws = await api.getWorkspace();
      setWorkspace(ws);
      setNeedsFamilySetup(false);
      if (ws.children.length > 0) {
        setSelectedChildId((prev) =>
          prev && ws.children.some((c) => c.id === prev) ? prev : ws.children[0].id
        );
      } else {
        setSelectedChildId("");
      }
    } catch (err: any) {
      if (err?.status === 404) {
        setNeedsFamilySetup(true);
        setWorkspace(null);
      } else {
        setErrorBanner(err?.message || "Failed to load family workspace.");
      }
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        setSessionEmail(data.session.user.email || "Parent");
        await loadWorkspace();
      }
      setAuthLoading(false);
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, sess) => {
      if (sess?.user) {
        setSessionEmail(sess.user.email || "Parent");
        await loadWorkspace();
      } else {
        setSessionEmail(null);
        setWorkspace(null);
        setNeedsFamilySetup(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadWorkspace]);

  useEffect(() => {
    if (selectedChildId && workspace) {
      api.listDevices(selectedChildId)
        .then((res) => setPairedDevices(res.devices))
        .catch(() => setPairedDevices([]));
    }
  }, [selectedChildId, workspace]);

  // Auth handlers
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    if (authMode === "signup" && !consentChecked) {
      setErrorBanner("Please review and accept the Privacy & AI Data Notice before signing up.");
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          showToast("Check your email to verify your account, then sign in.");
          setAuthMode("signin");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setErrorBanner(err?.message || "Authentication failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorBanner(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) setErrorBanner(error.message);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("kinday_shared_child_id");
  };

  const handleFamilySetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    try {
      await api.setupFamily({
        family_name: familyName,
        timezone: familyTimezone,
        consent_policy_version: "1.0",
        parent_pin: parentPinSetup.length === 4 ? parentPinSetup : undefined,
      });
      await loadWorkspace();
      showToast("Family created! Now add your first child.");
      setShowAddChild(true);
    } catch (err: any) {
      setErrorBanner(err?.message || "Could not complete family setup.");
    }
  };

  // File & Gemini Extraction handlers
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setDraftEvents([]);
    setScanSummary(null);
    if (file.type.startsWith("image/")) {
      setFilePreviewUrl(URL.createObjectURL(file));
    } else {
      setFilePreviewUrl(null);
    }
  };

  const handleRunExtraction = async () => {
    if (!selectedFile || !workspace) return;
    setIsExtracting(true);
    setErrorBanner(null);
    try {
      const res = await api.extractCircular(selectedFile, workspace.family.timezone);
      setScanId(res.scan_id);
      setScanSummary(res.summary);
      setDraftEvents(
        res.events.map((ev, idx) => ({
          ...ev,
          _localId: `${Date.now()}-${idx}`,
          assignedChildId: "",
          confirmed: false,
          rejected: false,
        }))
      );
      await loadWorkspace();
      showToast(`Extracted ${res.events.length} event(s). Review before confirming.`);
    } catch (err: any) {
      setErrorBanner(err?.message || "Circular extraction failed.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleConfirmDraft = async (draft: EditableDraftEvent) => {
    if (!draft.date_start) {
      setErrorBanner("Please fill in a date (YYYY-MM-DD) before confirming.");
      return;
    }
    try {
      const startIso = draft.time_start && !draft.is_all_day
        ? `${draft.date_start}T${draft.time_start}:00Z`
        : `${draft.date_start}T09:00:00Z`;
      await api.createCalendarEvents({
        circular_scan_id: scanId,
        events: [
          {
            child_id: draft.assignedChildId || null,
            title: draft.title,
            start_time: startIso,
            is_all_day: draft.is_all_day,
            kind: draft.kind,
            source: "ai_circular",
            circular_scan_id: scanId,
          },
        ],
      });
      setDraftEvents((prev) =>
        prev.map((d) => (d._localId === draft._localId ? { ...d, confirmed: true } : d))
      );
      await loadWorkspace();
      showToast(`Added "${draft.title}" to Family Calendar.`);
    } catch (err: any) {
      setErrorBanner(err?.message || "Failed to save event.");
    }
  };

  // Child, Routine, Approval, Reward, Pairing handlers
  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    try {
      const res = await api.addChild({
        nickname: childNickname,
        avatar_preset: childAvatar,
        birth_month: Number(childBirthMonth),
        birth_year: Number(childBirthYear),
        seed_templates: true,
      });
      setChildNickname("");
      setShowAddChild(false);
      await loadWorkspace();
      setSelectedChildId(res.child.id);
      showToast(`Added ${res.child.nickname} (${res.child.age_band.replaceAll("_", " ")}).`);
    } catch (err: any) {
      setErrorBanner(err?.message || "Could not add child.");
    }
  };

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildId || !routineTitle.trim()) return;
    try {
      await api.createRoutine({
        child_id: selectedChildId,
        title: routineTitle,
        icon_preset: "sparkles",
        time_of_day: routineTimeOfDay,
        star_value: Number(routineStars),
        needs_approval: routineNeedsApproval,
      });
      setRoutineTitle("");
      await loadWorkspace();
      showToast("Routine added.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Could not add routine.");
    }
  };

  const handleApprove = async (completionId: string) => {
    try {
      await api.approveCompletion(completionId);
      await loadWorkspace();
      showToast("Approved & stars credited!");
    } catch (err: any) {
      setErrorBanner(err?.message || "Approval failed.");
    }
  };

  const handleReject = async (completionId: string) => {
    try {
      await api.rejectCompletion(completionId, "Please check again");
      await loadWorkspace();
      showToast("Returned to child's checklist.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Rejection failed.");
    }
  };

  const handleCreateReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardTitle.trim()) return;
    try {
      await api.createReward({ title: rewardTitle, star_cost: Number(rewardCost) });
      setRewardTitle("");
      await loadWorkspace();
      showToast("Reward created.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Could not create reward.");
    }
  };

  const handleRedeemReward = async (rewardId: string) => {
    if (!selectedChildId) return;
    try {
      await api.redeemReward(rewardId, selectedChildId);
      await loadWorkspace();
      showToast("Reward marked as given & stars deducted!");
    } catch (err: any) {
      setErrorBanner(err?.message || "Could not redeem reward.");
    }
  };

  const handleGeneratePairing = async () => {
    if (!selectedChildId) return;
    try {
      const res = await api.generatePairingCode(selectedChildId);
      setGeneratedPairingCode(res.pairing_code);
      showToast("Pairing code valid for 10 minutes.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Failed to generate pairing code.");
    }
  };

  const handleRevokeDevice = async (deviceId: string) => {
    try {
      await api.revokeDevice(deviceId);
      setPairedDevices((prev) => prev.filter((d) => d.id !== deviceId));
      showToast("Device revoked.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Failed to revoke device.");
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setErrorBanner("Parent PIN must be 4 digits.");
      return;
    }
    try {
      await api.setParentPin(newPin);
      setNewPin("");
      await loadWorkspace();
      showToast("4-digit Parent PIN updated.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Failed to save PIN.");
    }
  };

  const handleAddManualEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    try {
      await api.createCalendarEvents({
        events: [
          {
            child_id: calFilterChildId === "all" ? null : calFilterChildId,
            title: newEventTitle,
            start_time: `${newEventDate}T09:00:00Z`,
            is_all_day: true,
            kind: newEventKind,
            source: "manual",
          },
        ],
      });
      setNewEventTitle("");
      await loadWorkspace();
      showToast("Event added.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Failed to add event.");
    }
  };

  const handleAddJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildId || !journalNote.trim()) return;
    try {
      await api.createJournalEntry({
        child_id: selectedChildId,
        entry_date: journalDate,
        note: journalNote,
        label: journalLabel,
      });
      setJournalNote("");
      await loadWorkspace();
      showToast("Milestone saved.");
    } catch (err: any) {
      setErrorBanner(err?.message || "Failed to save memory.");
    }
  };

  const handleSwitchToKids = () => {
    const kidTarget = workspace?.children.find(
      (c) => c.id === selectedChildId && (c.age_band === "kid_4_to_6" || c.age_band === "kid_7_to_10")
    ) || workspace?.children.find((c) => c.age_band === "kid_4_to_6" || c.age_band === "kid_7_to_10");

    if (!kidTarget) {
      setErrorBanner("Add a child aged 4 to 10 first to open Kids Zone (toddlers 1–3 use Parent Hub only).");
      return;
    }
    localStorage.setItem("kinday_shared_child_id", kidTarget.id);
    router.push("/kids");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center text-stone-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading kinDay Parent Hub...
      </div>
    );
  }

  // Screen 1: Sign In / Sign Up with Consent
  if (!sessionEmail) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <Link href="/" className="text-2xl font-extrabold tracking-tight text-stone-900">
              kin<span className="text-orange-600">Day</span>
            </Link>
            <p className="text-xs text-stone-500">Calm family planner • Parent Hub</p>
          </div>

          {errorBanner && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
              {errorBanner}
            </div>
          )}
          {statusToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700">
              {statusToast}
            </div>
          )}

          <div className="flex bg-stone-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setAuthMode("signin")}
              className={`flex-1 py-2 rounded-lg ${authMode === "signin" ? "bg-white shadow-sm text-stone-900" : "text-stone-500"}`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode("signup")}
              className={`flex-1 py-2 rounded-lg ${authMode === "signup" ? "bg-white shadow-sm text-stone-900" : "text-stone-500"}`}
            >
              Create Parent Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                placeholder="parent@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                placeholder="••••••••"
              />
            </div>

            {authMode === "signup" && (
              <label className="flex items-start gap-2.5 text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 accent-orange-600"
                />
                <span>
                  I am a parent/guardian (18+). I understand child profiles store only nickname, avatar, and birth month/year, and school circulars are parsed by Gemini AI with zero child identifiers sent.
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm shadow-sm"
            >
              {authBusy ? "Please wait..." : authMode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <button
            onClick={handleGoogleSignIn}
            type="button"
            className="w-full py-2.5 border border-stone-200 hover:bg-stone-50 rounded-xl text-xs font-semibold text-stone-700"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  // Screen 2: First-run Family Setup
  if (needsFamilySetup) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-8 shadow-sm space-y-5">
          <div>
            <h1 className="text-xl font-black text-stone-900">Set up your Family</h1>
            <p className="text-xs text-stone-500 mt-1">Signed in as {sessionEmail}</p>
          </div>
          {errorBanner && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">{errorBanner}</div>
          )}
          <form onSubmit={handleFamilySetup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Family Name</label>
              <input
                type="text"
                required
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="e.g., Reddi Family"
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Timezone</label>
              <input
                type="text"
                required
                value={familyTimezone}
                onChange={(e) => setFamilyTimezone(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">4-Digit Parent PIN (for exiting Kids Zone)</label>
              <input
                type="password"
                maxLength={4}
                pattern="\d{4}"
                required
                value={parentPinSetup}
                onChange={(e) => setParentPinSetup(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g., 2468"
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-sm font-mono tracking-widest"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-semibold text-sm"
            >
              Create Family &amp; Continue
            </button>
          </form>
          <button onClick={handleSignOut} className="w-full text-xs text-stone-400 hover:text-stone-600">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const selectedChild: ChildProfile | undefined = workspace?.children.find((c) => c.id === selectedChildId);
  const childRoutines = workspace?.routines.filter((r) => r.child_id === selectedChildId) || [];
  const filteredEvents =
    workspace?.calendar_events.filter((e) =>
      calFilterChildId === "all" ? true : e.child_id === calFilterChildId || e.child_id === null
    ) || [];
  const filteredCards =
    workspace?.activity_cards.filter((c) => activityCategory === "All" || c.category === activityCategory) || [];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-stone-200 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            kin<span className="text-orange-600">Day</span>
            <span className="text-xs font-normal text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full ml-2">
              {workspace?.family.name}
            </span>
          </Link>

          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
            {[
              { id: "circulars", label: "Circulars (AI)" },
              { id: "calendar", label: `Calendar (${workspace?.calendar_events.length || 0})` },
              { id: "routines", label: `Routines (${workspace?.pending_completions.length || 0})` },
              { id: "journal", label: "Journal & Cards" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  activeTab === t.id ? "bg-white shadow-sm text-stone-900" : "text-stone-500 hover:text-stone-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleSwitchToKids}
            className="flex items-center gap-1.5 text-xs font-bold bg-amber-100/90 hover:bg-amber-200 text-amber-900 px-3.5 py-2 rounded-xl transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Switch to Kids Zone</span>
          </button>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-2 rounded-xl border border-stone-200 text-stone-500 hover:bg-stone-100"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Banners & Toasts */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-4 space-y-2">
        {errorBanner && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center justify-between">
            <span>{errorBanner}</span>
            <button onClick={() => setErrorBanner(null)}><X className="w-4 h-4" /></button>
          </div>
        )}
        {statusToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-700 font-medium">
            ✓ {statusToast}
          </div>
        )}

        {/* Child Selector Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {workspace?.children.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setSelectedChildId(c.id);
                setGeneratedPairingCode(null);
              }}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold border flex items-center gap-2 transition-all ${
                selectedChildId === c.id
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-200 hover:border-stone-300"
              }`}
            >
              <span>{c.avatar_preset}</span>
              <span>{c.nickname}</span>
              <span className="opacity-75">★ {c.star_balance}</span>
            </button>
          ))}
          <button
            onClick={() => setShowAddChild((v) => !v)}
            className="px-3 py-1.5 rounded-2xl text-xs font-semibold border border-dashed border-stone-300 text-stone-600 hover:border-orange-500 hover:text-orange-600 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Child
          </button>
        </div>

        {showAddChild && (
          <form onSubmit={handleAddChild} className="bg-white border border-stone-200 rounded-2xl p-4 grid sm:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Nickname</label>
              <input
                type="text"
                required
                value={childNickname}
                onChange={(e) => setChildNickname(e.target.value)}
                placeholder="e.g., Leo"
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Avatar</label>
              <select
                value={childAvatar}
                onChange={(e) => setChildAvatar(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              >
                {AVATAR_PRESETS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Birth Month</label>
              <input
                type="number"
                min={1}
                max={12}
                required
                value={childBirthMonth}
                onChange={(e) => setChildBirthMonth(Number(e.target.value))}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Birth Year</label>
              <input
                type="number"
                min={2015}
                max={2026}
                required
                value={childBirthYear}
                onChange={(e) => setChildBirthYear(Number(e.target.value))}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              />
            </div>
            <button type="submit" className="py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold">
              Save Child
            </button>
          </form>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">
        {/* TAB 1: SCHOOL CIRCULARS (GEMINI AI) */}
        {activeTab === "circulars" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-stone-900">School Circular AI Extraction</h1>
                <p className="text-sm text-stone-500">
                  Upload a school notice photo or PDF (up to 5 pages). Gemini structures events for your review.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold bg-stone-100 text-stone-700 px-3 py-1.5 rounded-xl">
                  Scans left this month: {workspace?.circular_quota.remaining ?? 5} / {workspace?.circular_quota.limit ?? 5}
                </span>
                <span className="text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Zero child IDs sent to AI
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left: File Upload & Original Viewer */}
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-stone-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-orange-600" />
                    <span>Original Document</span>
                  </h2>
                  <span className="text-xs text-stone-400">PDF, JPG, PNG, WebP</span>
                </div>

                <label className="block border-2 border-dashed border-stone-300 hover:border-orange-500 rounded-2xl p-8 text-center bg-stone-50 hover:bg-orange-50/20 cursor-pointer transition-all space-y-3">
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-stone-200 flex items-center justify-center mx-auto text-orange-600">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-stone-800">
                      {selectedFile ? selectedFile.name : "Click to upload school circular"}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      {selectedFile
                        ? `${(selectedFile.size / 1024).toFixed(1)} KB • ${selectedFile.type}`
                        : "Supports WhatsApp screenshots, scanned PDFs, or email notices"}
                    </p>
                  </div>
                </label>

                {selectedFile && (
                  <button
                    onClick={handleRunExtraction}
                    disabled={isExtracting}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
                  >
                    {isExtracting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Extracting with Gemini...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" /> Extract Events with AI
                      </>
                    )}
                  </button>
                )}

                {filePreviewUrl && (
                  <img
                    src={filePreviewUrl}
                    alt="Circular preview"
                    className="w-full rounded-2xl border border-stone-200 max-h-96 object-contain bg-stone-100"
                  />
                )}
              </div>

              {/* Right: Editable Draft Events */}
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-stone-800">Extracted Events</h2>
                    <p className="text-xs text-amber-700 font-semibold">Suggested by AI. Please check.</p>
                  </div>
                  <span className="text-xs font-semibold bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full">
                    {draftEvents.filter((e) => !e.confirmed && !e.rejected).length} pending
                  </span>
                </div>

                {scanSummary && (
                  <p className="text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 text-stone-600">
                    {scanSummary}
                  </p>
                )}

                {draftEvents.length === 0 ? (
                  <div className="text-center py-12 text-xs text-stone-400 border border-stone-100 rounded-2xl">
                    Upload a school circular on the left to review extracted events side-by-side.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {draftEvents
                      .filter((d) => !d.rejected)
                      .map((evt) => (
                        <div
                          key={evt._localId}
                          className={`p-4 rounded-2xl border space-y-2.5 ${
                            evt.confirmed ? "bg-emerald-50/70 border-emerald-200" : "bg-white border-stone-200"
                          }`}
                        >
                          <input
                            type="text"
                            disabled={evt.confirmed}
                            value={evt.title}
                            onChange={(e) =>
                              setDraftEvents((prev) =>
                                prev.map((d) => (d._localId === evt._localId ? { ...d, title: e.target.value } : d))
                              )
                            }
                            className="w-full text-sm font-bold text-stone-900 bg-transparent border-b border-transparent focus:border-orange-400 focus:outline-none"
                          />
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                            <input
                              type="date"
                              disabled={evt.confirmed}
                              value={evt.date_start || ""}
                              onChange={(e) =>
                                setDraftEvents((prev) =>
                                  prev.map((d) =>
                                    d._localId === evt._localId ? { ...d, date_start: e.target.value } : d
                                  )
                                )
                              }
                              className="px-2 py-1.5 border border-stone-200 rounded-lg"
                            />
                            <input
                              type="time"
                              disabled={evt.confirmed || evt.is_all_day}
                              value={evt.time_start || ""}
                              onChange={(e) =>
                                setDraftEvents((prev) =>
                                  prev.map((d) =>
                                    d._localId === evt._localId ? { ...d, time_start: e.target.value } : d
                                  )
                                )
                              }
                              className="px-2 py-1.5 border border-stone-200 rounded-lg"
                            />
                            <select
                              disabled={evt.confirmed}
                              value={evt.assignedChildId}
                              onChange={(e) =>
                                setDraftEvents((prev) =>
                                  prev.map((d) =>
                                    d._localId === evt._localId ? { ...d, assignedChildId: e.target.value } : d
                                  )
                                )
                              }
                              className="px-2 py-1.5 border border-stone-200 rounded-lg"
                            >
                              <option value="">Whole Family</option>
                              {workspace?.children.map((c) => (
                                <option key={c.id} value={c.id}>{c.nickname}</option>
                              ))}
                            </select>
                          </div>

                          {evt.flagged_ambiguities.length > 0 && !evt.confirmed && (
                            <div className="flex items-start gap-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl">
                              <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                              <span>{evt.flagged_ambiguities.join(" • ")}</span>
                            </div>
                          )}

                          <div className="flex justify-end gap-2 pt-1">
                            {evt.confirmed ? (
                              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Added to Calendar
                              </span>
                            ) : (
                              <>
                                <button
                                  onClick={() =>
                                    setDraftEvents((prev) =>
                                      prev.map((d) => (d._localId === evt._localId ? { ...d, rejected: true } : d))
                                    )
                                  }
                                  className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 text-xs font-semibold rounded-xl"
                                >
                                  Dismiss
                                </button>
                                <button
                                  onClick={() => handleConfirmDraft(evt)}
                                  className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-xl"
                                >
                                  Confirm Event
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CALENDAR & AGENDA */}
        {activeTab === "calendar" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-stone-900">Family Calendar &amp; Agenda</h1>
                <p className="text-xs text-stone-500">Confirmed circular dates and manual reminders.</p>
              </div>
              <select
                value={calFilterChildId}
                onChange={(e) => setCalFilterChildId(e.target.value)}
                className="px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold"
              >
                <option value="all">All Family</option>
                {workspace?.children.map((c) => (
                  <option key={c.id} value={c.id}>{c.nickname}</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddManualEvent} className="bg-white rounded-2xl border border-stone-200 p-4 grid sm:grid-cols-4 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-500 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="e.g., Library Book Return"
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={newEventKind}
                  onChange={(e) => setNewEventKind(e.target.value as any)}
                  className="px-2.5 py-2 border border-stone-200 rounded-xl text-xs"
                >
                  <option value="school">School</option>
                  <option value="homework">Homework</option>
                  <option value="fee">Fee</option>
                  <option value="activity">Activity</option>
                  <option value="other">Other</option>
                </select>
                <button type="submit" className="flex-1 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                  Add
                </button>
              </div>
            </form>

            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-3">
              {filteredEvents.length === 0 ? (
                <p className="text-center text-sm text-stone-400 py-8">No upcoming events yet.</p>
              ) : (
                filteredEvents.map((ev) => {
                  const childObj = workspace?.children.find((c) => c.id === ev.child_id);
                  return (
                    <div key={ev.id} className="p-4 rounded-2xl border border-stone-200 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                          <CalendarIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-stone-900">{ev.title}</h3>
                          <p className="text-xs text-stone-500">
                            {new Date(ev.start_time).toLocaleDateString()} • {ev.kind} •{" "}
                            {childObj ? `${childObj.avatar_preset} ${childObj.nickname}` : "Whole Family"}
                            {ev.source === "ai_circular" && " • AI Circular"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          await api.deleteCalendarEvent(ev.id);
                          await loadWorkspace();
                        }}
                        className="p-2 text-stone-400 hover:text-rose-600"
                        title="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ROUTINES, APPROVALS, REWARDS & PAIRING */}
        {activeTab === "routines" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Pending Approvals & Child Routines */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-stone-900">Pending Approvals</h2>
                {workspace?.pending_completions.length === 0 ? (
                  <p className="text-xs text-stone-400">No routines waiting for approval right now.</p>
                ) : (
                  <div className="space-y-3">
                    {workspace?.pending_completions.map((comp) => (
                      <div key={comp.id} className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-stone-900">
                            {comp.kd_children?.avatar_preset} {comp.kd_children?.nickname} — {comp.kd_routines?.title}
                          </h4>
                          <p className="text-xs text-stone-500">
                            {comp.completion_date} • +{comp.kd_routines?.star_value || 1} ★
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReject(comp.id)}
                            className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-semibold rounded-xl"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApprove(comp.id)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-stone-900">
                  {selectedChild ? `${selectedChild.nickname}'s Routines` : "Routines"}
                </h2>
                {selectedChild ? (
                  <>
                    <form onSubmit={handleCreateRoutine} className="grid grid-cols-2 gap-2.5 bg-stone-50 p-3 rounded-2xl border border-stone-200">
                      <input
                        type="text"
                        required
                        value={routineTitle}
                        onChange={(e) => setRoutineTitle(e.target.value)}
                        placeholder="New routine title"
                        className="col-span-2 px-3 py-2 border border-stone-200 rounded-xl text-sm bg-white"
                      />
                      <select
                        value={routineTimeOfDay}
                        onChange={(e) => setRoutineTimeOfDay(e.target.value as any)}
                        className="px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white"
                      >
                        <option value="morning">Morning</option>
                        <option value="afternoon">Afternoon</option>
                        <option value="evening">Evening</option>
                      </select>
                      <select
                        value={routineStars}
                        onChange={(e) => setRoutineStars(Number(e.target.value))}
                        className="px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white"
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <option key={s} value={s}>{s} Star{s > 1 ? "s" : ""}</option>
                        ))}
                      </select>
                      <label className="col-span-2 flex items-center gap-2 text-xs text-stone-600">
                        <input
                          type="checkbox"
                          checked={routineNeedsApproval}
                          onChange={(e) => setRoutineNeedsApproval(e.target.checked)}
                          className="accent-orange-600"
                        />
                        Needs parent approval before crediting stars
                      </label>
                      <button type="submit" className="col-span-2 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                        Add Routine
                      </button>
                    </form>

                    <div className="space-y-2">
                      {childRoutines.map((r) => (
                        <div key={r.id} className="p-3 rounded-xl border border-stone-200 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-stone-800">{r.title}</p>
                            <p className="text-xs text-stone-500">
                              {r.time_of_day} • {r.star_value} ★ • {r.needs_approval ? "Approval required" : "Auto-credit"}
                            </p>
                          </div>
                          <button
                            onClick={async () => {
                              await api.deleteRoutine(r.id);
                              await loadWorkspace();
                            }}
                            className="p-1.5 text-stone-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-stone-400">Add a child above to manage routines.</p>
                )}
              </div>
            </div>

            {/* Right Column: Rewards & Kid Device Pairing / Parent PIN */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Gift className="w-5 h-5 text-amber-500" /> Family Rewards
                </h2>
                <form onSubmit={handleCreateReward} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={rewardTitle}
                    onChange={(e) => setRewardTitle(e.target.value)}
                    placeholder="e.g., Weekend Ice Cream"
                    className="flex-1 px-3 py-2 border border-stone-200 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={rewardCost}
                    onChange={(e) => setRewardCost(Number(e.target.value))}
                    className="w-20 px-3 py-2 border border-stone-200 rounded-xl text-sm"
                  />
                  <button type="submit" className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold">
                    Add
                  </button>
                </form>

                <div className="space-y-2">
                  {workspace?.rewards.map((rw) => (
                    <div key={rw.id} className="p-3 rounded-xl border border-stone-200 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-stone-800">{rw.title}</p>
                        <p className="text-xs text-amber-700 font-semibold">{rw.star_cost} ★</p>
                      </div>
                      {selectedChild && (
                        <button
                          onClick={() => handleRedeemReward(rw.id)}
                          disabled={selectedChild.star_balance < rw.star_cost}
                          className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 disabled:opacity-40 text-amber-900 text-xs font-bold rounded-xl"
                        >
                          Mark Given to {selectedChild.nickname}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-orange-600" /> Kid Device Pairing &amp; PIN
                </h2>
                {selectedChild && (
                  <div className="space-y-3">
                    <button
                      onClick={handleGeneratePairing}
                      className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold"
                    >
                      Generate 8-Char Pairing Code for {selectedChild.nickname}
                    </button>

                    {generatedPairingCode && (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-center">
                        <p className="text-xs text-amber-800 font-semibold">Enter this code in Kids Zone (valid 10 mins)</p>
                        <p className="text-3xl font-mono font-black tracking-widest text-stone-900 mt-1">
                          {generatedPairingCode}
                        </p>
                      </div>
                    )}

                    {pairedDevices.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <p className="text-xs font-semibold text-stone-500">Paired Devices</p>
                        {pairedDevices.map((d) => (
                          <div key={d.id} className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between text-xs">
                            <span className="font-semibold text-stone-800">{d.device_name}</span>
                            <button
                              onClick={() => handleRevokeDevice(d.id)}
                              className="text-rose-600 font-semibold hover:underline"
                            >
                              Revoke
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleSavePin} className="pt-3 border-t border-stone-100 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-stone-400" />
                  <input
                    type="password"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                    placeholder={workspace?.family.has_pin ? "Update 4-digit PIN" : "Set 4-digit PIN"}
                    className="flex-1 px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono"
                  />
                  <button type="submit" className="px-3.5 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold">
                    Save PIN
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: JOURNAL & TODDLER ACTIVITY CARDS */}
        {activeTab === "journal" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Milestone Journal */}
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <BookHeart className="w-5 h-5 text-orange-600" /> Milestone Journal
              </h2>
              {selectedChild ? (
                <form onSubmit={handleAddJournal} className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={journalDate}
                      onChange={(e) => setJournalDate(e.target.value)}
                      className="px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white"
                    />
                    <select
                      value={journalLabel}
                      onChange={(e) => setJournalLabel(e.target.value)}
                      className="px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white"
                    >
                      {JOURNAL_LABELS.map((l) => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    maxLength={2000}
                    value={journalNote}
                    onChange={(e) => setJournalNote(e.target.value)}
                    placeholder={`Write a memory for ${selectedChild.nickname}...`}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm bg-white"
                  />
                  <button type="submit" className="w-full py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    Save Memory
                  </button>
                </form>
              ) : (
                <p className="text-xs text-stone-400">Add a child to record milestones.</p>
              )}

              <div className="space-y-3">
                {workspace?.journal_entries
                  .filter((j) => !selectedChildId || j.child_id === selectedChildId)
                  .map((entry) => (
                    <div key={entry.id} className="p-4 rounded-2xl border border-stone-200 flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-stone-500">
                          <span className="font-bold text-stone-800">{entry.entry_date}</span>
                          <span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-semibold">
                            {entry.label.replaceAll("_", " ")}
                          </span>
                        </div>
                        <p className="text-sm text-stone-700 mt-1.5">{entry.note}</p>
                      </div>
                      <button
                        onClick={async () => {
                          await api.deleteJournalEntry(entry.id);
                          await loadWorkspace();
                        }}
                        className="text-stone-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Curated Toddler Activity Cards (Ages 1-3) */}
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Toddler Activity Cards (Ages 1–3)</h2>
                  <p className="text-xs text-stone-500">Simple supervised play ideas with household items.</p>
                </div>
                <select
                  value={activityCategory}
                  onChange={(e) => setActivityCategory(e.target.value)}
                  className="px-3 py-1.5 border border-stone-200 rounded-xl text-xs font-semibold"
                >
                  {["All", "Sensory", "Motor Skills", "Language", "Creative"].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {filteredCards.map((card) => (
                  <div key={card.id} className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/70 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">{card.category}</span>
                    <h3 className="text-sm font-bold text-stone-900">{card.title}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{card.description}</p>
                    {card.materials && (
                      <p className="text-[11px] text-stone-500 pt-1">
                        <strong>Materials:</strong> {card.materials}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
