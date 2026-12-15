"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Bot,
  Crown,
  Loader2,
  Plus,
  Trash2,
  Save,
  Clock,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Sun,
  Sunset,
  Moon,
  RotateCcw,
  Copy,
  Globe,
  Activity,
  Layers,
  Power,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const SUB_CARD =
  "rounded-2xl border border-border/80 bg-muted/25 dark:border-white/[0.08] dark:bg-white/[0.025]";

const INPUT =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium " +
  "transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/50 " +
  "dark:border-white/10 dark:bg-[#0B0F0D]";

const LABEL = "block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5";

// ─── TYPES ───────────────────────────────────────────────────────────────────
type StakeLogic = {
  stakeAmount: number;
  takeProfit?: number;
  stopLoss?: number;
  maxOpenContracts?: number;
  durationSec?: number;
  martingale?: { enabled: boolean; multiplier: number; maxSteps: number };
};

type SessionCfg = {
  enabled: boolean;
  accountMode: "live" | "demo";
  start: string;
  end: string;
  maxRuns: number;
  stakeLogics: StakeLogic[];
};

type AutoState = {
  activeSession?: string | null;
  sessionKey?: string | null;
  accountMode?: string | null;
  botRunId?: string | null;
  tradesCompleted?: number;
  runsCompleted?: number;
  logicIndex?: number;
  startedAt?: string | null;
  lastEndedAt?: string | null;
  lastEndReason?: string | null;
};

type AutoConfig = {
  enabled: boolean;
  timezone: string;
  sessions: Record<"morning" | "afternoon" | "night", SessionCfg>;
  state?: AutoState;
};

type ApiResponse = {
  success: boolean;
  eligible: boolean;
  liveBot: { plan?: string; expiresAt?: string } | null;
  config: AutoConfig | null;
  error?: string;
};

type SessionKey = keyof AutoConfig["sessions"];

const SESSION_META: Record<
  SessionKey,
  {
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    hint: string;
    accent: string;
    bar: string;
  }
> = {
  morning: { label: "Morning Session", shortLabel: "Morning", icon: Sun, hint: "e.g. 06:00 – 11:00", accent: "text-amber-400", bar: "bg-amber-400" },
  afternoon: { label: "Afternoon Session", shortLabel: "Afternoon", icon: Sunset, hint: "e.g. 12:00 – 17:00", accent: "text-orange-400", bar: "bg-orange-500" },
  night: {
    label: "Night Session",
    shortLabel: "Night",
    icon: Moon,
    hint: "e.g. 18:00 – 23:00 (overnight windows like 18:00 – 06:00 work too)",
    accent: "text-sky-400",
    bar: "bg-sky-400",
  },
};

