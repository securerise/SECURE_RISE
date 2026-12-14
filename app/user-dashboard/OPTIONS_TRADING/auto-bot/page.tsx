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
  Zap,
} from "lucide-react";

// ─── DESIGN TOKENS (same family as other dashboard pages) ───────────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const INPUT =
  "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/10 dark:bg-white/[0.04]";

const LABEL = "block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1";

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

const SESSION_META = {
  morning: { label: "Morning Session", icon: Sun, hint: "e.g. 06:00 – 11:00" },
  afternoon: { label: "Afternoon Session", icon: Sunset, hint: "e.g. 12:00 – 17:00" },
  night: { label: "Night Session", icon: Moon, hint: "e.g. 18:00 – 23:00 (overnight windows like 18:00 – 06:00 work too)" },
} as const;

const TIMEZONES = [
  "UTC",
  "Africa/Lagos",
  "Africa/Johannesburg",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Dubai",
];

function emptyLogic(): StakeLogic {
  return {
    stakeAmount: 1,
    maxOpenContracts: 1,
    martingale: { enabled: false, multiplier: 2, maxSteps: 3 },
  };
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

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function AutoBotPage() {
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const [liveBot, setLiveBot] = useState<ApiResponse["liveBot"]>(null);
  const [config, setConfig] = useState<AutoConfig>(defaultConfig());
  const [state, setState] = useState<AutoState>({});
  const [saving, setSaving] = useState(false);
  const dirtyRef = useRef(false);
  const markDirty = () => {
    dirtyRef.current = true;
  };
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    morning: true,
    afternoon: false,
    night: false,
  });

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
        if (!dirtyRef.current) {
          const cfg = normalizeConfig(data.config);
          setConfig(cfg);
        }
        setState((data.config as AutoConfig | null)?.state ?? {});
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
      dirtyRef.current = false;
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
      dirtyRef.current = false;
      setState(data.config?.state ?? {});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reset");
    } finally {
      setSaving(false);
    }
  };

  const updateSession = (key: keyof AutoConfig["sessions"], patch: Partial<SessionCfg>) => {
    markDirty();
    setConfig((c) => ({ ...c, sessions: { ...c.sessions, [key]: { ...c.sessions[key], ...patch } } }));
  };

  const updateLogic = (sessKey: keyof AutoConfig["sessions"], idx: number, patch: Partial<StakeLogic>) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      const logics = sess.stakeLogics.map((l, i) => (i === idx ? { ...l, ...patch } : l));
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: logics } } };
    });
  };

  const addLogic = (sessKey: keyof AutoConfig["sessions"]) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      if (sess.stakeLogics.length >= 10) return c;
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: [...sess.stakeLogics, emptyLogic()] } } };
    });
  };

  const removeLogic = (sessKey: keyof AutoConfig["sessions"], idx: number) => {
    markDirty();
    setConfig((c) => {
      const sess = c.sessions[sessKey];
      const logics = sess.stakeLogics.filter((_, i) => i !== idx);
      return { ...c, sessions: { ...c.sessions, [sessKey]: { ...sess, stakeLogics: logics.length ? logics : [emptyLogic()] } } };
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  // ── Locked state: no active live bot subscription ──
  if (!eligible) {
    return (
      <div className="max-w-2xl mx-auto py-10 px-4">
        <div className={`${CARD} p-8 text-center`}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
            <Crown className="w-7 h-7 text-amber-500" />
          </div>
          <h1 className="text-xl font-bold mb-2">Auto Bot Configuration</h1>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Scheduled auto-trading sessions are available exclusively for owners of a{" "}
            <span className="font-semibold text-foreground">Live Trading Bot</span> ($500 / $1,000 plans).
            Demo accounts trade manually from the terminal.
          </p>
          {liveBot?.expiresAt && new Date(liveBot.expiresAt) <= new Date() && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mb-4">
              Your live bot subscription expired on {new Date(liveBot.expiresAt).toLocaleDateString()}.
            </p>
          )}
          <Link
            href="/user-dashboard/OPTIONS_TRADING/bot"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
          >
            <Bot className="w-4 h-4" /> Get a Live Trading Bot
          </Link>
        </div>
      </div>
    );
  }

  const anySessionEnabled = Object.values(config.sessions).some((s) => s.enabled);

  // Per-session execution progress for today, derived from state.sessionKey
  // (format: "<name>:<date>:<mode>").
  const sessionProgress = (key: keyof AutoConfig["sessions"]): string | null => {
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
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Zap className="w-6 h-6 text-emerald-500" /> Auto Bot Configuration
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Schedule when your live bot trades. Set stake, take profit and stop loss per session —
            the bot rotates through your stake logics after every settled trade.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={resetProgress}
            disabled={saving || !!state.activeSession}
            className="inline-flex items-center gap-2 rounded-xl border border-border dark:border-white/10 text-sm font-semibold px-4 py-2.5 hover:bg-muted/50 dark:hover:bg-white/[0.06] disabled:opacity-40 transition-colors"
            title="Clear today's completed session progress so sessions can run again"
          >
            Reset progress
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save configuration
          </button>
        </div>
      </div>

      {/* Master switch + timezone */}
      <div className={`${CARD} p-5 flex flex-col sm:flex-row sm:items-center gap-4`}>
        <button
          onClick={() => {
            markDirty();
            setConfig((c) => ({ ...c, enabled: !c.enabled }));
          }}
          className={`relative w-14 h-8 rounded-full transition-colors ${config.enabled ? "bg-emerald-500" : "bg-muted"}`}
          aria-pressed={config.enabled}
        >
          <span
            className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${config.enabled ? "left-7" : "left-1"}`}
          />
        </button>
        <div className="flex-1">
          <p className="text-sm font-semibold">Auto bot {config.enabled ? "ON" : "OFF"}</p>
          <p className="text-xs text-muted-foreground">
            {config.enabled
              ? "The bot will start sessions automatically inside each enabled window."
              : "Sessions are saved but the bot will not trade until this is ON."}
          </p>
        </div>
        <div className="sm:w-56">
          <label className={LABEL}>Timezone</label>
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
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz} />
            ))}
          </datalist>
        </div>
      </div>

      {!config.enabled && anySessionEnabled && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          Auto bot is OFF — your session schedules are saved but nothing will trade until you enable it and save.
        </div>
      )}

      {/* Live session status */}
      {(state.activeSession || state.lastEndReason) && (
        <div className={`${CARD} p-5`}>
          <h2 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-500" /> Session status
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Active session</p>
              <p className="font-semibold capitalize">
                {state.activeSession ?? "—"}
                {state.accountMode ? ` (${state.accountMode})` : ""}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Runs completed</p>
              <p className="font-semibold">{state.runsCompleted ?? 0}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Current logic</p>
              <p className="font-semibold">{state.logicIndex != null ? `#${state.logicIndex + 1}` : "—"}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Last ended</p>
              <p className="font-semibold">
                {state.lastEndReason ? state.lastEndReason.replace(/_/g, " ") : "—"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Session cards */}
      {(Object.keys(SESSION_META) as (keyof typeof SESSION_META)[]).map((key) => {
        const meta = SESSION_META[key];
        const sess = config.sessions[key];
        const Icon = meta.icon;
        const open = expanded[key];
        return (
          <div key={key} className={CARD}>
            <button
              className="w-full flex items-center gap-3 p-5 text-left"
              onClick={() => setExpanded((e) => ({ ...e, [key]: !e[key] }))}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex-1">
                <p className="font-bold">{meta.label}</p>
                <p className="text-xs text-muted-foreground">
                  {sess.enabled
                    ? `${sess.start} – ${sess.end} UTC · ${sess.accountMode === "demo" ? "Demo" : "Real"} · runs up to ${sess.maxRuns}× per day · ${sess.stakeLogics.length} stake logic${sess.stakeLogics.length === 1 ? "" : "s"}`
                    : "Disabled"}
                </p>
                {sessionProgress(key) && (
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300 mt-0.5">
                    {sessionProgress(key)}
                  </p>
                )}
              </div>
              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                  sess.enabled
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                    : "bg-muted text-muted-foreground border-border"
                }`}
              >
                {sess.enabled ? "ON" : "OFF"}
              </span>
            </button>

            {open && (
              <div className="px-5 pb-5 pt-1 border-t border-border/60 dark:border-white/5 space-y-5">
                <div className="flex items-center gap-3 pt-4">
                  <button
                    onClick={() => updateSession(key, { enabled: !sess.enabled })}
                    className={`relative w-12 h-7 rounded-full transition-colors ${sess.enabled ? "bg-emerald-500" : "bg-muted"}`}
                    aria-pressed={sess.enabled}
                  >
                    <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${sess.enabled ? "left-6" : "left-1"}`} />
                  </button>
                  <span className="text-sm font-medium">Enable {meta.label.toLowerCase()}</span>
                </div>

                {/* Real / Demo account toggle */}
                <div>
                  <label className={LABEL}>Account type</label>
                  <div className="inline-flex items-center rounded-full border border-border bg-muted/40 p-1 dark:border-white/10 dark:bg-white/[0.04]">
                    {(["live", "demo"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => updateSession(key, { accountMode: mode })}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-all border ${
                          sess.accountMode === mode
                            ? mode === "live"
                              ? "bg-emerald-600 text-white border-emerald-500"
                              : "bg-sky-600 text-white border-sky-500"
                            : "text-muted-foreground border-transparent hover:text-foreground"
                        }`}
                      >
                        {mode === "live" ? "Real account" : "Demo account"}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    {sess.accountMode === "demo"
                      ? "Trades on your demo balance — requires demo bot activated. No real money at risk."
                      : "Trades on your live balance with real money."}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={LABEL}>Start time</label>
                    <input type="time" className={INPUT} value={sess.start} onChange={(e) => updateSession(key, { start: e.target.value })} />
                  </div>
                  <div>
                    <label className={LABEL}>End time</label>
                    <input type="time" className={INPUT} value={sess.end} onChange={(e) => updateSession(key, { end: e.target.value })} />
                  </div>
                  <div>
                    <label className={LABEL}>Times to run per day</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      className={INPUT}
                      value={sess.maxRuns || ""}
                      placeholder="e.g. 5"
                      onChange={(e) => updateSession(key, { maxRuns: Math.max(1, Math.min(50, Math.floor(Number(e.target.value) || 1))) })}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground -mt-2">{meta.hint}</p>

                {/* Stake logics */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className={LABEL + " mb-0"}>Stake logics — rotated after every settled trade</label>
                    <button
                      onClick={() => addLogic(key)}
                      disabled={sess.stakeLogics.length >= 10}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300 hover:underline disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add logic
                    </button>
                  </div>
                  <div className="space-y-3">
                    {sess.stakeLogics.map((logic, idx) => (
                      <div key={idx} className="rounded-2xl border border-border dark:border-white/10 bg-muted/30 dark:bg-white/[0.03] p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold text-muted-foreground">Logic #{idx + 1}</span>
                          <button
                            onClick={() => removeLogic(key, idx)}
                            className="text-muted-foreground hover:text-red-500 transition-colors"
                            aria-label="Remove logic"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          <div>
                            <label className={LABEL}>Stake ($)</label>
                            <input
                              type="number"
                              min={0.01}
                              step="0.01"
                              className={INPUT}
                              value={logic.stakeAmount ?? ""}
                              onChange={(e) => updateLogic(key, idx, { stakeAmount: Number(e.target.value) || 0 })}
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
                              onChange={(e) =>
                                updateLogic(key, idx, { takeProfit: e.target.value === "" ? undefined : Number(e.target.value) })
                              }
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
                              onChange={(e) =>
                                updateLogic(key, idx, { stopLoss: e.target.value === "" ? undefined : Number(e.target.value) })
                              }
                            />
                          </div>
                          <div>
                            <label className={LABEL}>Max open</label>
                            <input
                              type="number"
                              min={1}
                              max={10}
                              className={INPUT}
                              value={logic.maxOpenContracts ?? 1}
                              onChange={(e) => updateLogic(key, idx, { maxOpenContracts: Math.max(1, Math.floor(Number(e.target.value) || 1)) })}
                            />
                          </div>
                          <div>
                            <label className={LABEL}>Duration (s)</label>
                            <input
                              type="number"
                              min={5}
                              className={INPUT}
                              value={logic.durationSec ?? ""}
                              placeholder="Default"
                              onChange={(e) =>
                                updateLogic(key, idx, { durationSec: e.target.value === "" ? undefined : Math.floor(Number(e.target.value)) })
                              }
                            />
                          </div>
                        </div>
                        {/* Martingale */}
                        <div className="mt-3 pt-3 border-t border-border/60 dark:border-white/5">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() =>
                                updateLogic(key, idx, {
                                  martingale: {
                                    enabled: !(logic.martingale?.enabled === true),
                                    multiplier: logic.martingale?.multiplier ?? 2,
                                    maxSteps: logic.martingale?.maxSteps ?? 3,
                                  },
                                })
                              }
                              className={`relative w-11 h-6 rounded-full transition-colors ${logic.martingale?.enabled ? "bg-emerald-500" : "bg-muted"}`}
                              aria-pressed={logic.martingale?.enabled === true}
                            >
                              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${logic.martingale?.enabled ? "left-[22px]" : "left-0.5"}`} />
                            </button>
                            <span className="text-xs font-bold">Martingale</span>
                          </div>
                          {logic.martingale?.enabled && (
                            <div className="grid grid-cols-2 gap-3 mt-3">
                              <div>
                                <label className={LABEL}>Multiplier</label>
                                <input
                                  type="number"
                                  min={1.1}
                                  step="0.1"
                                  className={INPUT}
                                  value={logic.martingale.multiplier}
                                  onChange={(e) =>
                                    updateLogic(key, idx, {
                                      martingale: { ...logic.martingale!, multiplier: Number(e.target.value) || 2 },
                                    })
                                  }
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
                                    updateLogic(key, idx, {
                                      martingale: { ...logic.martingale!, maxSteps: Math.max(1, Math.min(20, Math.floor(Number(e.target.value) || 1))) },
                                    })
                                  }
                                />
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          Session take profit / stop loss are totals for the whole session — the run stops when combined profit or loss reaches them.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Info footer */}
      <div className={`${CARD} p-5 text-sm text-muted-foreground space-y-2`}>
        <p className="flex items-start gap-2">
          <TrendingUp className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
          Each run trades until session take profit or stop loss is hit (or the window closes), then waits 5 minutes before the next run — up to &quot;Times to run per day&quot; times. A &quot;trade&quot; counts each contract that settles at its duration.
        </p>
        <p className="flex items-start gap-2">
          <Bot className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
          Launch and completion report images are still generated and sent for every auto session.
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
          While an auto session is running, starting the bot manually from the terminal is blocked. Press Stop in the terminal or disable the session here to take manual control — your manual stake settings are restored automatically when the session ends.
        </p>
      </div>
    </div>
  );
}
