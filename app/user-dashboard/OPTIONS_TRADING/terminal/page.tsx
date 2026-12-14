"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTheme } from "@/components/custom-theme-provider";
import {
  Home,
  FileText,
  Globe,
  Moon,
  Sun,
  LayoutDashboard,
  ChevronDown,
  ChartColumn,
  Play,
  Pause,
  Download,
  Minus,
  Plus,
  Crosshair,
  Check,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Bot,
  SlidersHorizontal,
  Image as ImageIcon,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black cards + dark-green glow from the top edge) ────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Same green-recoloured exchange mark used on the dashboard "Capital Protection" card.
function ExchangeMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/exchange.webp"
      alt=""
      aria-hidden
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
      className={`select-none object-contain ${className}`}
      style={{
        filter:
          "hue-rotate(135deg) saturate(1.15) brightness(1.05) drop-shadow(0 0 10px rgba(16,185,129,0.35))",
      }}
    />
  );
}

const PRIMARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-emerald-400/30 " +
  "bg-[#0d3b2e] text-emerald-100 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98]";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08]";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── MARKET / BOT TYPES (data comes from authenticated API routes) ──────────
type Market = { symbol: string; name: string; badge: string; pending?: boolean };

const marketBadge = (displayName: string, symbol: string) => {
  const m = displayName.match(/\d+/);
  return m ? m[0] : symbol.replace(/[^0-9]/g, "") || symbol;
};

// ─── TYPES ───────────────────────────────────────────────────────────────────
type Tick = { t: number; p: number };

type Trade = {
  id: string;
  symbol: string;
  side: "rise" | "fall";
  entry: number;
  exit?: number;
  stake: number;
  payout?: number;
  profit?: number;
  status: "open" | "won" | "lost";
  openedAt: number;
  closedAt?: number;
  marketOutcome?: "won" | "lost";
  biasedApplied?: boolean;
  realExit?: number;
  expiresAt?: number;
  durationSec?: number;
};

type JournalEntry = {
  id: string;
  time: number;
  msg: string;
  kind: "info" | "win" | "loss";
};

type BotApiTransaction = {
  id: string;
  instrument: string;
  contractType?: string;
  direction?: string;
  stake: number;
  entryPrice: number;
  entryEpochMs?: number;
  exitPrice?: number | null;
  realExitPrice?: number | null;
  marketOutcome?: string;
  biasedApplied?: boolean;
  exitEpochMs?: number | null;
  expiresAtEpochMs?: number | null;
  duration?: number;
  potentialPayout?: number;
  actualPayout?: number | null;
  profitLoss?: number | null;
  outcome?: string;
  status: string;
  createdAt: string;
  settledAt?: string | null;
};

type BotStatusResponse = {
  success: boolean;
  data?: {
    balances: { account: number; demo: number; live: number };
    demoActivated: boolean;
    config: { status?: string; stakeAmount?: number; botRunId?: string } | null;
    worker?: { alive?: boolean; derivConnected?: boolean | null };
  };
};