const TIMEZONES = ["UTC", "Africa/Lagos", "Africa/Johannesburg", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Dubai"];

function emptyLogic(): StakeLogic {
  return { stakeAmount: 1, maxOpenContracts: 1, martingale: { enabled: false, multiplier: 2, maxSteps: 3 } };
}

function defaultSession(start: string, end: string): SessionCfg {
  return { enabled: false, accountMode: "live", start, end, maxRuns: 1, stakeLogics: [emptyLogic()] };
}

function defaultConfig(): AutoConfig {
  return {
    enabled: false,
    timezone: "UTC",
    sessions: {
      morning: defaultSession("06:00", "11:00"),
      afternoon: defaultSession("12:00", "17:00"),
      night: defaultSession("18:00", "23:00"),
    },
  };
}

function normalizeConfig(cfg: AutoConfig | null): AutoConfig {
  const base = defaultConfig();
  if (!cfg) return base;
  return {
    enabled: cfg.enabled === true,
    timezone: cfg.timezone || "UTC",
    sessions: {
      morning: { ...base.sessions.morning, ...(cfg.sessions?.morning ?? {}) },
      afternoon: { ...base.sessions.afternoon, ...(cfg.sessions?.afternoon ?? {}) },
      night: { ...base.sessions.night, ...(cfg.sessions?.night ?? {}) },
    },
  };
}

// ─── HELPERS (display only) ──────────────────────────────────────────────────
const toMin = (t: string) => {
  const [h, m] = (t || "0:0").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

// A window as one or two [from, to] segments on a 0–1440 minute axis (overnight wraps).
function segments(s: SessionCfg): [number, number][] {
  const a = toMin(s.start);
  const b = toMin(s.end);
  if (a === b) return [];
  return b > a ? [[a, b]] : [[a, 1440], [0, b]];
}

function overlaps(a: SessionCfg, b: SessionCfg) {
  return segments(a).some(([a1, a2]) => segments(b).some(([b1, b2]) => a1 < b2 && b1 < a2));
}

const money = (n: number) => `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

// Rough size of a full losing streak: stake × (1 + m + m² … ) for maxSteps stakes.
function streakExposure(l: StakeLogic): number | null {
  const m = l.martingale;
  if (!m?.enabled || !l.stakeAmount) return null;
  let total = 0;
  for (let i = 0; i < m.maxSteps; i++) total += l.stakeAmount * Math.pow(m.multiplier, i);
  return total;
}

function Toggle({ on, onClick, size = "md", label }: { on: boolean; onClick: () => void; size?: "sm" | "md"; label: string }) {
  const sm = size === "sm";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={`relative shrink-0 rounded-full transition-colors cursor-pointer ${sm ? "w-11 h-6" : "w-14 h-8"} ${on ? "bg-emerald-500" : "bg-muted dark:bg-white/10"}`}
    >
      <span
        className={`absolute rounded-full bg-white shadow transition-all ${sm ? "top-0.5 w-5 h-5" : "top-1 w-6 h-6"} ${
          on ? (sm ? "left-[22px]" : "left-7") : sm ? "left-0.5" : "left-1"
        }`}
      />
    </button>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function AutoBotPage() {
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const [liveBot, setLiveBot] = useState<ApiResponse["liveBot"]>(null);
  const [config, setConfig] = useState<AutoConfig>(defaultConfig());
  const [state, setState] = useState<AutoState>({});
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState<SessionKey>("morning");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const dirtyRef = useRef(false);
  const lastActiveRef = useRef<string | null>(null);
  const markDirty = () => {
    dirtyRef.current = true;
    setIsDirty(true);
  };
  const clearDirty = () => {
    dirtyRef.current = false;
    setIsDirty(false);
  };

  useEffect(() => {
    let alive = true;
    const fetchState = async () => {
      try {
        const res = await fetch("/api/user-dashboard/auto-bot", { cache: "no-store" });
        const data: ApiResponse = await res.json();
        if (!alive) return;
        if (!data.success) throw new Error(data.error || "Failed to load");
        setEligible(data.eligible === true);
        setLiveBot(data.liveBot ?? null);
        if (!dirtyRef.current) setConfig(normalizeConfig(data.config));
        const st = (data.config as AutoConfig | null)?.state;
        // Jump to a session's tab only when it *becomes* active — never yank the tab on every poll.
        const active = st?.activeSession ?? null;
        if (active && active !== lastActiveRef.current && active in SESSION_META) setActiveTab(active as SessionKey);
        lastActiveRef.current = active;
        setState(st ?? {});
      } catch (err) {
        if (alive) toast.error(err instanceof Error ? err.message : "Failed to load auto bot settings");
      } finally {
        if (alive) setLoading(false);
      }
    };
    void fetchState();
    const timer = setInterval(() => void fetchState(), 20000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [isDirty]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user-dashboard/auto-bot", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to save");
      toast.success("Auto bot configuration saved");
      clearDirty();
      setState(data.config?.state ?? {});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const resetProgress = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user-dashboard/auto-bot", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...config, resetProgress: true }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to reset");
      toast.success("Session progress reset — the bot will run again at the next open window");
      clearDirty();
      setState(data.config?.state ?? {});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reset");
    } finally {
      setSaving(false);
    }
  };

  const updateSession = (key: SessionKey, patch: Partial<SessionCfg>) => {
    markDirty();
    setConfig((c) => ({ ...c, sessions: { ...c.sessions, [key]: { ...c.sessions[key], ...patch } } }));
  };

  // Copy account type, runs/day and all stake logics (not the time window) to another session
  const copySetup = (from: SessionKey, to: SessionKey) => {
    markDirty();
    setConfig((c) => {
      const src = c.sessions[from];
      const logics = src.stakeLogics.map((l) => ({ ...l, martingale: l.martingale ? { ...l.martingale } : undefined }));
      return { ...c, sessions: { ...c.sessions, [to]: { ...c.sessions[to], accountMode: src.accountMode, maxRuns: src.maxRuns, stakeLogics: logics } } };
    });
    toast.success(`Setup copied to ${SESSION_META[to].shortLabel} — remember to save`);
  };

  const updateLogic = (sessKey: SessionKey, idx: number, patch: Partial<StakeLogic>) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      const logics = sess.stakeLogics.map((l, i) => (i === idx ? { ...l, ...patch } : l));
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: logics } } };
    });
  };

  const addLogic = (sessKey: SessionKey) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      if (sess.stakeLogics.length >= 10) return c;
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: [...sess.stakeLogics, emptyLogic()] } } };
    });
  };

  const duplicateLogic = (sessKey: SessionKey, idx: number) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      if (sess.stakeLogics.length >= 10) return c;
      const src = sess.stakeLogics[idx];
      const clone: StakeLogic = { ...src, martingale: src.martingale ? { ...src.martingale } : undefined };
      const next = [...sess.stakeLogics];
      next.splice(idx + 1, 0, clone);
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: next } } };
    });
  };

  const removeLogic = (sessKey: SessionKey, idx: number) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      const logics = sess.stakeLogics.filter((_, i) => i !== idx);
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: logics.length ? logics : [emptyLogic()] } } };
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="text-xs text-muted-foreground">Loading Auto Bot scheduler...</p>
      </div>
    );
  }

  // ── Locked state: no active live bot subscription ──
  if (!eligible) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-0">
        <div className={`${CARD} p-8 sm:p-10 text-center`}>
          <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5">
            <Crown className="w-8 h-8 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Auto Bot Configuration</h1>
          <p className="text-sm text-muted-foreground mb-6 max-w-xl mx-auto leading-relaxed">
            Scheduled auto-trading sessions are available exclusively for owners of a{" "}
            <span className="font-semibold text-foreground">Live Trading Bot</span> ($500 / $1,000 plans).
            Demo accounts trade manually from the terminal.
          </p>
          {liveBot?.expiresAt && new Date(liveBot.expiresAt) <= new Date() && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-600 dark:text-amber-400 mb-6">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Your live bot subscription expired on {new Date(liveBot.expiresAt).toLocaleDateString()}.
            </div>
          )}
          <div>
            <Link
              href="/user-dashboard/OPTIONS_TRADING/bot"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-6 py-3 transition-colors shadow-lg shadow-emerald-600/20 cursor-pointer"
            >
              <Bot className="w-4 h-4" /> Get a Live Trading Bot
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sessionKeys = Object.keys(SESSION_META) as SessionKey[];
  const enabledKeys = sessionKeys.filter((k) => config.sessions[k].enabled);
  const enabledCount = enabledKeys.length;
  const anySessionEnabled = enabledCount > 0;
  const currentMeta = SESSION_META[activeTab];
  const currentSess = config.sessions[activeTab];
  const CurrentIcon = currentMeta.icon;
  const tz = config.timezone || "UTC";

  // Overlapping enabled windows (display-only warning)
  const overlapPairs: [SessionKey, SessionKey][] = [];
  enabledKeys.forEach((a, i) =>
    enabledKeys.slice(i + 1).forEach((b) => {
      if (overlaps(config.sessions[a], config.sessions[b])) overlapPairs.push([a, b]);
    })
  );

  // Per-session checks shown inside the editor
  const issues: string[] = [];
  if (currentSess.start === currentSess.end) issues.push("Start and end time are the same, so this window has no duration.");
  if (currentSess.stakeLogics.some((l) => !(l.stakeAmount > 0))) issues.push("Every stake logic needs a stake above $0.");
  overlapPairs
    .filter(([a, b]) => a === activeTab || b === activeTab)
    .forEach(([a, b]) => issues.push(`This window overlaps with ${SESSION_META[a === activeTab ? b : a].shortLabel}.`));

  // Per-session execution progress for today, derived from state.sessionKey
  // (format: "<name>:<date>:<mode>").
  const sessionProgress = (key: SessionKey): string | null => {
    const sk = state.sessionKey || "";
    if (!sk.startsWith(`${key}:`)) return null;
    const done = state.runsCompleted ?? 0;
    const max = config.sessions[key]?.maxRuns ?? 1;
    if (state.activeSession === key) {
      const runNum = done + 1;
      const trades = state.tradesCompleted ?? 0;
      return `Running · run ${Math.min(runNum, max)}/${max} · ${trades} trades this run`;
    }
    const reason = state.lastEndReason ? ` · ${state.lastEndReason.replace(/_/g, " ")}` : "";
    return `Today: ${done}/${max} runs completed${reason}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-5 pb-5 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Auto Bot Configuration</h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                config.enabled
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                  : "bg-muted text-muted-foreground border-border"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${config.enabled ? "bg-emerald-400 animate-pulse" : "bg-muted-foreground"}`} />
              {config.enabled ? "ACTIVE" : "STANDBY"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Schedule when your live bot trades. Set stake, take profit and stop loss per session —
            the bot rotates through your stake logics after every settled trade.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={resetProgress}
            disabled={saving || !!state.activeSession}
            className="inline-flex items-center gap-2 rounded-xl border border-border dark:border-white/10 text-xs sm:text-sm font-semibold px-4 py-2.5 hover:bg-muted/50 dark:hover:bg-white/[0.06] disabled:opacity-40 transition-colors cursor-pointer"
            title="Clear today's completed session progress so sessions can run again"
          >
            <RotateCcw className="w-4 h-4" />
            Reset progress
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors shadow-lg shadow-emerald-600/20 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save configuration
          </button>
        </div>
      </div>

      {!config.enabled && anySessionEnabled && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 text-sm text-amber-700 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>Auto bot is OFF — your session schedules are saved but nothing will trade until you enable it and save.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ── LEFT: master controls + session editor ── */}
        <div className="lg:col-span-8 space-y-6">
          <div className={`${CARD} p-5 sm:p-6`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <Toggle
                  on={config.enabled}
                  label="Toggle auto bot"
                  onClick={() => {
                    markDirty();
                    setConfig((c) => ({ ...c, enabled: !c.enabled }));
                  }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <Power className={`w-4 h-4 ${config.enabled ? "text-emerald-400" : "text-muted-foreground"}`} />
                    <p className="text-base font-bold">Auto bot {config.enabled ? "ON" : "OFF"}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {config.enabled
                      ? `Scheduled automation armed across ${enabledCount} enabled window${enabledCount === 1 ? "" : "s"}.`
                      : "Sessions are saved but the bot will not trade until this is ON."}
                  </p>
                </div>
              </div>

              <div className="sm:w-60 shrink-0">
                <label className={LABEL}>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    Timezone
                  </span>
                </label>
                <input
                  className={INPUT}
                  list="auto-bot-tz"
                  value={config.timezone}
                  onChange={(e) => {
                    markDirty();
                    setConfig((c) => ({ ...c, timezone: e.target.value }));
                  }}
                  placeholder="UTC"
                />
                <datalist id="auto-bot-tz">
                  {TIMEZONES.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* 24h timeline */}
            <div className="mt-6 pt-5 border-t border-border/60 dark:border-white/[0.06]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold">Your day at a glance</p>
                <p className="text-[11px] text-muted-foreground">{tz}</p>
              </div>
              <div className="relative h-7 rounded-lg bg-muted/50 dark:bg-white/[0.05] overflow-hidden">
                {[6, 12, 18].map((h) => (
                  <div key={h} className="absolute top-0 h-full w-px bg-border/70 dark:bg-white/10" style={{ left: `${(h / 24) * 100}%` }} />
                ))}
                {enabledKeys.map((k) =>
                  segments(config.sessions[k]).map(([a, b], i) => (
                    <button
                      key={`${k}-${i}`}
                      type="button"
                      onClick={() => setActiveTab(k)}
                      title={`${SESSION_META[k].shortLabel}: ${config.sessions[k].start} – ${config.sessions[k].end}`}
                      className={`absolute top-0 h-full cursor-pointer ${SESSION_META[k].bar} ${activeTab === k ? "opacity-100" : "opacity-55"} ${
                        state.activeSession === k ? "animate-pulse" : ""
                      }`}
                      style={{ left: `${(a / 1440) * 100}%`, width: `${((b - a) / 1440) * 100}%` }}
                    />
                  ))
                )}
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                {["00:00", "06:00", "12:00", "18:00", "24:00"].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              {overlapPairs.length > 0 && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {overlapPairs.map(([a, b]) => `${SESSION_META[a].shortLabel} & ${SESSION_META[b].shortLabel}`).join(", ")} overlap — adjust the times so windows don&apos;t collide.
                </p>
              )}
            </div>

            {/* Window selector strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              {sessionKeys.map((key) => {
                const meta = SESSION_META[key];
                const sess = config.sessions[key];
                const Icon = meta.icon;
                const isSelected = activeTab === key;
                const isRunning = state.activeSession === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                      isSelected
                        ? "border-emerald-500/60 bg-emerald-500/[0.08] shadow-sm"
                        : "border-border/70 dark:border-white/[0.07] hover:bg-muted/40 dark:hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${meta.accent}`} />
                        <span className="text-xs font-bold">{meta.shortLabel}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isRunning
                            ? "bg-emerald-500 text-white border-emerald-400 animate-pulse"
                            : sess.enabled
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                              : "bg-muted text-muted-foreground border-transparent"
                        }`}
                      >
                        {isRunning ? "LIVE" : sess.enabled ? "ON" : "OFF"}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-foreground/90">
                      {sess.start} – {sess.end}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {sess.accountMode === "demo" ? "Demo" : "Real"} · {sess.maxRuns}×/day · {sess.stakeLogics.length} logic
                      {sess.stakeLogics.length === 1 ? "" : "s"}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Session editor */}
          <div className={`${CARD} p-5 sm:p-6 space-y-6`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/60 dark:border-white/[0.06]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <CurrentIcon className={`w-5 h-5 ${currentMeta.accent}`} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">{currentMeta.label}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">{currentMeta.hint}</p>
                  {sessionProgress(activeTab) && (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-300 mt-1">{sessionProgress(activeTab)}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                <div className="flex items-center gap-3 rounded-2xl border border-border/80 dark:border-white/10 px-3.5 py-2 bg-muted/20 dark:bg-white/[0.02]">
                  <span className="text-xs font-semibold">{currentSess.enabled ? "Window enabled" : "Window disabled"}</span>
                  <Toggle size="sm" on={currentSess.enabled} label="Toggle window" onClick={() => updateSession(activeTab, { enabled: !currentSess.enabled })} />
                </div>
              </div>
            </div>

            {issues.length > 0 && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300 space-y-1">
                {issues.map((m) => (
                  <p key={m} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    {m}
                  </p>
                ))}
              </div>
            )}

            {/* Account + timing */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label className={LABEL}>Account type</label>
                  <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-1 dark:border-white/10 dark:bg-white/[0.04]">
                    {(["live", "demo"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateSession(activeTab, { accountMode: mode })}
                        className={`rounded-lg px-4 py-1.5 text-xs font-bold capitalize transition-all border cursor-pointer ${
                          currentSess.accountMode === mode
                            ? mode === "live"
                              ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                              : "bg-sky-600 text-white border-sky-500 shadow-sm"
                            : "text-muted-foreground border-transparent hover:text-foreground"
                        }`}
                      >
                        {mode === "live" ? "Real account" : "Demo account"}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground sm:max-w-xs sm:text-right">
                  {currentSess.accountMode === "demo"
                    ? "Trades on your demo balance — requires demo bot activated. No real money at risk."
                    : "Trades on your live balance with real money."}
                </p>
              </div>

              <div>
                <label className={LABEL}>Copy setup to another session</label>
                <select
                  value=""
                  onChange={(e) => e.target.value && copySetup(activeTab, e.target.value as SessionKey)}
                  className={`${INPUT} cursor-pointer`}
                  aria-label="Copy this setup to another session"
                >
                  <option value="">Select a session…</option>
                  {sessionKeys
                    .filter((k) => k !== activeTab)
                    .map((k) => (
                      <option key={k} value={k}>
                        {SESSION_META[k].shortLabel}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className={LABEL}>Start time ({tz})</label>
                  <input type="time" className={INPUT} value={currentSess.start} onChange={(e) => updateSession(activeTab, { start: e.target.value })} />
                </div>
                <div>
                  <label className={LABEL}>End time ({tz})</label>
                  <input type="time" className={INPUT} value={currentSess.end} onChange={(e) => updateSession(activeTab, { end: e.target.value })} />
                </div>
                <div>
                  <label className={LABEL}>Times to run per day</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    className={INPUT}
                    value={currentSess.maxRuns || ""}
                    placeholder="e.g. 5"
                    onChange={(e) => updateSession(activeTab, { maxRuns: Math.max(1, Math.min(50, Math.floor(Number(e.target.value) || 1))) })}
                  />
                </div>
              </div>
            </div>

            {/* Stake logics */}
            <div className="pt-4 border-t border-border/60 dark:border-white/[0.06] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    Stake Logics ({currentSess.stakeLogics.length}/10)
                  </h3>
                  <p className="text-xs text-muted-foreground">Rotated sequentially after every settled trade during this session.</p>
                </div>
                <button
                  type="button"
                  onClick={() => addLogic(activeTab)}
                  disabled={currentSess.stakeLogics.length >= 10}
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add logic step
                </button>
              </div>

              <div className="space-y-4">
                {currentSess.stakeLogics.map((logic, idx) => {
                  const isRunningLogic = state.activeSession === activeTab && state.logicIndex === idx;
                  const ck = `${activeTab}-${idx}`;
                  const isCollapsed = collapsed[ck] === true;
                  const exposure = streakExposure(logic);
                  return (
                    <div key={idx} className={`${SUB_CARD} p-4 sm:p-5 transition-all ${isRunningLogic ? "ring-1 ring-emerald-500/60" : ""}`}>
                      <div className={`flex items-center justify-between gap-2 ${isCollapsed ? "" : "mb-4"}`}>
                        <button
                          type="button"
                          onClick={() => setCollapsed((c) => ({ ...c, [ck]: !isCollapsed }))}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                          aria-expanded={!isCollapsed}
                        >
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold shrink-0">
                            {idx + 1}
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-2 text-xs font-bold tracking-wide">
                              Step #{idx + 1}
                              {isRunningLogic && (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                  Active Now
                                </span>
                              )}
                            </span>
                            {isCollapsed && (
                              <span className="block truncate text-[11px] text-muted-foreground">
                                {money(logic.stakeAmount || 0)} stake
                                {logic.takeProfit != null ? ` · TP ${money(logic.takeProfit)}` : ""}
                                {logic.stopLoss != null ? ` · SL ${money(logic.stopLoss)}` : ""}
                                {logic.martingale?.enabled ? ` · Martingale ×${logic.martingale.multiplier}` : ""}
                              </span>
                            )}
                          </span>
                          <ChevronDown className={`ml-auto w-4 h-4 shrink-0 text-muted-foreground transition-transform ${isCollapsed ? "" : "rotate-180"}`} />
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => duplicateLogic(activeTab, idx)}
                            disabled={currentSess.stakeLogics.length >= 10}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/[0.06] disabled:opacity-40 transition-colors cursor-pointer"
                            title="Duplicate this logic step"
                            aria-label="Duplicate logic"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLogic(activeTab, idx)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Remove this logic step"
                            aria-label="Remove logic"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {!isCollapsed && (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                              <label className={LABEL}>Stake ($)</label>
                              <input
                                type="number"
                                min={0.01}
                                step="0.01"
                                className={INPUT}
                                value={logic.stakeAmount ?? ""}
                                onChange={(e) => updateLogic(activeTab, idx, { stakeAmount: Number(e.target.value) || 0 })}
                              />
                            </div>
                            <div>
                              <label className={LABEL}>Session take profit ($)</label>
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                className={INPUT}
                                value={logic.takeProfit ?? ""}
                                placeholder="Optional"
                                onChange={(e) => updateLogic(activeTab, idx, { takeProfit: e.target.value === "" ? undefined : Number(e.target.value) })}
                              />
                            </div>
                            <div>
                              <label className={LABEL}>Session stop loss ($)</label>
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                className={INPUT}
                                value={logic.stopLoss ?? ""}
                                placeholder="Optional"
                                onChange={(e) => updateLogic(activeTab, idx, { stopLoss: e.target.value === "" ? undefined : Number(e.target.value) })}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-3.5 pt-3.5 border-t border-border/50 dark:border-white/[0.05]">
                            <div>
                              <label className={LABEL}>Max open contracts</label>
                              <input
                                type="number"
                                min={1}
                                max={10}
                                className={INPUT}
                                value={logic.maxOpenContracts ?? 1}
                                onChange={(e) => updateLogic(activeTab, idx, { maxOpenContracts: Math.max(1, Math.floor(Number(e.target.value) || 1)) })}
                              />
                            </div>
                            <div>
                              <label className={LABEL}>Duration (seconds)</label>
                              <input
                                type="number"
                                min={5}
                                className={INPUT}
                                value={logic.durationSec ?? ""}
                                placeholder="Default"
                                onChange={(e) => updateLogic(activeTab, idx, { durationSec: e.target.value === "" ? undefined : Math.floor(Number(e.target.value)) })}
                              />
                            </div>
                            <div className="flex flex-col justify-end">
                              <div className="flex items-center justify-between rounded-xl border border-border/80 dark:border-white/10 px-3.5 py-2.5 bg-background/60 dark:bg-[#0B0F0D]">
                                <span className="text-xs font-bold">Martingale</span>
                                <Toggle
                                  size="sm"
                                  on={logic.martingale?.enabled === true}
                                  label="Toggle martingale"
                                  onClick={() =>
                                    updateLogic(activeTab, idx, {
                                      martingale: {
                                        enabled: !(logic.martingale?.enabled === true),
                                        multiplier: logic.martingale?.multiplier ?? 2,
                                        maxSteps: logic.martingale?.maxSteps ?? 3,
                                      },
                                    })
                                  }
                                />
                              </div>
                            </div>
                          </div>

                          {logic.martingale?.enabled && (
                            <div className="mt-3.5 p-3.5 rounded-xl bg-emerald-500/[0.04] border border-emerald-500/20 space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                  <label className={LABEL}>Martingale multiplier</label>
                                  <input
                                    type="number"
                                    min={1.1}
                                    step="0.1"
                                    className={INPUT}
                                    value={logic.martingale.multiplier}
                                    onChange={(e) => updateLogic(activeTab, idx, { martingale: { ...logic.martingale!, multiplier: Number(e.target.value) || 2 } })}
                                  />
                                </div>
                                <div>
                                  <label className={LABEL}>Max loss steps</label>
                                  <input
                                    type="number"
                                    min={1}
                                    max={20}
                                    className={INPUT}
                                    value={logic.martingale.maxSteps}
                                    onChange={(e) =>
                                      updateLogic(activeTab, idx, {
                                        martingale: { ...logic.martingale!, maxSteps: Math.max(1, Math.min(20, Math.floor(Number(e.target.value) || 1))) },
                                      })
                                    }
                                  />
                                </div>
                              </div>
                              {exposure != null && (
                                <p className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                  A full losing streak would put about {money(exposure)} at risk (estimate). Check this against your stop loss.
                                </p>
                              )}
                            </div>
                          )}

                          <p className="text-[11px] text-muted-foreground mt-3 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            Session take profit / stop loss are totals for the whole session — the run stops when combined profit or loss reaches them.
                          </p>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: telemetry + rules ── */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
          <div className={`${CARD} p-5 sm:p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                Live Telemetry
              </h2>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> Auto-refresh 20s
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {(
                [
                  ["Active session", `${state.activeSession ?? "—"}${state.accountMode ? ` (${state.accountMode})` : ""}`, true],
                  ["Runs completed", String(state.runsCompleted ?? 0), false],
                  ["Current logic", state.logicIndex != null ? `#${state.logicIndex + 1}` : "—", false],
                  ["Last ended", state.lastEndReason ? state.lastEndReason.replace(/_/g, " ") : "—", false],
                ] as [string, string, boolean][]
              ).map(([l, v, cap]) => (
                <div key={l} className={`${SUB_CARD} p-3`}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{l}</p>
                  <p className={`font-bold mt-1 truncate ${cap ? "capitalize" : ""}`}>{v}</p>
                </div>
              ))}
            </div>

            {state.activeSession && (
              <div className="mt-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-600 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {state.tradesCompleted ?? 0} trade{state.tradesCompleted === 1 ? "" : "s"} completed in current run
                </span>
              </div>
            )}
          </div>

          <div className={`${CARD} p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-muted-foreground`}>
            <h3 className="text-sm font-bold text-foreground">How Auto Sessions Work</h3>
            {[
              [TrendingUp, <>Each run trades until session take profit or stop loss is hit (or the window closes), then waits 5 minutes before the next run — up to &quot;Times to run per day&quot; times. A &quot;trade&quot; counts each contract that settles at its duration.</>],
              [Bot, <>Launch and completion report images are still generated and sent for every auto session.</>],
              [ShieldCheck, <>While an auto session is running, starting the bot manually from the terminal is blocked. Press Stop in the terminal or disable the session here to take manual control — your manual stake settings are restored automatically when the session ends.</>],
            ].map(([Ico, text], i) => {
              const I = Ico as React.ComponentType<{ className?: string }>;
              return (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <I className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <p className="leading-relaxed">{text as React.ReactNode}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}