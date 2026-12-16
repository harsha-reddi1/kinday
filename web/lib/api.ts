import { supabase } from "./supabase";

const API_BASE =
  typeof window !== "undefined" && window.location.hostname.endsWith("github.io")
    ? "https://kinday.vercel.app"
    : process.env.NEXT_PUBLIC_API_URL && !process.env.NEXT_PUBLIC_API_URL.includes("localhost")
      ? process.env.NEXT_PUBLIC_API_URL
      : "";

export interface ChildProfile {
  id: string;
  family_id: string;
  nickname: string;
  avatar_preset: string;
  birth_month: number;
  birth_year: number;
  age_band: "under_age" | "toddler_1_to_3" | "kid_4_to_6" | "kid_7_to_10" | "over_10";
  star_balance: number;
}

export interface Routine {
  id: string;
  child_id: string;
  title: string;
  icon_preset: string;
  time_of_day: "morning" | "afternoon" | "evening" | "anytime";
  star_value: number;
  needs_approval: boolean;
  days_of_week: number[];
}

export interface PendingCompletion {
  id: string;
  routine_id: string;
  child_id: string;
  completion_date: string;
  completed_at: string;
  kd_routines?: { title: string; star_value: number; icon_preset: string };
  kd_children?: { nickname: string; avatar_preset: string };
}

export interface Reward {
  id: string;
  family_id: string;
  title: string;
  star_cost: number;
}

export interface CalendarEvent {
  id: string;
  family_id: string;
  child_id: string | null;
  title: string;
  description?: string | null;
  start_time: string;
  end_time?: string | null;
  is_all_day: boolean;
  kind: "school" | "homework" | "fee" | "activity" | "other";
  source: "manual" | "ai_circular";
}

export interface JournalEntry {
  id: string;
  child_id: string;
  entry_date: string;
  note: string;
  label: string;
  kd_children?: { nickname: string; avatar_preset: string };
}

export interface ActivityCard {
  id: string;
  title: string;
  category: string;
  min_age_months: number;
  max_age_months: number;
  description: string;
  materials?: string | null;
}

export interface ExtractedEvent {
  title: string;
  date_start: string | null;
  date_end: string | null;
  time_start: string | null;
  time_end: string | null;
  is_all_day: boolean;
  kind: "school" | "homework" | "fee" | "activity" | "other";
  child_hint: string | null;
  flagged_ambiguities: string[];
  confidence: number;
}

export interface CircularExtractionResponse {
  school_name: string | null;
  summary: string;
  events: ExtractedEvent[];
  total_events: number;
  scan_id: string | null;
  quota_remaining: number | null;
}

export interface FamilyWorkspace {
  family: {
    id: string;
    name: string;
    timezone: string;
    has_pin: boolean;
    consent_policy_version: string;
    consent_timestamp: string;
  };
  children: ChildProfile[];
  routines: Routine[];
  pending_completions: PendingCompletion[];
  rewards: Reward[];
  calendar_events: CalendarEvent[];
  journal_entries: JournalEntry[];
  activity_cards: ActivityCard[];
  circular_quota: {
    used: number;
    limit: number;
    remaining: number;
  };
}

