"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Send,
  Loader2,
  ChevronDown,
  ChevronUp,
  Play,
  Plus,
  Trash2,
  Image as ImageIcon,
  Type as TypeIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
} from "lucide-react";
import { toast } from "sonner";
import AdminHeader from "@/components/admin-dashboard/AdminHeader";
import AdminSidebar from "@/components/admin-dashboard/AdminSidebar";
import AdminNav from "@/components/admin-dashboard/AdminNav";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Variant {
  id: string;
  body: string;
  enabled: boolean;
  event?: string | null;
}

interface Schedule {
  kind: "daily" | "weekly" | "interval" | "manual";
  time?: string;
  day?: string;
  everyHours?: number;
  jitterMinutes?: number;
  graceMinutes?: number;
}

interface Media {
  mode: "none" | "banner";
  bannerFile?: string | null;
  rotateBanners?: boolean;
}

interface MessageType {
  _id: string;
  key: string;
  title: string;
  description: string;
  category: string;
  enabled: boolean;
  schedule: Schedule;
  timezone?: string | null;
  media: Media;
  footer?: { mode: "global" | "custom" | "none"; url?: string | null };
  dynamic: string;
  rotation: string;
  variants: Variant[];
  autoEvents?: boolean;
  lastSentAt?: string | null;
  lastSentVariantId?: string | null;
  lastTelegramMessageId?: number | null;
  lastError?: string | null;
  sendCount?: number;
  nextSendAt?: string | null;
  updatedAt?: string;
}

interface Settings {
  key: string;
  enabled: boolean;
  timezone: string;
  bannersBaseUrl?: string | null;
  footerEnabled?: boolean;
  footerUrl?: string | null;
  botState?: string | null;
  workerId?: string | null;
  workerUpdatedAt?: string | null;
  updatedAt?: string;
}

interface LogEntry {
  _id: string;
  typeKey: string;
  title: string;
  category: string;
  trigger: string;
  snippet: string;
  via?: string;
  banner?: string;
  telegramMessageId?: number;
  sentAt: string;
  ok: boolean;
}

interface QueueItem {
  _id: string;
  typeKey: string;
  status: string;
  error?: string | null;
  sentAt?: string | null;
  createdAt: string;
}

const BANNERS = Array.from({ length: 8 }, (_, i) => `banner${i + 1}.jfif`);
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const TIMEZONES = [
  "UTC", "Africa/Lagos", "Africa/Accra", "Africa/Nairobi", "Africa/Johannesburg",
  "Africa/Cairo", "Europe/London", "Europe/Paris", "America/New_York",
  "America/Chicago", "America/Los_Angeles", "Asia/Dubai",
];
const CATEGORY_LABELS: Record<string, string> = {
  greeting: "Greetings",
  engagement: "Engagement",
  education: "Education",
  analytics: "Analytics",
  investments: "Investments & Rewards",
  system: "System",
  announcement: "Announcements",
};
const EVENT_OPTIONS = [
  { value: "", label: "Always" },
  { value: "started", label: "Bot started" },
  { value: "resumed", label: "Bot resumed" },
  { value: "paused", label: "Bot paused" },
  { value: "stopped", label: "Bot stopped" },
  { value: "monitoring", label: "Monitoring" },
  { value: "maintenance", label: "Maintenance" },
  { value: "manual", label: "Manual only" },
];

const inputCls =
  "bg-muted/30 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-foreground/50 w-full";
const labelCls = "text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground";

function fmtDate(v?: string | null) {
  if (!v) return "—";
  try {
    return new Date(v).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return v;
  }
}