type ChartType = "area" | "line";

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n: number, d = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtTime = (ms: number) => new Date(ms).toISOString().slice(11, 19);
const fmtDateTime = (ms: number) => {
  const iso = new Date(ms).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)}`;
};

const txToTrade = (t: BotApiTransaction): Trade => {
  const side: "rise" | "fall" =
    (t.direction ?? t.contractType ?? "rise").toLowerCase() === "fall" ? "fall" : "rise";
  const status: Trade["status"] =
    t.status === "open" ? "open" : t.outcome === "won" ? "won" : "lost";
  const openedAt = t.entryEpochMs ?? new Date(t.createdAt).getTime();
  return {
    id: t.id,
    symbol: t.instrument,
    side,
    entry: t.entryPrice,
    exit: t.exitPrice ?? undefined,
    stake: t.stake,
    payout: status === "won" ? (t.actualPayout ?? t.potentialPayout) : status === "open" ? undefined : 0,
    profit: status === "open" ? undefined : (t.profitLoss ?? undefined),
    status,
    openedAt,
    closedAt: t.settledAt ? new Date(t.settledAt).getTime() : undefined,
    marketOutcome:
      t.marketOutcome === "won" || t.marketOutcome === "lost" ? t.marketOutcome : undefined,
    biasedApplied: t.biasedApplied === true,
    realExit: t.realExitPrice ?? undefined,
    expiresAt: t.expiresAtEpochMs ?? undefined,
    durationSec: t.duration,
  };
};

// Module-level lookup populated once instruments load (used by TradeRow too)
let MARKET_LOOKUP: Record<string, Market> = {};
const marketOf = (symbol: string): Market =>
  MARKET_LOOKUP[symbol] ?? { symbol, name: symbol, badge: symbol };

const activityToJournal = (e: {
  createdAt?: string;
  kind?: string;
  message?: string;
}): JournalEntry | null => {
  if (!e.createdAt || !e.message) return null;
  const kind: JournalEntry["kind"] =
    e.kind === "trade_settled"
      ? /won/i.test(e.message)
        ? "win"
        : "loss"
      : e.kind === "bot_started" || e.kind === "bot_resumed"
      ? "win"
      : "info";
  return {
    id: `${e.createdAt}-${e.message}`,
    time: new Date(e.createdAt).getTime(),
    msg: e.message,
    kind,
  };
};

// ─── CHART CONSTANTS / MATH ──────────────────────────────────────────────────
const AXIS_W = 64; // right-hand price scale: drag here to stretch / squeeze the chart
const RIGHT_FRAC = 0.78; // the live edge sits at 78% of the width (empty space on the right)
const X_LABEL_H = 28; // bottom time-label strip
const MIN_WIN = 20;
const MAX_WIN = 600;
const MAX_HISTORY = 2000; // max ticks we ask the backend for when scrolling back

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// How far (in ticks) we may scroll back from the live edge
const maxPanFor = (n: number, win: number) => Math.max(0, n - 1 - win * 0.4);

const niceStep = (raw: number) => {
  if (!isFinite(raw) || raw <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  const nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
  return nf * pow;
};

const TIME_STEPS_MS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200].map(
  (x) => x * 1000
);

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  ax: number,
  cy: number,
  anchor: "right" | "center",
  bg: string,
  border: string,
  color: string
) {
  ctx.font = "bold 11px ui-sans-serif, system-ui, sans-serif";
  const tw = ctx.measureText(text).width;
  const w = tw + 16;
  const h = 22;
  const x = anchor === "right" ? ax - w : ax - w / 2;
  const y = cy - h / 2;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 8, cy + 0.5);
}

// ─── CHART ───────────────────────────────────────────────────────────────────
// Canvas based live chart:
//  • drag the plot left/right to scroll through history (backtesting)
//  • drag the right price scale up/down to stretch / squeeze the chart (manual scale)
//  • wheel = zoom time (anchored under the cursor), wheel on the price scale = scale price,
//    shift+wheel = scroll, pinch on touch screens = zoom
//  • double-click the price scale = back to auto scale, double-click the plot = jump to live
//  • new ticks glide in (head interpolates in x and price), live dot pulses
type ChartProps = {
  ticks: Tick[];
  trades: Trade[];
  symbol: string;
  win: number;
  setWin: React.Dispatch<React.SetStateAction<number>>;
  pan: number;
  setPan: React.Dispatch<React.SetStateAction<number>>;
  chartType: ChartType;
  yManual: boolean;
  setYManual: (v: boolean) => void;
  onNeedHistory: () => void;
};

function TerminalChart({
  ticks,
  trades,
  symbol,
  win,
  setWin,
  pan,
  setPan,
  chartType,
  yManual,
  setYManual,
  onNeedHistory,
}: ChartProps) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Latest props for the animation loop / event handlers (no re-subscribing every render)
  const P = useRef({ ticks, trades, symbol, win, pan, chartType, dark, onNeedHistory });
  useEffect(() => {
    P.current = { ticks, trades, symbol, win, pan, chartType, dark, onNeedHistory };
  });

  // Mutable chart state (lives outside React so animation never causes re-renders)
  const st = useRef({
    w: 0,
    h: 0,
    dpr: 1,
    t0: 0,
    gap: 0, // how many ticks the animated head is behind the newest tick
    lastT: 0,
    yMin: 0,
    yMax: 1,
    yInit: false,
    manual: false,
    mCenter: 0,
    mRange: 1,
    dec: 2,
    spacing: 1,
    liveX: 0,
    headIdx: 0,
    plotH: 1,
    hover: null as { x: number; y: number } | null,
    pointers: new Map<number, { x: number; y: number }>(),
    drag: null as null | { mode: "plot" | "axis"; lx: number; ly: number },
    pinch: null as null | { dist: number; win: number },
  });

  // ── helpers used by events ──
  const applyPan = (next: number) => {
    const p = P.current;
    const mx = maxPanFor(p.ticks.length, p.win);
    const v = clamp(next, 0, mx);
    p.pan = v;
    setPan(v);
    if (v >= mx - 3) p.onNeedHistory();
  };

  const enterManual = () => {
    const s = st.current;
    if (s.manual) return;
    s.manual = true;
    s.mCenter = (s.yMin + s.yMax) / 2;
    s.mRange = s.yMax - s.yMin;
    setYManual(true);
  };

  // ── symbol switch: reset animation + scale ──
  useEffect(() => {
    const s = st.current;
    s.gap = 0;
    s.lastT = 0;
    s.yInit = false;
    s.manual = false;
  }, [symbol]);

  // ── parent pressed "Auto" ──
  useEffect(() => {
    if (!yManual) st.current.manual = false;
  }, [yManual]);

  // ── new ticks: animate the head in; keep the view frozen while scrolled back ──
  useEffect(() => {
    const s = st.current;
    const n = ticks.length;
    if (!n) return;
    const lastT = ticks[n - 1].t;
    if (s.lastT && lastT > s.lastT) {
      let c = 0;
      for (let i = n - 1; i >= 0 && ticks[i].t > s.lastT; i--) c++;
      if (c > 0) {
        if (P.current.pan > 0.01) setPan((p) => p + c);
        else s.gap = Math.min(s.gap + c, 8);
      }
    }
    s.lastT = lastT;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticks]);

  // ── canvas sizing (HiDPI aware) ──
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const s = st.current;
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      s.w = r.width;
      s.h = r.height;
      s.dpr = dpr;
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // ── wheel (needs a non-passive listener to preventDefault) ──
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = st.current;
      const p = P.current;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const sp = s.spacing || 1;

      // scroll through time
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        applyPan(p.pan - (e.deltaX || e.deltaY) / sp);
        return;
      }
      // scale the price axis
      if (x > r.width - AXIS_W) {
        enterManual();
        s.mRange = Math.max(1e-4, s.mRange * Math.exp(e.deltaY * 0.002));
        return;
      }
      // zoom time, anchored on the candle under the cursor
      const nw = clamp(p.win * Math.exp(e.deltaY * 0.0015), MIN_WIN, MAX_WIN);
      const iP = (x - s.liveX) / sp + s.headIdx - p.pan;
      const sp2 = s.liveX / Math.max(1, nw - 1);
      const newPan = (x - s.liveX) / sp2 + s.headIdx - iP;
      p.win = nw;
      setWin(nw);
      applyPan(newPan);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── render loop ──
  useEffect(() => {
    let raf = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const s = st.current;
      const p = P.current;
      const canvas = canvasRef.current;
      if (!canvas || !s.w || !s.h) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dt = s.t0 ? Math.min(0.1, (now - s.t0) / 1000) : 0.016;
      s.t0 = now;

      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);

      const ticks = p.ticks;
      const n = ticks.length;
      if (n < 2) return;

      const w = s.w;
      const plotH = s.h - X_LABEL_H;
      if (plotH < 40) return;

      // theme colours
      const C = p.dark
        ? {
            line: "#6ee7b7",
            rgb: "110,231,183",
            grid: "rgba(110,231,183,0.07)",
            muted: "rgba(255,255,255,0.45)",
            bg: "#0a0b0c",
            tagBg: "#0d3b2e",
            tagBorder: "rgba(52,211,153,0.3)",
            tagText: "#d1fae5",
            chBg: "#1c211f",
            chBorder: "rgba(255,255,255,0.15)",
            chText: "#e5e7eb",
            cross: "rgba(255,255,255,0.28)",
          }
        : {
            line: "#059669",
            rgb: "5,150,105",
            grid: "rgba(5,150,105,0.09)",
            muted: "rgba(0,0,0,0.5)",
            bg: "#ffffff",
            tagBg: "#0d3b2e",
            tagBorder: "rgba(52,211,153,0.3)",
            tagText: "#d1fae5",
            chBg: "#111827",
            chBorder: "#111827",
            chText: "#ffffff",
            cross: "rgba(0,0,0,0.35)",
          };

      // ── animated head: the newest tick glides in instead of popping ──
      if (s.gap > 0) {
        s.gap *= Math.exp(-dt / 0.16);
        if (s.gap < 0.002) s.gap = 0;
      }
      const headIdx = Math.max(0, n - 1 - s.gap);
      const i0 = Math.floor(headIdx);
      const i1 = Math.min(n - 1, i0 + 1);
      const headPrice = ticks[i0].p + (ticks[i1].p - ticks[i0].p) * (headIdx - i0);

      // ── x mapping ──
      const pan = p.pan;
      const liveX = w * RIGHT_FRAC;
      const sp = liveX / Math.max(1, p.win - 1);
      const xOf = (i: number) => liveX + (i - headIdx + pan) * sp;
      const iLeft = headIdx - pan - liveX / sp;
      const iRight = headIdx - pan + (w - liveX) / sp;
      const a = Math.max(0, Math.floor(iLeft) - 1);
      const b = Math.min(i0, Math.ceil(iRight) + 1);

      // ── y range: auto-fit to what's on screen (smoothed), or manual ──
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = a; i <= b; i++) {
        const v = ticks[i].p;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      if (headIdx >= iLeft && headIdx <= iRight + 1) {
        lo = Math.min(lo, headPrice);
        hi = Math.max(hi, headPrice);
      }
      if (!isFinite(lo) || !isFinite(hi)) {
        lo = s.yMin;
        hi = s.yMax;
      }
      const pad = (hi - lo || 1) * 0.12;
      const tMin = lo - pad;
      const tMax = hi + pad;

      if (s.manual) {
        s.yMin = s.mCenter - s.mRange / 2;
        s.yMax = s.mCenter + s.mRange / 2;
        s.yInit = true;
      } else if (!s.yInit) {
        s.yMin = tMin;
        s.yMax = tMax;
        s.yInit = true;
      } else {
        const k = 1 - Math.exp(-dt / 0.12);
        s.yMin += (tMin - s.yMin) * k;
        s.yMax += (tMax - s.yMax) * k;
      }
      const yMin = s.yMin;
      const yMax = s.yMax;
      const yr = yMax - yMin || 1;
      const yOf = (v: number) => plotH - ((v - yMin) / yr) * plotH;

      s.spacing = sp;
      s.liveX = liveX;
      s.headIdx = headIdx;
      s.plotH = plotH;

      const headX = xOf(headIdx);
      const headY = yOf(headPrice);

      // ── grid ──
      const step = niceStep(yr / 5);
      const dec = Math.min(6, Math.max(2, -Math.floor(Math.log10(step))));
      s.dec = dec;

      ctx.lineWidth = 1;
      ctx.strokeStyle = C.grid;
      const yLabels: { y: number; text: string }[] = [];
      let guard = 0;
      for (let v = Math.ceil(yMin / step) * step; v <= yMax && guard < 40; v += step, guard++) {
        const y = Math.round(yOf(v)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        yLabels.push({ y, text: fmt(v, dec) });
      }

      // time grid anchored to real timestamps so it scrolls with the data
      const avgDt = (ticks[n - 1].t - ticks[0].t) / (n - 1) || 1000;
      const needMs = (95 / sp) * avgDt;
      const interval = TIME_STEPS_MS.find((x) => x >= needMs) ?? 7200000;
      const xLabels: { x: number; t: number }[] = [];
      for (let i = Math.max(1, a); i <= b; i++) {
        if (Math.floor(ticks[i].t / interval) !== Math.floor(ticks[i - 1].t / interval)) {
          xLabels.push({ x: xOf(i), t: ticks[i].t });
        }
      }
      for (const l of xLabels) {
        const x = Math.round(l.x) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, plotH);
        ctx.stroke();
      }

      // ── series (clipped to the plot) ──
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, plotH);
      ctx.clip();

      if (a <= b) {
        ctx.beginPath();
        let firstX = 0;
        let lastX = 0;
        for (let i = a; i <= b; i++) {
          const x = xOf(i);
          const y = yOf(ticks[i].p);
          if (i === a) {
            ctx.moveTo(x, y);
            firstX = x;
          } else {
            ctx.lineTo(x, y);
          }
          lastX = x;
        }
        if (b === i0 && headIdx > i0) {
          ctx.lineTo(headX, headY);
          lastX = headX;
        }
        ctx.strokeStyle = C.line;
        ctx.lineWidth = p.chartType === "line" ? 1.9 : 1.6;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();

        if (p.chartType === "area") {
          ctx.lineTo(lastX, plotH);
          ctx.lineTo(firstX, plotH);
          ctx.closePath();
          const g = ctx.createLinearGradient(0, 0, 0, plotH);
          g.addColorStop(0, `rgba(${C.rgb},0.22)`);
          g.addColorStop(1, `rgba(${C.rgb},0)`);
          ctx.fillStyle = g;
          ctx.fill();
        }
      }

      // open contract: dashed entry line (blue = rise, red = fall)
      for (const tr of p.trades) {
        if (tr.status !== "open" || tr.symbol !== p.symbol) continue;
        const y = yOf(tr.entry);
        if (y < -4 || y > plotH + 4) continue;
        const up = tr.side === "rise";
        const lineColor = up ? "rgba(96,165,250,0.75)" : "rgba(244,63,94,0.75)";
        const dotColor = up ? "#60a5fa" : "#f43f5e";
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = dotColor;
        ctx.font = "bold 10px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(`${tr.side === "rise" ? "Rise" : "Fall"} @ ${fmt(tr.entry, dec)}`, 10, y - 4);

        // countdown pill: seconds left until the contract expires
        const expiresAt =
          tr.expiresAt ??
          (tr.durationSec ? tr.openedAt + tr.durationSec * 1000 : undefined);
        if (expiresAt) {
          const remainMs = expiresAt - now;
          if (remainMs > -1500) {
            const remainSec = Math.max(0, Math.ceil(remainMs / 1000));
            const cnt = `${remainSec}s`;
            ctx.font = "bold 10px ui-sans-serif, system-ui, sans-serif";
            const tw = ctx.measureText(cnt).width;
            const pw = tw + 14;
            const ph = 15;
            const px = w - AXIS_W - 10 - pw;
            const py = y - ph / 2;
            ctx.fillStyle = up ? "rgba(96,165,250,0.14)" : "rgba(244,63,94,0.14)";
            ctx.strokeStyle = up ? "rgba(96,165,250,0.55)" : "rgba(244,63,94,0.55)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(px, py, pw, ph, 7);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = dotColor;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(cnt, px + pw / 2, y + 0.5);
          }
        }
      }

      // bot trade markers (binary search for the tick at the entry time)
      // execution dots fade out 5s after the trade opens
      const t0Tick = ticks[0].t;
      for (const tr of p.trades) {
        if (tr.symbol !== p.symbol || tr.openedAt < t0Tick) continue;
        const age = now - tr.openedAt;
        if (age > 5000) continue;
        const alpha = Math.max(0, 1 - age / 5000);
        let L = 0;
        let R = n;
        while (L < R) {
          const m = (L + R) >> 1;
          if (ticks[m].t < tr.openedAt) L = m + 1;
          else R = m;
        }
        if (L >= n) continue;
        const x = xOf(L);
        const y = yOf(tr.entry);
        if (x < -8 || x > w + 8 || y < -8 || y > plotH + 8) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle =
          tr.status === "open"
            ? tr.side === "rise"
              ? "#60a5fa"
              : "#f43f5e"
            : tr.status === "won"
            ? "#34d399"
            : "#f43f5e";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = C.bg;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // ── y labels (on top of the series, like the original) ──
      ctx.font = "10px ui-sans-serif, system-ui, sans-serif";
      ctx.fillStyle = C.muted;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const l of yLabels) ctx.fillText(l.text, w - 8, l.y);

      // ── x labels ──
      ctx.textAlign = "center";
      for (const l of xLabels) {
        if (l.x < 22 || l.x > w - 22) continue;
        ctx.fillText(fmtTime(l.t), l.x, plotH + 14);
      }

      // ── last price line, pulsing live dot, price tag ──
      const tagY = clamp(headY, 12, plotH - 12);
      ctx.strokeStyle = `rgba(${C.rgb},0.6)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(clamp(headX, 0, w), tagY);
      ctx.lineTo(w, tagY);
      ctx.stroke();

      if (headX >= -8 && headX <= w + 8 && headY >= -8 && headY <= plotH + 8) {
        const ph = (now % 1400) / 1400;
        ctx.beginPath();
        ctx.arc(headX, headY, 5 + ph * 10, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(52,211,153,${0.4 * (1 - ph)})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(headX, headY, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#34d399";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = C.bg;
        ctx.stroke();
      }
      drawTag(ctx, fmt(headPrice, dec), w - 4, tagY, "right", C.tagBg, C.tagBorder, C.tagText);

      // ── crosshair (mouse hover) ──
      const hv = s.hover;
      if (hv && !s.drag && hv.x >= 0 && hv.x <= w && hv.y >= 0 && hv.y <= plotH) {
        const rawI = (hv.x - liveX) / sp + headIdx - pan;
        const ci = clamp(Math.round(rawI), 0, n - 1);
        const onData = rawI >= -0.5 && rawI <= n - 0.5;
        const cp = yMin + ((plotH - hv.y) / plotH) * yr;
        const cx = onData ? xOf(ci) : hv.x;

        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = C.cross;
        ctx.lineWidth = 1;
        if (onData) {
          ctx.beginPath();
          ctx.moveTo(Math.round(cx) + 0.5, 0);
          ctx.lineTo(Math.round(cx) + 0.5, plotH);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(0, Math.round(hv.y) + 0.5);
        ctx.lineTo(w, Math.round(hv.y) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        if (onData) {
          const dy = yOf(ticks[ci].p);
          ctx.beginPath();
          ctx.arc(cx, dy, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = C.line;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = C.bg;
          ctx.stroke();
          drawTag(
            ctx,
            fmtTime(ticks[ci].t),
            clamp(cx, 40, w - 40),
            plotH + 14,
            "center",
            C.chBg,
            C.chBorder,
            C.chText
          );
        }
        drawTag(ctx, fmt(cp, dec), w - 4, hv.y, "right", C.chBg, C.chBorder, C.chText);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ── pointer events: drag plot = scroll time, drag price scale = stretch/squeeze, 2 fingers = zoom ──
  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = st.current;
    const { x, y, w } = local(e);
    s.pointers.set(e.pointerId, { x, y });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    if (s.pointers.size === 2) {
      const [p1, p2] = Array.from(s.pointers.values());
      s.pinch = { dist: Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1, win: P.current.win };
      s.drag = null;
      return;
    }
    const mode = x > w - AXIS_W ? "axis" : "plot";
    s.drag = { mode, lx: x, ly: y };
    if (e.pointerType !== "mouse") s.hover = null;
    e.currentTarget.style.cursor = mode === "axis" ? "ns-resize" : "grabbing";
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = st.current;
    const { x, y, w } = local(e);
    if (s.pointers.has(e.pointerId)) s.pointers.set(e.pointerId, { x, y });

    if (s.pinch && s.pointers.size >= 2) {
      const [p1, p2] = Array.from(s.pointers.values());
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1;
      setWin(clamp((s.pinch.win * s.pinch.dist) / d, MIN_WIN, MAX_WIN));
      return;
    }

    if (s.drag) {
      const d = s.drag;
      if (d.mode === "plot") {
        applyPan(P.current.pan + (x - d.lx) / (s.spacing || 1));
        if (s.manual) s.mCenter += ((y - d.ly) / s.plotH) * s.mRange;
      } else {
        enterManual();
        s.mRange = Math.max(1e-4, s.mRange * Math.exp((y - d.ly) / 200));
      }
      d.lx = x;
      d.ly = y;
      return;
    }

    if (e.pointerType === "mouse") {
      s.hover = { x, y };
      e.currentTarget.style.cursor = x > w - AXIS_W ? "ns-resize" : "crosshair";
    }
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = st.current;
    s.pointers.delete(e.pointerId);
    if (s.pointers.size < 2) s.pinch = null;
    s.drag = null;
    e.currentTarget.style.cursor = "crosshair";
  };

  const onPointerLeave = () => {
    st.current.hover = null;
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, w } = local(e);
    if (x > w - AXIS_W) {
      setYManual(false);
    } else {
      P.current.pan = 0;
      setPan(0);
    }
  };

  return (
    <div ref={wrapRef} className="relative h-full w-full">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none select-none"
        style={{ cursor: "crosshair" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerLeave}
        onDoubleClick={onDoubleClick}
      />
    </div>
  );
}

// ─── SMALL UI PIECES ─────────────────────────────────────────────────────────
function RailBtn({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
  onClick={onClick}
  className={`group flex w-15 cursor-pointer flex-col items-center gap-1 rounded-xl border p-2 text-[10px] font-semibold transition-all ${
    active
      ? "border-emerald-500/30 bg-emerald-900/10 text-white dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-white"
      : "border-transparent text-muted-foreground hover:bg-emerald-500/[0.06] hover:text-emerald-600 dark:hover:bg-white/[0.04] dark:hover:text-emerald-300"
  }`}
>
  <Icon className={`h-5 w-5 ${active ? "text-white" : ""}`} />
  <span className={active ? "text-white" : ""}>{label}</span>
</button>
  );
}

function StatBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
}) {
  return (
    <div className="text-center">
      <p className="text-[11px] font-semibold text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-sm font-bold tabular-nums ${
          tone === "up" ? ACCENT : tone === "down" ? "text-rose-500" : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function MiniTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
}) {
  return (
    <div className={`${TILE} px-2 py-2.5 text-center`}>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p
        className={`mt-0.5 text-sm font-bold tabular-nums ${
          tone === "up" ? ACCENT : tone === "down" ? "text-rose-500" : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function TradeRow({ tr }: { tr: Trade }) {
  const m = marketOf(tr.symbol);
  const isRise = tr.side === "rise";
  return (
    <div className={`flex items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0 ${DIVIDER}`}>
      <div className="flex items-center gap-2.5">
        <div className="relative flex h-12 w-12 items-center justify-center">
          <ExchangeMark className="h-9 w-9" />
          <span className="absolute -left-1 -top-1 rounded-[4px] border border-border bg-background px-1 text-[8px] font-bold text-foreground dark:border-white/15">
            {m.badge}
          </span>
        </div>
        {isRise ? (
          <TrendingUp className={`h-4 w-4 ${ACCENT}`} />
        ) : (
          <TrendingDown className="h-4 w-4 text-rose-500" />
        )}
      </div>

      <div className="flex-1 text-xs tabular-nums">
        <p className="flex items-center gap-2 text-foreground">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {fmt(tr.entry)}
        </p>
        <p className="mt-1 flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full border border-muted-foreground" />
          {tr.exit !== undefined ? fmt(tr.exit) : "—"}
        </p>
      </div>

      <div className="text-right text-xs tabular-nums">
        <p className="text-foreground">{fmt(tr.stake)} USD</p>
        <p
          className={`mt-1 font-semibold ${
            tr.status === "open"
              ? "text-amber-500"
              : (tr.profit ?? 0) >= 0
              ? ACCENT
              : "text-rose-500"
          }`}
        >
          {tr.status === "open"
            ? "Open"
            : `${(tr.profit ?? 0) >= 0 ? "+" : ""}${fmt(tr.profit ?? 0)} USD`}
        </p>
      </div>
    </div>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function BotTerminalPage() {
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();

  // ── Real backend state ──
  const [ready, setReady] = useState(false);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [allTicks, setAllTicks] = useState<Tick[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [reportTrades, setReportTrades] = useState<Trade[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [botStatus, setBotStatus] = useState<string>("stopped");
  const [botRunActive, setBotRunActive] = useState(false);
  const [demoActivated, setDemoActivated] = useState(false);
  const [workerAlive, setWorkerAlive] = useState(false);
  const [stake, setStake] = useState(1);
  const [botBusy, setBotBusy] = useState(false);
  const lastTickEpochRef = useRef(0);
  const tickBusyRef = useRef(false);
  const historyLimitRef = useRef(500);
  const historyBusyRef = useRef(false);

  const [view, setView] = useState<"home" | "reports">("home");
  const [symbol, setSymbol] = useState("");
  const [selOpen, setSelOpen] = useState(false);
  const [win, setWin] = useState(60);
  const [panelTab, setPanelTab] = useState<"summary" | "transactions" | "journal">("transactions");
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState("English");
  const [stakingOpen, setStakingOpen] = useState(false);
  const [stakingBusy, setStakingBusy] = useState(false);
  const [stakeInput, setStakeInput] = useState("");
  const [tpInput, setTpInput] = useState("");
  const [slInput, setSlInput] = useState("");
  const [martingaleOn, setMartingaleOn] = useState(false);
  const [martingaleMult, setMartingaleMult] = useState("2");
  const [martingaleSteps, setMartingaleSteps] = useState("3");

  const [filterResult, setFilterResult] = useState<"all" | "won" | "lost">("all");
  const [filterMarket, setFilterMarket] = useState("all");
  const [marketFilterOpen, setMarketFilterOpen] = useState(false);

  const [balances, setBalances] = useState<{ account: number; demo: number; live: number } | null>(null);
  const [accountMode, setAccountMode] = useState<"live" | "demo">("demo");

  // Chart view state: pan = ticks scrolled back from the live edge (0 = following live)
  const [pan, setPan] = useState(0);
  const [chartType, setChartType] = useState<ChartType>("area");
  const [yManual, setYManual] = useState(false);

  const fetchJson = async (url: string, init?: RequestInit) => {
    const r = await fetch(url, { cache: "no-store", ...init });
    const text = await r.text();
    let j: Record<string, unknown> | null = null;
    try {
      j = JSON.parse(text);
    } catch {
      // Non-JSON response (e.g. dev-server error page)
    }
    if (!r.ok) {
      const serverMsg =
        (j && typeof j.error === "string" && j.error) ||
        (j && typeof j.message === "string" && j.message) ||
        text.slice(0, 300) ||
        `HTTP ${r.status}`;
      throw new Error(`Request failed (${r.status}): ${serverMsg}`);
    }
    return (j ?? {}) as any;
  };

  const fetchBotStatus = async () => {
    try {
      const j: BotStatusResponse = await fetchJson(
        `/api/user-dashboard/bot/status?accountMode=${accountMode}`
      );
      if (j.success && j.data) {
        setBotStatus(j.data.config?.status ?? "stopped");
        setBotRunActive(j.data.config?.status === "active");
        setDemoActivated(j.data.demoActivated);
        setWorkerAlive(!!j.data.worker?.alive);
        setBalances(j.data.balances);
        if (j.data.config?.stakeAmount) setStake(j.data.config.stakeAmount);
      }
    } catch {}
  };

  const fetchTransactions = async () => {
    try {
      const j = await fetchJson(`/api/user-dashboard/bot/transactions?limit=100&accountMode=${accountMode}`);
      if (j.success && Array.isArray(j.transactions)) {
        setTrades(j.transactions.map(txToTrade));
      }
    } catch {}
  };

  const fetchReportTrades = async () => {
    try {
      const j = await fetchJson(`/api/user-dashboard/bot/transactions?limit=100&accountMode=${accountMode}&scope=all`);
      if (j.success && Array.isArray(j.transactions)) {
        setReportTrades(j.transactions.map(txToTrade));
      }
    } catch {}
  };

  const fetchActivity = async () => {
    try {
      const j = await fetchJson(`/api/user-dashboard/bot/activity?limit=100&accountMode=${accountMode}`);
      if (j.success && Array.isArray(j.entries)) {
        setJournal(
          j.entries
            .map(activityToJournal)
            .filter(Boolean)
            .sort((a: JournalEntry, b: JournalEntry) => b.time - a.time)
            .slice(0, 100) as JournalEntry[]
        );
      }
    } catch {}
  };

  const fetchTicks = async (sym: string, since = 0, limit = 200) => {
    if (!sym) return;
    try {
      const url = since > 0
        ? `/api/market/ticks?symbol=${encodeURIComponent(sym)}&since=${since}&limit=${limit}`
        : `/api/market/ticks?symbol=${encodeURIComponent(sym)}&limit=${limit}`;
      const j = await fetchJson(url);
      if (j.success && Array.isArray(j.ticks)) {
        const mapped: Tick[] = (j.ticks as Array<Record<string, unknown>>).map((t) => ({
          t: (t.sourceEpochMs as number) ?? new Date(t.publishedAt as string).getTime(),
          p: t.price as number,
        }));
        if (since > 0) {
          setAllTicks((prev) => {
            const seen = new Set(prev.map((x) => x.t));
            const fresh = mapped.filter((x) => !seen.has(x.t));
            const next = [...prev, ...fresh];
            return next.length > 3000 ? next.slice(-3000) : next;
          });
        } else {
          setAllTicks(mapped);
        }
        const last = mapped[mapped.length - 1];
        if (last) lastTickEpochRef.current = Math.max(lastTickEpochRef.current, last.t);
      }
    } catch {}
  };

  // Scrolling back past the loaded ticks → ask the backend for a longer history
  const loadMoreHistory = async () => {
    if (!symbol || historyBusyRef.current || historyLimitRef.current >= MAX_HISTORY) return;
    historyBusyRef.current = true;
    const next = Math.min(MAX_HISTORY, historyLimitRef.current * 2);
    try {
      await fetchTicks(symbol, 0, next);
      historyLimitRef.current = next;
    } finally {
      historyBusyRef.current = false;
    }
  };

  // ── Init: instruments, then first data load ──
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const j = await fetchJson("/api/market/instruments");
        if (cancelled) return;
        if (j.success && Array.isArray(j.instruments)) {
          const list: Market[] = (j.instruments as Array<Record<string, unknown>>).map((i) => ({
            symbol: i.symbol as string,
            name: (i.displayName as string) ?? (i.symbol as string),
            badge: marketBadge((i.displayName as string) ?? (i.symbol as string), i.symbol as string),
            pending: i.pending === true,
          }));
          setMarkets(list);
          MARKET_LOOKUP = Object.fromEntries(list.map((m) => [m.symbol, m]));
          if (list.length) setSymbol((s) => s || list[0].symbol);
        }
      } catch {}
      await Promise.all([fetchBotStatus(), fetchTransactions(), fetchReportTrades(), fetchActivity()]);
      if (!cancelled) setReady(true);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load tick history when the selected symbol changes ──
  useEffect(() => {
    if (!symbol) return;
    lastTickEpochRef.current = 0;
    historyLimitRef.current = 500;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial tick load on symbol change
    fetchTicks(symbol, 0, 500);
    setPan(0);
    setYManual(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]);

  // ── Polling: ticks every 1s (so the chart feels live), status every 5s, transactions/activity every 15s ──
  useEffect(() => {
    if (!ready) return;
    const tickPoll = setInterval(async () => {
      if (document.visibilityState !== "visible" || !symbol || tickBusyRef.current) return;
      tickBusyRef.current = true;
      try {
        await fetchTicks(symbol, lastTickEpochRef.current, 100);
      } finally {
        tickBusyRef.current = false;
      }
    }, 1000);
    const fast = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      fetchBotStatus();
    }, 5000);
    const slow = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      fetchTransactions();
      fetchReportTrades();
      fetchActivity();
    }, 15000);
    return () => {
      clearInterval(tickPoll);
      clearInterval(fast);
      clearInterval(slow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, symbol, accountMode]);

  // Refresh bot state immediately when the account mode flips
  useEffect(() => {
    if (ready) {
      fetchBotStatus();
      fetchTransactions();
      fetchReportTrades();
      fetchActivity();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountMode, ready]);

  const toggleBot = async () => {
    if (botBusy) return;
    const action =
      botStatus === "active" ? "pause" : botStatus === "paused" ? "resume" : "start";
    setBotBusy(true);
    try {
      const j = await fetchJson(`/api/user-dashboard/bot/${action}?accountMode=${accountMode}`, {
        method: "POST",
      });
      if (!j.success) {
        toast.error((j.error as string) || `Failed to ${action} bot`);
      } else {
        const label = accountMode === "live" ? "Live" : "Demo";
        toast.success(
          action === "start"
            ? `${label} bot started`
            : action === "pause"
            ? `${label} bot paused`
            : `${label} bot resumed`
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Bot request failed");
    } finally {
      setBotBusy(false);
      fetchBotStatus();
      fetchActivity();
    }
  };

  const stopBot = async () => {
    if (botBusy) return;
    setBotBusy(true);
    try {
      const j = await fetchJson(`/api/user-dashboard/bot/stop?accountMode=${accountMode}`, {
        method: "POST",
      });
      if (!j.success) {
        toast.error((j.error as string) || "Failed to stop bot");
      } else {
        toast.success(`${accountMode === "live" ? "Live" : "Demo"} bot stopped`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Stop request failed");
    } finally {
      setBotBusy(false);
      fetchBotStatus();
      fetchActivity();
    }
  };

  const openStakingModal = async () => {
    setStakingOpen(true);
    try {
      const j = await fetchJson(`/api/user-dashboard/bot/config?accountMode=${accountMode}`);
      const cfg = j.config as
        | {
            stakeAmount?: number;
            riskLimits?: Record<string, number>;
            martingale?: { enabled?: boolean; multiplier?: number; maxSteps?: number };
          }
        | null;
      setStakeInput(cfg?.stakeAmount ? String(cfg.stakeAmount) : "");
      setTpInput(cfg?.riskLimits?.takeProfit ? String(cfg.riskLimits.takeProfit) : "");
      setSlInput(cfg?.riskLimits?.stopLoss ? String(cfg.riskLimits.stopLoss) : "");
      const mg = cfg?.martingale;
      setMartingaleOn(mg?.enabled === true);
      setMartingaleMult(mg?.multiplier ? String(mg.multiplier) : "2");
      setMartingaleSteps(mg?.maxSteps ? String(mg.maxSteps) : "3");
    } catch {
      setStakeInput("");
      setTpInput("");
      setSlInput("");
      setMartingaleOn(false);
      setMartingaleMult("2");
      setMartingaleSteps("3");
    }
  };

  const saveStakingRules = async () => {
    if (stakingBusy) return;
    setStakingBusy(true);
    try {
      const stake = parseFloat(stakeInput);
      const tp = parseFloat(tpInput);
      const sl = parseFloat(slInput);
      const riskLimits: Record<string, number | null> = {
        takeProfit: Number.isFinite(tp) && tp > 0 ? tp : null,
        stopLoss: Number.isFinite(sl) && sl > 0 ? sl : null,
      };
      const j = await fetchJson(`/api/user-dashboard/bot/config?accountMode=${accountMode}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(Number.isFinite(stake) && stake > 0 ? { stakeAmount: stake } : {}),
          riskLimits,
          martingale: {
            enabled: martingaleOn,
            multiplier: parseFloat(martingaleMult) || 2,
            maxSteps: parseInt(martingaleSteps, 10) || 3,
          },
        }),
      });
      if (!j.success) {
        toast.error((j.error as string) || "Failed to save staking rules");
      } else {
        toast.success("Staking rules saved");
        setStakingOpen(false);
        fetchBotStatus();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setStakingBusy(false);
    }
  };

  const exportCsv = () => {
    const rows = [
      ["ID", "Market", "Type", "Entry", "Exit", "Stake", "Payout", "Profit", "Status", "Opened (GMT)"],
      ...reportTrades.map((t) => [
        t.id,
        marketOf(t.symbol).name,
        t.side,
        t.entry.toFixed(2),
        t.exit !== undefined ? t.exit.toFixed(2) : "",
        t.stake.toFixed(2),
        t.payout !== undefined ? t.payout.toFixed(2) : "0.00",
        t.profit !== undefined ? t.profit.toFixed(2) : "",
        t.status,
        fmtDateTime(t.openedAt),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SR TRANSACTION.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Transactions downloaded");
  };

  // ── Derived data ──
  const closed = trades.filter((t) => t.status !== "open");
  const wonCount = closed.filter((t) => t.status === "won").length;
  const lostCount = closed.length - wonCount;
  const totalStake = closed.reduce((s, t) => s + t.stake, 0);
  const totalPayout = closed.reduce((s, t) => s + (t.payout ?? 0), 0);
  const totalPL = closed.reduce((s, t) => s + (t.profit ?? 0), 0);
  const winRate = closed.length ? (wonCount / closed.length) * 100 : 0;
  const openTrade = trades.find((t) => t.status === "open");

  const running = botRunActive;
  const displayBalance = accountMode === "demo" ? balances?.demo : balances?.live;
  const botStatusLabel =
    botStatus === "active" ? "Running" : botStatus === "paused" ? "Paused" : botStatus === "starting" ? "Starting" : "Stopped";
  const market = marketOf(symbol);
  const ticks = allTicks.slice(-Math.round(win));
  const panned = pan > 0.5;
  const lastPrice = ticks.length ? ticks[ticks.length - 1].p : 0;
  const change = ticks.length ? lastPrice - ticks[0].p : 0;
  const changePct = ticks.length && ticks[0].p ? (change / ticks[0].p) * 100 : 0;
  const clock = ticks.length ? fmtDateTime(ticks[ticks.length - 1].t) : "";

  // Reports view: ALL trades across every run for the selected account mode.
  const reportClosed = reportTrades.filter((t) => t.status !== "open");
  const reportWon = reportClosed.filter((t) => t.status === "won").length;
  const reportLost = reportClosed.length - reportWon;
  const reportPL = reportClosed.reduce((s, t) => s + (t.profit ?? 0), 0);
  const reportWinRate = reportClosed.length ? (reportWon / reportClosed.length) * 100 : 0;
  const filteredReportTrades = reportTrades.filter(
    (t) =>
      (filterResult === "all" || t.status === filterResult) &&
      (filterMarket === "all" || t.symbol === filterMarket)
  );

  const dark = resolvedTheme === "dark";
  const goDashboard = () => router.push("/user-dashboard/OPTIONS_TRADING/portfolio");
  const goLibrary = () => router.push("/user-dashboard/OPTIONS_TRADING/library");

  // Market selector (compact on mobile, with price on desktop)
  const renderSelector = (compact: boolean) => (
    <div className="relative">
      <button
        onClick={() => setSelOpen((o) => !o)}
        className={`flex cursor-pointer items-center gap-3 text-left ${
          compact ? "" : `${TILE} px-3 py-2.5`
        }`}
      >
        <div className="relative">
          <ExchangeMark className="h-10 w-10" />
          <span className="absolute -left-1 -top-1 rounded-[4px] border border-border bg-background px-1 text-[8px] font-bold text-foreground dark:border-white/15">
            {market.badge}
          </span>
        </div>
        <div>
          <p className="flex items-center gap-1 text-sm font-bold text-foreground">
            {market.name}
            {compact && <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
          </p>
          {compact ? (
            <p className="text-[11px] text-muted-foreground">Rise/Fall</p>
          ) : (
            <p className="flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground">
              {fmt(lastPrice)} {change >= 0 ? "+" : ""}
              {fmt(change)} ({fmt(changePct)}%)
              {change >= 0 ? (
                <TrendingUp className={`h-3 w-3 ${ACCENT}`} />
              ) : (
                <TrendingDown className="h-3 w-3 text-rose-500" />
              )}
            </p>
          )}
        </div>
        {!compact && <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />}
      </button>

      {selOpen && (
        <div className={`${CARD} absolute left-0 top-full z-50 mt-2 w-64 p-1.5`}>
          {markets.map((m) =>
            m.pending ? (
              <div
                key={m.symbol}
                className="flex w-full cursor-not-allowed items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-muted-foreground opacity-50"
                title="Coming soon"
              >
                <span className="flex items-center gap-2">
                  <span className="rounded-[4px] border border-border px-1 text-[9px] font-bold dark:border-white/15">
                    {m.badge}
                  </span>
                  {m.name}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
                  Soon
                </span>
              </div>
            ) : (
              <button
                key={m.symbol}
                onClick={() => {
                  setSymbol(m.symbol);
                  setSelOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-foreground hover:bg-emerald-500/[0.08] dark:hover:bg-white/[0.05]"
              >
                <span className="flex items-center gap-2">
                  <span className="rounded-[4px] border border-border px-1 text-[9px] font-bold dark:border-white/15">
                    {m.badge}
                  </span>
                  {m.name}
                </span>
                {symbol === m.symbol && <Check className={`h-3.5 w-3.5 ${ACCENT}`} />}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );

  if (!ready) {
    return <div className="fixed inset-0 z-[60] animate-pulse bg-background dark:bg-[#0a0b0c]" />;
  }

  return (
    <>
      <style>{`
        @keyframes botslide { 0% { transform: translateX(-100%); } 100% { transform: translateX(300%); } }
      `}</style>

      {/* Full-screen terminal */}
      <div className="fixed inset-0 z-[60] flex flex-col bg-background md:flex-row dark:bg-[#0a0b0c]">
        {/* ── Left rail (desktop) ── */}
        <aside
          className={`hidden shrink-0 flex-col items-center gap-1 border-r py-4 md:flex md:w-[84px] ${DIVIDER}`}
        >
          <div className="mb-4 flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/BROKER_LOGOS/Securerise.png" alt="Secure Rise" className="h-9 w-9 object-cover" />
          </div>

          <RailBtn icon={ChartColumn} label="Chart" active={view === "home"} onClick={() => setView("home")} />
          <RailBtn icon={FileText} label="Reports" active={view === "reports"} onClick={() => setView("reports")} />
          <RailBtn icon={ImageIcon} label="Library" onClick={goLibrary} />

          <div className="flex-1" />

          {/* Language */}
          <div className="relative">
            <RailBtn icon={Globe} label="Language" active={langOpen} onClick={() => setLangOpen((o) => !o)} />
            {langOpen && (
              <div className={`${CARD} absolute bottom-0 left-full z-30 ml-2 w-40 p-1.5`}>
                {["English", "Français", "Español", "Português"].map((l) => (
                  <button
                    key={l}
                    onClick={() => {
                      setLang(l);
                      setLangOpen(false);
                      if (l !== "English") toast.info("More languages are coming soon");
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-foreground hover:bg-emerald-500/[0.08] dark:hover:bg-white/[0.05]"
                  >
                    {l}
                    {lang === l && <Check className={`h-3.5 w-3.5 ${ACCENT}`} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <RailBtn icon={dark ? Sun : Moon} label="Theme" onClick={() => setTheme(dark ? "light" : "dark")} />
          <RailBtn icon={LayoutDashboard} label="Dashboard" onClick={goDashboard} />
        </aside>

        {/* ── Main column ── */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {/* Desktop top bar */}
          <div className={`hidden shrink-0 flex-wrap items-center justify-between gap-3 border-b px-6 py-3 md:flex ${DIVIDER}`}>
            <div className="flex items-center gap-2">
              {(["home", "reports"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    view === v
                      ? "border-emerald-500/30 bg-emerald-900/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-emerald-100"
                      : "border-border bg-muted/30 text-muted-foreground hover:text-emerald-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:text-emerald-300"
                  }`}
                >
                  {v === "home" ? "Chart" : "Reports"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center rounded-full border border-border bg-muted/40 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                {(["live", "demo"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setAccountMode(m)}
                    className={`cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-bold capitalize transition-all ${
                      accountMode === m
                        ? "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30"
                        : "text-muted-foreground border border-transparent"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="text-right">
                <p className={`text-xs font-semibold ${ACCENT}`}>
                  {accountMode === "demo" ? "Demo account" : "Real account"}
                </p>
                <p className="text-sm font-extrabold tabular-nums text-foreground">
                  {displayBalance === undefined ? "—" : fmt(displayBalance)} USD
                </p>
              </div>
              <Link href="/user-dashboard/FUND_ACCOUNT/deposit" className={`${PRIMARY_BTN} px-5 py-2 text-xs`}>
                Deposit
              </Link>
            </div>
          </div>

          {/* Mobile header */}
          <div className={`relative z-40 flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 md:hidden ${DIVIDER}`}>
            {view === "home" ? (
              renderSelector(true)
            ) : (
              <p className="text-base font-extrabold text-foreground">Reports</p>
            )}
            <div className="text-right">
              <p className={`text-[11px] font-semibold ${ACCENT}`}>
                {accountMode === "demo" ? "Demo" : "Real"}
              </p>
              <p className="text-base font-extrabold tabular-nums text-foreground">
                {displayBalance === undefined ? "—" : fmt(displayBalance)}
              </p>
            </div>
          </div>

          {/* ───────────── HOME VIEW ───────────── */}
          {view === "home" && (
            <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[1fr_380px]">
              {/* Chart */}
              <section className="relative min-h-[260px] flex-1">
                {/* Desktop market selector */}
                <div className="absolute left-3 top-3 z-20 hidden md:block">{renderSelector(false)}</div>

                {/* The chart handles its own drag / pinch / wheel / hover */}
                <div className="absolute inset-0 pt-2 md:pt-16">
                  <TerminalChart
                    ticks={allTicks}
                    trades={trades}
                    symbol={symbol}
                    win={win}
                    setWin={setWin}
                    pan={pan}
                    setPan={setPan}
                    chartType={chartType}
                    yManual={yManual}
                    setYManual={setYManual}
                    onNeedHistory={loadMoreHistory}
                  />
                </div>

                {/* Chart options + back to live */}
                <div className="absolute right-3 top-3 z-10 flex items-center gap-2 md:top-16">
                  {panned && (
                    <button
                      onClick={() => setPan(0)}
                      className="rounded-lg border border-emerald-400/40 bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      ● LIVE
                    </button>
                  )}
                  <button
                    onClick={() => setYManual(false)}
                    title="Auto-fit the price scale (or double-click the price scale)"
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition-all ${
                      !yManual
                        ? "border-emerald-500/30 bg-emerald-900/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-emerald-100"
                        : "border-border bg-muted/40 text-muted-foreground hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:hover:text-emerald-300"
                    }`}
                  >
                    Auto
                  </button>
                  <div className="flex items-center rounded-full border border-border bg-muted/40 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                    {(["area", "line"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setChartType(t)}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold capitalize transition-all ${
                          chartType === t
                            ? "border-emerald-400/30 bg-[#0d3b2e] text-emerald-100"
                            : "border-transparent text-muted-foreground"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zoom controls */}
                <div className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
                  <button
                    onClick={() => setWin((w) => Math.min(400, Math.round(w) + 30))}
                    className={`${SECONDARY_BTN} h-9 w-9`}
                    title="Zoom out"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setWin(60);
                      setPan(0);
                      setYManual(false);
                    }}
                    className={`${SECONDARY_BTN} h-9 w-9`}
                    title="Reset view"
                  >
                    <Crosshair className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setWin((w) => Math.max(20, Math.round(w) - 20))}
                    className={`${SECONDARY_BTN} h-9 w-9`}
                    title="Zoom in"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </section>

              {/* Mobile / tablet bot strip */}
              <div className={`shrink-0 space-y-2.5 border-t p-3 lg:hidden ${DIVIDER}`}>
                <div className="grid grid-cols-3 gap-2">
                  <MiniTile label="Bot status" value={botStatusLabel} tone={running ? "up" : undefined} />
                  <MiniTile label="Stake" value={`$${fmt(stake)}`} />
                  <MiniTile
                    label="Profit/loss"
                    value={`${totalPL >= 0 ? "+" : ""}${fmt(totalPL)}`}
                    tone={totalPL >= 0 ? "up" : "down"}
                  />
                </div>
                <button onClick={toggleBot} className={`${PRIMARY_BTN} w-full py-3`}>
                  <span className="inline-flex items-center gap-2 text-base">
                    {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {botStatus === "active" ? "Pause bot" : botStatus === "paused" ? "Resume bot" : "Start bot"}
                  </span>
                </button>
              </div>

              {/* Right panel (desktop) */}
              <section className={`hidden min-h-0 flex-col overflow-y-auto border-l lg:flex ${DIVIDER}`}>
                {/* Bot status bar */}
                <div className="p-3">
                  <div className={`${TILE} flex items-stretch overflow-hidden`}>
                    <button
                      onClick={toggleBot}
                      className="flex cursor-pointer items-center gap-2 border-r border-emerald-400/30 bg-[#0d3b2e] px-4 py-3 text-sm font-bold text-emerald-100 transition-colors hover:bg-[#11503d]"
                    >
                      {botStatus === "active" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {botStatus === "active" ? "Pause" : botStatus === "paused" ? "Resume" : "Start"}
                    </button>
                    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-3">
                      <span className="text-xs font-semibold text-foreground">
                        {botStatus === "active"
                          ? workerAlive
                            ? "Bot is running"
                            : "Bot is running (worker offline)"
                          : botStatus === "paused"
                          ? "Bot is paused"
                          : demoActivated
                          ? "Bot is stopped"
                          : "Demo bot not activated"}
                      </span>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]">
                        {running && (
                          <div
                            className="h-full w-1/3 rounded-full bg-emerald-400"
                            style={{ animation: "botslide 1.6s linear infinite" }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className={`flex border-b ${DIVIDER}`}>
                  {(["summary", "transactions", "journal"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setPanelTab(t)}
                      className={`flex-1 cursor-pointer border-b-2 px-3 py-3 text-xs font-semibold capitalize transition-colors ${
                        panelTab === t
                          ? "border-emerald-400 text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {/* Tab body */}
                <div className="min-h-[260px] flex-1 overflow-y-auto">
                  {panelTab === "summary" && (
                    <div className="space-y-3 p-4">
                      <div className={`${TILE} p-4`}>
                        <p className="text-[11px] font-semibold text-muted-foreground">Current contract</p>
                        {openTrade ? (
                          <div className="mt-2 flex items-center justify-between text-sm">
                            <span className="font-bold text-foreground">{marketOf(openTrade.symbol).name}</span>
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                openTrade.side === "rise" ? ACCENT : "text-rose-500"
                              }`}
                            >
                              {openTrade.side === "rise" ? (
                                <TrendingUp className="h-3.5 w-3.5" />
                              ) : (
                                <TrendingDown className="h-3.5 w-3.5" />
                              )}
                              {openTrade.side === "rise" ? "Rise" : "Fall"} @ {fmt(openTrade.entry)}
                            </span>
                          </div>
                        ) : (
                          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                            <Bot className="h-4 w-4" />
                            {running ? "Bot is scanning for the next entry…" : botStatus === "paused" ? "Bot is paused." : "Bot is stopped."}
                          </p>
                        )}
                      </div>

                      <div className={`${TILE} p-4`}>
                        <div className="mb-2 flex items-center justify-between">
                          <p className="text-[11px] font-semibold text-muted-foreground">Win rate</p>
                          <p className={`text-xs font-bold tabular-nums ${ACCENT}`}>{fmt(winRate, 1)}%</p>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-emerald-400 transition-all"
                            style={{ width: `${winRate}%` }}
                          />
                        </div>
                      </div>

                      <div className={`${TILE} divide-y ${DIVIDER}`}>
                        {markets.map((m) => {
                          const mt = closed.filter((t) => t.symbol === m.symbol);
                          const pl = mt.reduce((s, t) => s + (t.profit ?? 0), 0);
                          return (
                            <div key={m.symbol} className="flex items-center justify-between px-4 py-2.5 text-xs">
                              <span className="font-semibold text-foreground">{m.name}</span>
                              <span className="tabular-nums text-muted-foreground">
                                {mt.length} runs ·{" "}
                                <span className={pl >= 0 ? ACCENT : "text-rose-500"}>
                                  {pl >= 0 ? "+" : ""}
                                  {fmt(pl)}
                                </span>
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {panelTab === "transactions" && (
                    <div>
                      <div
                        className={`flex items-center justify-between border-b px-4 py-2 text-[11px] font-semibold text-muted-foreground ${DIVIDER}`}
                      >
                        <span className="w-[72px]">Type</span>
                        <span className="flex-1">Entry/Exit spot</span>
                        <span>Buy price and P/L</span>
                      </div>
                      {trades.length === 0 ? (
                        <p className="py-10 text-center text-xs text-muted-foreground">No transactions yet</p>
                      ) : (
                        trades.slice(0, 12).map((tr) => <TradeRow key={tr.id} tr={tr} />)
                      )}
                    </div>
                  )}

                  {panelTab === "journal" && (
                    <div>
                      {journal.length === 0 ? (
                        <p className="py-10 text-center text-xs text-muted-foreground">Journal is empty</p>
                      ) : (
                        journal.map((j) => (
                          <div
                            key={j.id}
                            className={`flex items-start gap-3 border-b px-4 py-2.5 text-xs last:border-b-0 ${DIVIDER}`}
                          >
                            <span className="shrink-0 tabular-nums text-muted-foreground">{fmtTime(j.time)}</span>
                            <span
                              className={
                                j.kind === "win" ? ACCENT : j.kind === "loss" ? "text-rose-500" : "text-foreground"
                              }
                            >
                              {j.msg}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Stats footer */}
                <div className={`shrink-0 border-t p-4 ${DIVIDER}`}>
                  <div className="grid grid-cols-3 gap-y-4">
                    <StatBox label="Total stake" value={`${fmt(totalStake)} USD`} />
                    <StatBox label="Total payout" value={`${fmt(totalPayout)} USD`} />
                    <StatBox label="No. of runs" value={String(trades.length)} />
                    <StatBox label="Contracts lost" value={String(lostCount)} />
                    <StatBox label="Contracts won" value={String(wonCount)} />
                    <StatBox
                      label="Total profit/loss"
                      value={`${totalPL >= 0 ? "+" : ""}${fmt(totalPL)} USD`}
                      tone={totalPL >= 0 ? "up" : "down"}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      onClick={stopBot}
                      disabled={botBusy || !botRunActive}
                      className={`${SECONDARY_BTN} py-2.5 ${!botRunActive ? "cursor-not-allowed opacity-50" : ""}`}
                      title={botRunActive ? "End the current bot session" : "No bot is running"}
                    >
                      Stop bot
                    </button>
                    <button onClick={openStakingModal} className={`${PRIMARY_BTN} py-2.5`}>
                      Staking rule
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ───────────── REPORTS VIEW ───────────── */}
          {view === "reports" && (
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 md:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="hidden text-2xl font-extrabold tracking-tight text-foreground md:block">Reports</h1>
                  <p className="text-sm text-muted-foreground">
                    Every contract the bot has placed on your account
                  </p>
                </div>
                <button onClick={exportCsv} className={`${PRIMARY_BTN} w-full px-5 py-2.5 text-xs sm:w-auto`}>
                  <Download className="h-4 w-4" /> Download CSV
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: "Total runs", value: String(reportTrades.length), tone: undefined },
                  { label: "Win rate", value: `${fmt(reportWinRate, 1)}%`, tone: "up" as const },
                  { label: "Won / Lost", value: `${reportWon} / ${reportLost}`, tone: undefined },
                  {
                    label: "Total profit/loss",
                    value: `${reportPL >= 0 ? "+" : ""}${fmt(reportPL)} USD`,
                    tone: reportPL >= 0 ? ("up" as const) : ("down" as const),
                  },
                ].map((s) => (
                  <div key={s.label} className={`${TILE} p-4`}>
                    <p className="text-[11px] font-semibold text-muted-foreground">{s.label}</p>
                    <p
                      className={`mt-1 text-xl font-extrabold tabular-nums ${
                        s.tone === "up" ? ACCENT : s.tone === "down" ? "text-rose-500" : "text-foreground"
                      }`}
                    >
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div className="flex flex-row items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
                {/* Result filter — same segmented pill as the Real/Demo switch */}
                <div className="flex w-full items-center rounded-full border border-border bg-muted/40 p-1 dark:border-white/10 dark:bg-white/[0.04] sm:w-auto">
                  {(["all", "won", "lost"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setFilterResult(r)}
                      className={`flex-1 cursor-pointer rounded-full px-5 py-1.5 text-xs font-bold capitalize transition-all sm:flex-none ${
                        filterResult === r
                          ? "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30"
                          : "text-muted-foreground border border-transparent"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                {/* Market filter dropdown — matches the chart market selector */}
                <div className="relative w-full sm:w-auto">
                  <button
                    onClick={() => setMarketFilterOpen((o) => !o)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-border bg-muted/40 px-4 py-3 text-xs font-semibold text-foreground transition-all hover:bg-muted dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] sm:w-56"
                  >
                    <span className="truncate">
                      {filterMarket === "all" ? "All markets" : marketOf(filterMarket).name}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${marketFilterOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {marketFilterOpen && (
                    <div
                      className={`${CARD} absolute right-0 top-full z-40 mt-2 w-[min(15rem,calc(100vw-2.5rem))] max-h-72 overflow-y-auto p-1.5 sm:w-64`}
                    >
                      <button
                        onClick={() => {
                          setFilterMarket("all");
                          setMarketFilterOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-foreground hover:bg-emerald-500/[0.08] dark:hover:bg-white/[0.05]"
                      >
                        All markets
                        {filterMarket === "all" && <Check className={`h-3.5 w-3.5 ${ACCENT}`} />}
                      </button>
                      {markets.map((m) => (
                        <button
                          key={m.symbol}
                          onClick={() => {
                            setFilterMarket(m.symbol);
                            setMarketFilterOpen(false);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-foreground hover:bg-emerald-500/[0.08] dark:hover:bg-white/[0.05]"
                        >
                          <span className="flex items-center gap-2">
                            <span className="rounded-[4px] border border-border px-1 text-[9px] font-bold dark:border-white/15">
                              {m.badge}
                            </span>
                            {m.name}
                          </span>
                          {filterMarket === m.symbol && <Check className={`h-3.5 w-3.5 ${ACCENT}`} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className={`${TILE} overflow-hidden`}>
                <div className="max-h-[560px] overflow-auto">
                  <table className="w-full text-left">
                    <thead className="sticky top-0 bg-card dark:bg-[#0b0d0c]">
                      <tr className={`border-b ${DIVIDER}`}>
                        {["Time (GMT)", "Market", "Type", "Entry", "Exit", "Stake", "P/L", "Result"].map((h) => (
                          <th key={h} className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-muted-foreground">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReportTrades.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-14 text-center text-sm text-muted-foreground">
                            No transactions found
                          </td>
                        </tr>
                      ) : (
                        filteredReportTrades.slice(0, 100).map((t) => (
                          <tr
                            key={t.id}
                            className={`border-b transition-colors hover:bg-emerald-500/[0.04] ${DIVIDER}`}
                          >
                            <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground">
                              {fmtDateTime(t.openedAt)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-foreground">
                              {marketOf(t.symbol).name}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                                  t.side === "rise"
                                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                                    : "border-rose-500/20 bg-rose-500/10 text-rose-500"
                                }`}
                              >
                                {t.side === "rise" ? (
                                  <TrendingUp className="h-3 w-3" />
                                ) : (
                                  <TrendingDown className="h-3 w-3" />
                                )}
                                {t.side === "rise" ? "Rise" : "Fall"}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground">
                              {fmt(t.entry)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground">
                              {t.exit !== undefined ? fmt(t.exit) : "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground">
                              {fmt(t.stake)} USD
                            </td>
                            <td
                              className={`whitespace-nowrap px-4 py-3 text-xs font-bold tabular-nums ${
                                t.status === "open"
                                  ? "text-muted-foreground"
                                  : (t.profit ?? 0) >= 0
                                  ? ACCENT
                                  : "text-rose-500"
                              }`}
                            >
                              {t.status === "open"
                                ? "—"
                                : `${(t.profit ?? 0) >= 0 ? "+" : ""}${fmt(t.profit ?? 0)} USD`}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${
                                  t.status === "won"
                                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                                    : t.status === "lost"
                                    ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                                    : "border-amber-500/20 bg-amber-500/10 text-amber-500"
                                }`}
                              >
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Showing the latest {Math.min(filteredReportTrades.length, 100)} of {filteredReportTrades.length} transactions
              </p>
            </div>
          )}

          {/* Desktop footer status bar */}
          <div
            className={`hidden shrink-0 items-center justify-between border-t px-6 py-2.5 text-[11px] text-muted-foreground md:flex ${DIVIDER}`}
          >
            <span className="inline-flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  workerAlive ? "animate-pulse bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {workerAlive ? "Live (delayed feed)" : "Market data offline"}
            </span>
            <span className="tabular-nums">{clock} GMT</span>
          </div>
        </div>

        {/* ── Staking rule modal ── */}
        {stakingOpen && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setStakingOpen(false)}
          >
            <div
              className={`${CARD} w-full max-w-sm p-5`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                 Bot Staking rule
                </h3>
                <button
                  onClick={() => setStakingOpen(false)}
                  className="cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted"
                >
                  ✕
                </button>
              </div>

              <p className="mb-4 text-xs text-muted-foreground">
                Set how the {accountMode === "live" ? "live" : "demo"} bot stakes and when it stops.
                Leave take profit / stop loss empty to trade without limits.
              </p>

              <div className="space-y-3">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Stake per trade ($)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={stakeInput}
                    onChange={(e) => setStakeInput(e.target.value)}
                    placeholder="e.g. 1"
                    className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm font-semibold text-foreground outline-none focus:border-emerald-500/50 dark:border-white/10 dark:bg-white/[0.04]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Take profit — max gain ($)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={tpInput}
                    onChange={(e) => setTpInput(e.target.value)}
                    placeholder="Optional — stop when session profit hits this"
                    className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm font-semibold text-foreground outline-none focus:border-emerald-500/50 dark:border-white/10 dark:bg-white/[0.04]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Stop loss — max loss ($)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={slInput}
                    onChange={(e) => setSlInput(e.target.value)}
                    placeholder="Optional — stop when session loss hits this"
                    className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm font-semibold text-foreground outline-none focus:border-emerald-500/50 dark:border-white/10 dark:bg-white/[0.04]"
                  />
                </label>

                {/* Martingale stake progression */}
                <div className="rounded-2xl border border-border p-3 dark:border-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-foreground">Martingale</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        Raise the stake after each loss; a win resets it to base.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMartingaleOn((v) => !v)}
                      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                        martingaleOn
                          ? "bg-gradient-to-r from-emerald-600 to-emerald-800"
                          : "bg-muted dark:bg-white/10"
                      }`}
                      aria-pressed={martingaleOn}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                          martingaleOn ? "left-6" : "left-1"
                        }`}
                      />
                    </button>
                  </div>

                  {martingaleOn && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Multiplier (×)
                        </span>
                        <input
                          type="number"
                          min="1.1"
                          step="0.1"
                          value={martingaleMult}
                          onChange={(e) => setMartingaleMult(e.target.value)}
                          placeholder="e.g. 2"
                          className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm font-semibold text-foreground outline-none focus:border-emerald-500/50 dark:border-white/10 dark:bg-white/[0.04]"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Max loss steps
                        </span>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          step="1"
                          value={martingaleSteps}
                          onChange={(e) => setMartingaleSteps(e.target.value)}
                          placeholder="e.g. 3"
                          className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm font-semibold text-foreground outline-none focus:border-emerald-500/50 dark:border-white/10 dark:bg-white/[0.04]"
                        />
                      </label>
                    </div>
                  )}

                  {martingaleOn && (
                    <p className="mt-2 text-[10px] leading-snug text-amber-600 dark:text-amber-400/80">
                      Martingale increases stake size after losses — it does not change the
                      win probability, and a long losing streak can drain your balance.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  onClick={stopBot}
                  disabled={botBusy || !botRunActive}
                  className={`${SECONDARY_BTN} py-2.5 ${!botRunActive ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  Stop bot
                </button>
                <button
                  onClick={saveStakingRules}
                  disabled={stakingBusy}
                  className={`${PRIMARY_BTN} py-2.5 ${stakingBusy ? "opacity-60" : ""}`}
                >
                  {stakingBusy ? "Saving…" : "Save rules"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Bottom nav (mobile) — matches UserNav style ── */}
        <nav
          className={`flex shrink-0 items-center justify-around border-t bg-background/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.10)_0%,rgba(16,185,129,0.02)_45%,rgba(0,0,0,0)_100%)]`}
        >
          {([
            { icon: ChartColumn, label: "Chart", active: view === "home", onClick: () => setView("home") },
            { icon: FileText, label: "Reports", active: view === "reports", onClick: () => setView("reports") },
            { icon: Bot, label: "Bot Rule", active: stakingOpen, onClick: openStakingModal },
            { icon: LayoutDashboard, label: "Dashboard", active: false, onClick: goDashboard },
          ] as const).map(({ icon: Icon, label, active, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              className={`group flex cursor-pointer flex-col items-center transition-all duration-300 ${
                active ? "text-emerald-700 scale-105 dark:text-emerald-300" : "text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-300"
              }`}
            >
              <span
                className={`mb-1.5 flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-300 ${
                  active
                    ? "border-emerald-400/40 bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 text-emerald-50"
                    : "border-border bg-muted/30 group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "scale-110" : ""}`} />
              </span>
              <span className={`text-[10px] font-semibold ${active ? "opacity-100" : "opacity-70"}`}>
                {label}
              </span>
            </button>
          ))}

          {/* Live / Demo account toggle */}
          <div className="group flex flex-col items-center">
            <div className="mb-1.5 flex h-12 items-center rounded-xl border border-border bg-muted/30 p-1 dark:border-white/[0.08] dark:bg-white/[0.03]">
              {(["live", "demo"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setAccountMode(m)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[10px] font-bold capitalize transition-all ${
                    accountMode === m
                      ? "bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 text-emerald-50"
                      : "text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
                  }`}
                >
                  {m === "live" ? "Live" : "Demo"}
                </button>
              ))}
            </div>
            <span className="text-[10px] font-semibold opacity-70">Account</span>
          </div>
        </nav>
      </div>
    </>
  );
}