export interface KidsTodayResponse {
  child: {
    id: string;
    family_id: string;
    nickname: string;
    avatar_preset: string;
    age_band: string;
  };
  today_date: string;
  timezone: string;
  star_balance: number;
  routines: Array<{
    id: string;
    title: string;
    icon_preset: string;
    time_of_day: string;
    star_value: number;
    needs_approval: boolean;
    status: "to_do" | "waiting_approval" | "done";
    completion_id: string | null;
  }>;
  rewards: Array<{ id: string; title: string; star_cost: number }>;
  mode: "device" | "parent_shared";
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
  path: string,
  options: RequestInit & { deviceToken?: string; skipAuth?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string>),
  };

  if (options.deviceToken) {
    headers["X-Device-Token"] = options.deviceToken;
  } else if (!options.skipAuth) {
    Object.assign(headers, await getAuthHeaders());
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errJson = await res.json();
      detail = errJson.detail || errJson.message || detail;
    } catch {
      // ignore parse failure
    }
    const err = new Error(detail) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export const api = {
  getWorkspace: () => request<FamilyWorkspace>("/api/v1/family/me"),
  setupFamily: (payload: {
    family_name: string;
    timezone: string;
    consent_policy_version: string;
    parent_pin?: string;
  }) => request("/api/v1/family/setup", { method: "POST", body: JSON.stringify(payload) }),
  addChild: (payload: {
    nickname: string;
    avatar_preset: string;
    birth_month: number;
    birth_year: number;
    seed_templates: boolean;
  }) => request<{ child: ChildProfile }>("/api/v1/family/children", { method: "POST", body: JSON.stringify(payload) }),
  deleteChild: (childId: string) =>
    request(`/api/v1/family/children/${childId}`, { method: "DELETE" }),

  createRoutine: (payload: {
    child_id: string;
    title: string;
    icon_preset: string;
    time_of_day: string;
    star_value: number;
    needs_approval: boolean;
  }) => request<{ routine: Routine }>("/api/v1/routines", { method: "POST", body: JSON.stringify(payload) }),
  deleteRoutine: (routineId: string) =>
    request(`/api/v1/routines/${routineId}`, { method: "DELETE" }),
  approveCompletion: (completionId: string) =>
    request(`/api/v1/routines/completions/${completionId}/approve`, { method: "POST" }),
  rejectCompletion: (completionId: string, reason?: string) =>
    request(`/api/v1/routines/completions/${completionId}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),

  createReward: (payload: { title: string; star_cost: number }) =>
    request<{ reward: Reward }>("/api/v1/routines/rewards", { method: "POST", body: JSON.stringify(payload) }),
  redeemReward: (rewardId: string, childId: string) =>
    request(`/api/v1/routines/rewards/${rewardId}/redeem`, {
      method: "POST",
      body: JSON.stringify({ child_id: childId }),
    }),

  extractCircular: (file: File, familyTimezone: string) => {
    const form = new FormData();
    form.append("file", file);
    form.append("family_timezone", familyTimezone);
    return request<CircularExtractionResponse>("/api/v1/circulars/extract", {
      method: "POST",
      body: form,
    });
  },
  createCalendarEvents: (payload: { events: any[]; circular_scan_id?: string | null }) =>
    request<{ events: CalendarEvent[] }>("/api/v1/calendar/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteCalendarEvent: (eventId: string) =>
    request(`/api/v1/calendar/events/${eventId}`, { method: "DELETE" }),

  createJournalEntry: (payload: {
    child_id: string;
    entry_date: string;
    note: string;
    label: string;
  }) => request<{ entry: JournalEntry }>("/api/v1/calendar/journal", { method: "POST", body: JSON.stringify(payload) }),
  deleteJournalEntry: (entryId: string) =>
    request(`/api/v1/calendar/journal/${entryId}`, { method: "DELETE" }),

  generatePairingCode: (childId: string) =>
    request<{ pairing_code: string; expires_in_seconds: number }>("/api/v1/pairing/generate", {
      method: "POST",
      body: JSON.stringify({ child_id: childId }),
    }),
  redeemPairingCode: (pairingCode: string, deviceName: string) =>
    request<{
      device_token: string;
      child_id: string;
      child_nickname: string;
      child_avatar_preset: string;
    }>("/api/v1/pairing/redeem", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ pairing_code: pairingCode.trim().toUpperCase(), device_name: deviceName }),
    }),
  listDevices: (childId: string) =>
    request<{ devices: Array<{ id: string; device_name: string; last_sync_at: string }> }>(
      `/api/v1/pairing/devices/${childId}`
    ),
  revokeDevice: (deviceId: string) =>
    request(`/api/v1/pairing/devices/${deviceId}/revoke`, { method: "POST" }),
  setParentPin: (pin: string) =>
    request("/api/v1/pairing/set-pin", { method: "POST", body: JSON.stringify({ pin }) }),
  verifyParentPin: (pin: string) =>
    request<{ valid: boolean }>("/api/v1/pairing/verify-pin", {
      method: "POST",
      body: JSON.stringify({ pin }),
    }),

  getKidsToday: (childId: string, deviceToken?: string) =>
    request<KidsTodayResponse>(`/api/v1/kids/${childId}/today`, { deviceToken }),
  completeKidRoutine: (
    childId: string,
    payload: { routine_id: string; completion_date: string; client_idempotency_key: string },
    deviceToken?: string
  ) =>
    request<{ completion: any; star_balance: number }>(`/api/v1/kids/${childId}/complete`, {
      method: "POST",
      deviceToken,
      body: JSON.stringify(payload),
    }),
};