function newVariantId() {
  return `var-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
function BannerPicker({
  media,
  onChange,
}: {
  media: Media;
  onChange: (m: Media) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {(["none", "banner"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onChange({ ...media, mode })}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-colors ${
              media.mode === mode
                ? "bg-foreground text-background border-foreground"
                : "bg-muted/30 text-muted-foreground border-border hover:border-foreground/40"
            }`}
          >
            {mode === "none" ? <TypeIcon className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
            {mode === "none" ? "Text only" : "With banner"}
          </button>
        ))}
      </div>

      {media.mode === "banner" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={media.rotateBanners !== false}
                onChange={(e) => onChange({ ...media, rotateBanners: e.target.checked })}
                className="accent-foreground"
              />
              Rotate banners randomly
            </label>
          </div>
          {!media.rotateBanners && (
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BANNERS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => onChange({ ...media, bannerFile: b })}
                  className={`rounded-lg overflow-hidden border-2 transition-all ${
                    media.bannerFile === b ? "border-foreground" : "border-border opacity-60 hover:opacity-100"
                  }`}
                  title={b}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/BANNER_IMG/${b}`} alt={b} className="w-full h-12 object-cover" />
                </button>
              ))}
            </div>
          )}
          {media.rotateBanners && (
            <p className="text-[10px] text-muted-foreground">
              Each send picks one of the {BANNERS.length} banners in <code className="font-mono">/BANNER_IMG/</code> at random.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ScheduleEditor({
  schedule,
  onChange,
}: {
  schedule: Schedule;
  onChange: (s: Schedule) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(["daily", "weekly", "interval", "manual"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() =>
              onChange({
                kind,
                time: schedule.time ?? "09:00",
                day: schedule.day ?? "sunday",
                everyHours: schedule.everyHours ?? 12,
                jitterMinutes: schedule.jitterMinutes ?? 0,
              })
            }
            className={`px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-colors ${
              schedule.kind === kind
                ? "bg-foreground text-background border-foreground"
                : "bg-muted/30 text-muted-foreground border-border hover:border-foreground/40"
            }`}
          >
            {kind === "interval" ? "Every X hours" : kind}
          </button>
        ))}
      </div>

      {(schedule.kind === "daily" || schedule.kind === "weekly") && (
        <div className="flex flex-wrap gap-3 items-end">
          {schedule.kind === "weekly" && (
            <div className="flex-1 min-w-[140px]">
              <p className={labelCls}>Day</p>
              <select
                className={inputCls}
                value={schedule.day ?? "sunday"}
                onChange={(e) => onChange({ ...schedule, day: e.target.value })}
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}
          <div className="flex-1 min-w-[140px]">
            <p className={labelCls}>Time</p>
            <input
              type="time"
              className={inputCls}
              value={schedule.time ?? "09:00"}
              onChange={(e) => onChange({ ...schedule, time: e.target.value })}
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <p className={labelCls}>Send window (min)</p>
            <input
              type="number"
              min={5}
              max={720}
              step={5}
              className={inputCls}
              value={schedule.graceMinutes ?? 90}
              onChange={(e) => onChange({ ...schedule, graceMinutes: parseInt(e.target.value) || 90 })}
              title="Only sends within this many minutes after the scheduled time — prevents late catch-up messages"
            />
          </div>
        </div>
      )}

      {schedule.kind === "interval" && (
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[140px]">
            <p className={labelCls}>Every (hours)</p>
            <input
              type="number"
              min={0.5}
              step={0.5}
              className={inputCls}
              value={schedule.everyHours ?? 12}
              onChange={(e) => onChange({ ...schedule, everyHours: parseFloat(e.target.value) || 12 })}
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <p className={labelCls}>Random spread (± min)</p>
            <input
              type="number"
              min={0}
              step={15}
              className={inputCls}
              value={schedule.jitterMinutes ?? 0}
              onChange={(e) => onChange({ ...schedule, jitterMinutes: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>
      )}

      {schedule.kind === "manual" && (
        <p className="text-[10px] text-muted-foreground">
          Never auto-sends. Only fires via the Send button, bot events, or announcements you trigger manually.
        </p>
      )}
    </div>
  );
}

function VariantsEditor({
  variants,
  onChange,
  showEvents,
}: {
  variants: Variant[];
  onChange: (v: Variant[]) => void;
  showEvents?: boolean;
}) {
  const update = (id: string, patch: Partial<Variant>) =>
    onChange(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  return (
    <div className="space-y-3">
      {variants.map((v, i) => (
        <div key={v.id} className="bg-muted/20 border border-border rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
              #{i + 1}
            </span>
            <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground cursor-pointer ml-auto">
              <input
                type="checkbox"
                checked={v.enabled}
                onChange={(e) => update(v.id, { enabled: e.target.checked })}
                className="accent-foreground"
              />
              Enabled
            </label>
            {showEvents && (
              <select
                className="bg-muted/30 border border-border rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider"
                value={v.event ?? ""}
                onChange={(e) => update(v.id, { event: e.target.value || null })}
                title="Which bot event triggers this variant"
              >
                {EVENT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => onChange(variants.filter((x) => x.id !== v.id))}
              className="text-red-400 hover:text-red-300 p-1"
              title="Delete variant"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <textarea
            className={`${inputCls} min-h-[120px] font-mono text-[11px] leading-relaxed`}
            value={v.body}
            onChange={(e) => update(v.id, { body: e.target.value })}
            placeholder="Message text... Use {{date}}, {{totalTrades}}, {{wins}}, {{losses}}, {{winRate}}, {{grossProfit}}, {{grossLoss}}, {{netProfitLoss}}, {{markets}} for analytics types."
          />
          <p className="text-[9px] text-muted-foreground">{v.body.length}/4000 chars</p>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([...variants, { id: newVariantId(), body: "", enabled: true, event: null }])
        }
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-foreground text-[10px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors"
      >
        <Plus className="w-3.5 h-3.5" /> Add message variant
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Message type card
// ---------------------------------------------------------------------------
function MessageCard({
  type,
  globalTz,
  masterOn,
  onChanged,
}: {
  type: MessageType;
  globalTz: string;
  masterOn: boolean;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MessageType>(type);
  const [saving, setSaving] = useState(false);
  const [demoing, setDemoing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [syncedStamp, setSyncedStamp] = useState(`${type._id}:${type.updatedAt ?? ""}`);

  // Re-sync the draft when the server copy changes (render-time adjustment,
  // the React-sanctioned alternative to setState-in-effect).
  const stamp = `${type._id}:${type.updatedAt ?? ""}`;
  if (stamp !== syncedStamp) {
    setSyncedStamp(stamp);
    // Don't clobber in-progress edits — only resync a clean draft.
    if (!dirty) {
      setDraft(type);
      setDirty(false);
    }
  }

  const patch = (p: Partial<MessageType>) => {
    setDraft((d) => ({ ...d, ...p }));
    setDirty(true);
  };

  const save = async (): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tg-messages/${draft.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: draft.enabled,
          title: draft.title,
          description: draft.description,
          schedule: draft.schedule,
          media: draft.media,
          footer: draft.footer ?? { mode: "global" },
          dynamic: draft.dynamic,
          rotation: draft.rotation,
          variants: draft.variants,
          autoEvents: draft.autoEvents,
          timezone: draft.timezone ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to save");
        return false;
      }
      toast.success(`${draft.title} saved`);
      setDirty(false);
      onChanged();
      return true;
    } catch {
      toast.error("Failed to save");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async () => {
    const next = !draft.enabled;
    setDraft((d) => ({ ...d, enabled: next }));
    try {
      const res = await fetch(`/api/admin/tg-messages/${draft.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setDraft((d) => ({ ...d, enabled: !next }));
        toast.error(data.error || "Failed to update");
        return;
      }
      toast.success(`${draft.title} ${next ? "enabled" : "disabled"}`);
      onChanged();
    } catch {
      setDraft((d) => ({ ...d, enabled: !next }));
      toast.error("Failed to update");
    }
  };

  const sendDemo = async () => {
    if (!draft.enabled) {
      toast.error("This message type is disabled — enable it before sending");
      return;
    }
    if (!masterOn) {
      toast.error("Scheduler master switch is OFF — turn it on in settings first");
      return;
    }
    // Persist pending edits first so the demo reflects what's on screen.
    if (dirty && !(await save())) return;
    setDemoing(true);
    try {
      const res = await fetch(`/api/admin/tg-messages/${draft.key}/send`, { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to queue demo send");
        return;
      }
      toast.success("Sent to Telegram queue — delivering within ~30s", { duration: 5000 });
      // Poll the queue/log briefly so the admin sees the delivery result.
      const queueId = data.queueId;
      for (let i = 0; i < 15; i++) {
        await new Promise((r) => setTimeout(r, 4000));
        try {
          const lr = await fetch("/api/admin/tg-messages/log?limit=10");
          const ld = await lr.json();
          const item = (ld.queue || []).find((q: QueueItem) => q._id === queueId);
          if (item && item.status === "sent") {
            toast.success("Delivered to Telegram channel");
            onChanged();
            return;
          }
          if (item && item.status === "failed") {
            toast.error(`Delivery failed: ${item.error || "unknown error"}`);
            onChanged();
            return;
          }
        } catch {
          // keep polling
        }
      }
      toast.info("Still queued — check send history below");
    } catch {
      toast.error("Failed to send demo");
    } finally {
      setDemoing(false);
    }
  };

  const enabledVariants = draft.variants.filter((v) => v.enabled && v.body.trim());
  const scheduleLabel =
    draft.schedule.kind === "manual"
      ? "Manual only"
      : draft.schedule.kind === "interval"
        ? `Every ${draft.schedule.everyHours}h${(draft.schedule.jitterMinutes ?? 0) > 0 ? ` ±${draft.schedule.jitterMinutes}m` : ""}`
        : draft.schedule.kind === "weekly"
          ? `Weekly ${draft.schedule.day} ${draft.schedule.time}`
          : `Daily ${draft.schedule.time}`;

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
      {/* Card header */}
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-black uppercase tracking-tight">{draft.title}</h3>
            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border bg-secondary text-muted-foreground border-border">
              {draft.key}
            </span>
            {draft.dynamic !== "none" && (
              <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border bg-blue-500/15 text-blue-400 border-blue-500/30">
                live data
              </span>
            )}
            {draft.autoEvents && (
              <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border bg-purple-500/15 text-purple-400 border-purple-500/30">
                auto events
              </span>
            )}
            {draft.media?.mode === "banner" && (
              <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border bg-cyan-500/15 text-cyan-400 border-cyan-500/30">
                image
              </span>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">{draft.description}</p>
          <p className="text-[9px] text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {scheduleLabel} • {enabledVariants.length} variant{enabledVariants.length === 1 ? "" : "s"} • sent {draft.sendCount ?? 0}×
            {draft.lastSentAt && <> • last {fmtDate(draft.lastSentAt)}</>}
            {draft.nextSendAt && draft.schedule.kind !== "manual" && <> • next {fmtDate(draft.nextSendAt)}</>}
          </p>
          {draft.lastError && (
            <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {draft.lastError}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleEnabled}
            className={`px-3 py-2 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-colors ${
              draft.enabled
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                : "bg-muted/30 text-muted-foreground border-border"
            }`}
          >
            {draft.enabled ? "Enabled" : "Disabled"}
          </button>
          <button
            type="button"
            onClick={sendDemo}
            disabled={demoing || enabledVariants.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-foreground/90 transition-colors disabled:opacity-50"
            title="Send this message to the Telegram channel now"
          >
            {demoing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            Live Demo
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-secondary text-foreground text-[10px] font-black uppercase tracking-widest"
          >
            {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {open ? "Close" : "Configure"}
          </button>
        </div>
      </div>

      {/* Expanded editor */}
      {open && (
        <div className="border-t border-border px-5 py-5 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <p className={labelCls}>Title</p>
              <input className={inputCls} value={draft.title} onChange={(e) => patch({ title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <p className={labelCls}>Timezone override (optional)</p>
              <select
                className={inputCls}
                value={draft.timezone ?? ""}
                onChange={(e) => patch({ timezone: e.target.value || null })}
              >
                <option value="">Use global ({globalTz})</option>
                {TIMEZONES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <p className={labelCls}>Schedule</p>
              <ScheduleEditor schedule={draft.schedule} onChange={(s) => patch({ schedule: s })} />
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <p className={labelCls}>Media</p>
                <BannerPicker media={draft.media ?? { mode: "none" }} onChange={(m) => patch({ media: m })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <p className={labelCls}>Rotation</p>
                  <select
                    className={inputCls}
                    value={draft.rotation}
                    onChange={(e) => patch({ rotation: e.target.value })}
                  >
                    <option value="sequential">Sequential</option>
                    <option value="random">Random</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <p className={labelCls}>Data source</p>
                  <select
                    className={inputCls}
                    value={draft.dynamic}
                    onChange={(e) => patch({ dynamic: e.target.value })}
                    disabled={draft.category !== "analytics"}
                  >
                    <option value="none">Static text</option>
                    <option value="daily_trades">Today&apos;s trades</option>
                    <option value="weekly_trades">Weekly trades</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.autoEvents === true}
                  onChange={(e) => patch({ autoEvents: e.target.checked })}
                  className="accent-foreground"
                />
                Auto-send on bot status changes
              </label>
              <div className="space-y-2">
                <p className={labelCls}>Footer link</p>
                <div className="flex flex-col gap-2">
                  <select
                    className={inputCls}
                    value={draft.footer?.mode ?? "global"}
                    onChange={(e) =>
                      patch({
                        footer: {
                          mode: e.target.value as "global" | "custom" | "none",
                          url: draft.footer?.url ?? null,
                        },
                      })
                    }
                  >
                    <option value="global">Use global footer (settings)</option>
                    <option value="custom">Custom URL for this type</option>
                    <option value="none">No footer link</option>
                  </select>
                  {draft.footer?.mode === "custom" && (
                    <input
                      className={inputCls}
                      value={draft.footer?.url ?? ""}
                      onChange={(e) =>
                        patch({ footer: { mode: "custom", url: e.target.value } })
                      }
                      placeholder="https://securerise.vercel.app/..."
                    />
                  )}
                  {draft.footer?.mode === "global" && (
                    <p className="text-[9px] text-muted-foreground">
                      Appends the global footer URL to every send (toggleable in settings above).
                    </p>
                  )}
                </div>
              </div>
              {draft.autoEvents && (
                <p className="text-[9px] text-muted-foreground">
                  When the trading bot starts, pauses, resumes or stops, the matching variant below fires automatically — on top of any schedule.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <p className={labelCls}>
              Message variants ({enabledVariants.length} enabled)
              {draft.autoEvents && (
                <span className="normal-case font-bold text-muted-foreground"> — set an event per variant to control when it fires</span>
              )}
            </p>
            <VariantsEditor
              variants={draft.variants}
              onChange={(v) => patch({ variants: v })}
              showEvents={draft.autoEvents === true}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={save}
              disabled={saving || !dirty}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-foreground/90 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              {dirty ? "Save changes" : "Saved"}
            </button>
            {dirty && <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Unsaved changes</span>}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function TelegramMessagesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [types, setTypes] = useState<MessageType[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [pendingQueue, setPendingQueue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [tz, setTz] = useState("Africa/Lagos");
  const [masterEnabled, setMasterEnabled] = useState(true);
  const [baseUrl, setBaseUrl] = useState("");
  const [footerOn, setFooterOn] = useState(true);
  const [footerUrl, setFooterUrl] = useState("https://securerise.vercel.app");
  const [showLog, setShowLog] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [logLoading, setLogLoading] = useState(false);

  const [workerOnline, setWorkerOnline] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tg-messages");
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to load message settings");
        return;
      }
      setTypes(data.types || []);
      setSettings(data.settings || null);
      setPendingQueue(data.pendingQueue || 0);
      if (data.settings) {
        setTz(data.settings.timezone || "Africa/Lagos");
        setMasterEnabled(data.settings.enabled !== false);
        setBaseUrl(data.settings.bannersBaseUrl || "");
        setFooterOn(data.settings.footerEnabled !== false);
        setFooterUrl(data.settings.footerUrl || "https://securerise.vercel.app");
        const fresh =
          !!data.settings.workerUpdatedAt &&
          Date.now() - new Date(data.settings.workerUpdatedAt).getTime() < 120000;
        setWorkerOnline(fresh);
      } else {
        setWorkerOnline(false);
      }
    } catch {
      toast.error("Failed to load message settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t0 = setTimeout(() => void fetchAll(), 0);
    const t = setInterval(fetchAll, 30000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, [fetchAll]);

  const fetchLog = async () => {
    setLogLoading(true);
    try {
      const res = await fetch("/api/admin/tg-messages/log?limit=30");
      const data = await res.json();
      if (data.success) setLog(data.log || []);
    } catch {
      toast.error("Failed to load send history");
    } finally {
      setLogLoading(false);
    }
  };

  useEffect(() => {
    if (!showLog) return;
    const t = setTimeout(() => void fetchLog(), 0);
    return () => clearTimeout(t);
  }, [showLog]);

  const toggleMaster = async () => {
    const next = !masterEnabled;
    setMasterEnabled(next);
    try {
      const res = await fetch("/api/admin/tg-messages/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMasterEnabled(!next);
        toast.error(data.error || "Failed to update master switch");
        return;
      }
      toast.success(next ? "All schedules enabled" : "All schedules paused");
      fetchAll();
    } catch {
      setMasterEnabled(!next);
      toast.error("Failed to update master switch");
    }
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/tg-messages/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: masterEnabled, timezone: tz, bannersBaseUrl: baseUrl, footerEnabled: footerOn, footerUrl }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to save settings");
        return;
      }
      toast.success("Scheduler settings saved");
      fetchAll();
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const grouped = types.reduce<Record<string, MessageType[]>>((acc, t) => {
    (acc[t.category] ||= []).push(t);
    return acc;
  }, {});

  const categoryOrder = ["greeting", "engagement", "education", "analytics", "investments", "system", "announcement"];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-25">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none flex items-center gap-4">
                Telegram Messages
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 mt-1">
                <Send className="w-3 h-3 text-primary" />
                Scheduled channel messages — greetings, tips, analytics and announcements
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-widest ${
                  workerOnline
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                    : "bg-red-500/15 text-red-400 border-red-500/30"
                }`}
              >
                {workerOnline ? "Scheduler online" : "Scheduler offline"}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-widest bg-secondary text-muted-foreground border-border">
                {pendingQueue} queued
              </span>
            </div>
          </div>

          {/* Global settings */}
          <div className="bg-card border border-border rounded-2xl p-5 mb-8 shadow-sm">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[160px] space-y-1.5">
                <p className={labelCls}>Master switch</p>
                <button
                  type="button"
                  onClick={toggleMaster}
                  className={`px-4 py-2 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-colors ${
                    masterEnabled
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : "bg-red-500/15 text-red-400 border-red-500/30"
                  }`}
                >
                  {masterEnabled ? "All schedules ON" : "All schedules OFF"}
                </button>
              </div>
              <div className="flex-1 min-w-[180px] space-y-1.5">
                <p className={labelCls}>Timezone</p>
                <select className={inputCls} value={tz} onChange={(e) => setTz(e.target.value)}>
                  {TIMEZONES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-[220px] space-y-1.5">
                <p className={labelCls}>Banners base URL (optional override)</p>
                <input
                  className={inputCls}
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://securerise.vercel.app"
                />
              </div>
              <div className="flex-1 min-w-[200px] space-y-1.5">
                <p className={labelCls}>Footer link (all messages)</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFooterOn((v) => !v)}
                    className={`px-3 py-2 rounded-lg border text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${
                      footerOn
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-muted/30 text-muted-foreground border-border"
                    }`}
                  >
                    {footerOn ? "ON" : "OFF"}
                  </button>
                  <input
                    className={inputCls}
                    value={footerUrl}
                    onChange={(e) => setFooterUrl(e.target.value)}
                    placeholder="https://securerise.vercel.app"
                    disabled={!footerOn}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={saveSettings}
                disabled={savingSettings}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-foreground/90 transition-colors disabled:opacity-50"
              >
                {savingSettings ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Save settings
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-3">
              Banner images are served from <code className="font-mono">/BANNER_IMG/banner1–8.jfif</code> — no image generation involved.
              {settings?.workerId && <> Worker: <code className="font-mono">{settings.workerId}</code></>}
            </p>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
            </div>
          ) : (
            categoryOrder.map((cat) => {
              const items = grouped[cat];
              if (!items?.length) return null;
              return (
                <section key={cat} className="mb-10">
                  <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground mb-4">
                    {CATEGORY_LABELS[cat] ?? cat}
                  </h2>
                  <div className="space-y-4">
                    {items.map((t) => (
                      <MessageCard key={t._id} type={t} globalTz={tz} masterOn={masterEnabled} onChanged={fetchAll} />
                    ))}
                  </div>
                </section>
              );
            })
          )}

          {/* Send history */}
          <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setShowLog((v) => !v)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-black uppercase tracking-tight">
                <History className="w-4 h-4 text-primary" /> Send history
              </span>
              {showLog ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showLog && (
              <div className="border-t border-border">
                {logLoading ? (
                  <div className="py-10 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto text-muted-foreground" /></div>
                ) : log.length === 0 ? (
                  <p className="px-5 py-10 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    No messages sent yet
                  </p>
                ) : (
                  <div className="divide-y divide-border/50">
                    {log.map((entry) => (
                      <div key={entry._id} className="px-5 py-3 flex flex-wrap items-center gap-3">
                        {entry.ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-[200px]">
                          <p className="text-xs font-black uppercase tracking-tight">{entry.title}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{entry.snippet}</p>
                        </div>
                        <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border bg-secondary text-muted-foreground border-border">
                          {entry.trigger}
                        </span>
                        {entry.via === "photo" && (
                          <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border bg-cyan-500/15 text-cyan-400 border-cyan-500/30">
                            {entry.banner}
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{fmtDate(entry.sentAt)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
        <AdminNav />
      </div>
    </div>
  );
}
