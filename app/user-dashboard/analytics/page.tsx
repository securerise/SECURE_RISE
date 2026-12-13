"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  PieChart,
  Download,
  RefreshCw,
  Zap,
  ShieldCheck,
  Wallet,
  BarChart2,
  Clock,
  ChevronRight,
  Gift,
  Activity,
  Layers,
  ArrowDownToLine,
  ArrowUpFromLine,
  Scale,
} from "lucide-react";

// ─── DESIGN TOKENS (same family as gift-member / my-investments) ─────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "bg-muted/50 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-2xl";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PILL_WRAP =
  "inline-flex items-center rounded-full border border-border bg-muted/40 p-1 " +
  "dark:border-white/10 dark:bg-white/[0.04]";

const PILL_BTN = (active: boolean) =>
  `cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-all border ${
    active
      ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/30"
      : "text-muted-foreground border-transparent hover:text-foreground"
  }`;

const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 " +
  "bg-card border border-border text-foreground text-xs font-bold " +
  "dark:border-white/10 dark:bg-white/[0.04] " +
  "hover:border-emerald-400/40 transition-colors cursor-pointer";

const LABEL = "text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground";

// ─── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const fmtCompact = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

// Round a max value up to a "nice" axis maximum (1, 2, 2.5, 5, 10 × 10^n)
const niceMax = (v: number) => {
  if (!isFinite(v) || v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
};

function useCountUp(target: number, duration = 1400, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    const s = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - s) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setVal(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, start]);
  return val;
}

type BarPoint = { label: string; fullLabel: string; amount: number; value: string };

// ─── sparkline mini SVG ───────────────────────────────────────────────────────
function Sparkline({
  data,
  color,
  w = 80,
  h = 32,
}: {
  data: number[];
  color: string;
  w?: number;
  h?: number;
}) {
  if (data.length < 2) return <svg width={w} height={h} />;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── loading skeletons ───────────────────────────────────────────────────────
const Pulse = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded bg-muted ${className}`} />
);

function BarChartSkeleton() {
  const heights = [35, 55, 42, 70, 48, 82, 60, 38, 66, 52, 76, 44];
  return (
    <div className="flex h-[300px] items-end gap-2 px-1">
      {heights.map((h, i) => (
        <div key={i} className="flex-1 animate-pulse rounded-t-md bg-muted" style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3">
          <Pulse className="h-8 w-8 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-1">
            <Pulse className="h-3 w-32" />
            <Pulse className="h-3 w-24" />
          </div>
          <div className="space-y-1 text-right">
            <Pulse className="ml-auto h-3 w-16" />
            <Pulse className="ml-auto h-3 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

function RoundSkeleton() {
  return (
    <div className="flex flex-col items-center gap-5">
      <Pulse className="h-44 w-44 rounded-full" />
      <div className="w-full space-y-2.5">
        {[...Array(4)].map((_, i) => (
          <Pulse key={i} className="h-4 w-full" />
        ))}
      </div>
    </div>
  );
}

// ─── CHART 1 · full-width profit bar chart ───────────────────────────────────
function ProfitBarChart({ data }: { data: BarPoint[] }) {
  const [grown, setGrown] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  // re-run the grow animation whenever the dataset changes
  useEffect(() => {
    setGrown(false);
    const t = setTimeout(() => setGrown(true), 80);
    return () => clearTimeout(t);
  }, [data]);

  const amounts = data.map((d) => d.amount);
  const max = niceMax(Math.max(0, ...amounts));
  const total = amounts.reduce((s, v) => s + v, 0);
  const avg = data.length ? total / data.length : 0;
  const peakIdx = amounts.length ? amounts.indexOf(Math.max(...amounts)) : -1;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = Math.max(1, Math.ceil(data.length / 10));

  return (
    <div>
      <div className="flex gap-3">
        {/* Y axis */}
        <div className="relative h-[300px] w-12 shrink-0">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2 text-[10px] font-semibold tabular-nums text-muted-foreground"
              style={{ bottom: `${t * 100}%` }}
            >
              {fmtCompact(max * t)}
            </span>
          ))}
        </div>

        {/* Plot */}
        <div className="relative h-[300px] flex-1">
          {/* grid */}
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 border-t border-dashed border-border/70 dark:border-white/[0.07]"
              style={{ bottom: `${t * 100}%` }}
            />
          ))}

          {/* average line */}
          {avg > 0 && (
            <div
              className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-amber-400/60"
              style={{ bottom: `${(avg / max) * 100}%` }}
            >
              <span className="absolute -top-2.5 right-0 rounded-md border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-500 dark:text-amber-300">
                avg {fmtCompact(avg)}
              </span>
            </div>
          )}

          {/* bars */}
          <div className="absolute inset-0 flex items-end gap-1 sm:gap-2" onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => {
              const pct = (d.amount / max) * 100;
              const isPeak = i === peakIdx && d.amount > 0;
              const dim = hover !== null && hover !== i;
              return (
                <div
                  key={`${d.label}-${i}`}
                  className="relative flex h-full flex-1 cursor-pointer items-end"
                  onMouseEnter={() => setHover(i)}
                >
                  <div
                    className={`w-full rounded-t-md bg-gradient-to-t transition-all duration-[900ms] ease-[cubic-bezier(.4,0,.2,1)] ${
                      isPeak
                        ? "from-emerald-700 via-emerald-500 to-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.35)]"
                        : "from-emerald-900 via-emerald-700 to-emerald-500 dark:from-[#0d3b2e] dark:via-emerald-700 dark:to-emerald-400"
                    } ${dim ? "opacity-40" : "opacity-100"}`}
                    style={{
                      height: grown ? `${Math.max(pct, d.amount > 0 ? 1.5 : 0.5)}%` : "0%",
                      transitionDelay: `${i * 30}ms`,
                    }}
                  />
                  {hover === i && (
                    <div
                      className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-popover/95 px-2.5 py-1.5 text-center shadow-xl backdrop-blur dark:border-white/10"
                      style={{ bottom: `calc(${Math.min(pct, 88)}% + 10px)` }}
                    >
                      <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        {d.fullLabel}
                      </p>
                      <p className={`text-xs font-extrabold tabular-nums ${ACCENT}`}>{d.value}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* X axis */}
      <div className="mt-2 flex gap-3">
        <div className="w-12 shrink-0" />
        <div className="flex flex-1 gap-1 sm:gap-2">
          {data.map((d, i) => (
            <span
              key={`${d.label}-x-${i}`}
              className="flex-1 truncate text-center text-[9px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              {i % labelStep === 0 ? d.label : ""}
            </span>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-5 dark:border-white/[0.07] sm:grid-cols-4">
        {[
          { label: "Period total", value: fmt(total) },
          { label: "Average", value: fmt(avg) },
          { label: "Best period", value: peakIdx >= 0 ? `${fmt(amounts[peakIdx])} · ${data[peakIdx].label}` : "—" },
          { label: "Data points", value: String(data.length) },
        ].map((s) => (
          <div key={s.label}>
            <p className={LABEL}>{s.label}</p>
            <p className="mt-1 text-sm font-extrabold tracking-tight text-foreground">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CHART 2 · donut / pie allocation chart ──────────────────────────────────
type Slice = { name: string; pct: number; value: string; raw: number; color: string };

function AllocationChart({ items, total }: { items: Slice[]; total: number }) {
  const [drawn, setDrawn] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [pie, setPie] = useState(false);

  useEffect(() => {
    setDrawn(false);
    const t = setTimeout(() => setDrawn(true), 100);
    return () => clearTimeout(t);
  }, [items]);

  const sum = items.reduce((s, i) => s + i.raw, 0);
  const r = pie ? 45 : 68;
  const sw = pie ? 90 : 24;
  const C = 2 * Math.PI * r;

  let acc = 0;
  const segs = items.map((it) => {
    const frac = sum ? it.raw / sum : 0;
    const len = frac * C;
    const gap = !pie && items.length > 1 ? 3 : 0;
    const seg = { ...it, len: Math.max(0, len - gap), off: acc };
    acc += len;
    return seg;
  });

  const active = hover !== null ? items[hover] : null;

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <div className={PILL_WRAP}>
          {(["donut", "pie"] as const).map((m) => (
            <button key={m} onClick={() => setPie(m === "pie")} className={`${PILL_BTN((m === "pie") === pie)} !px-3 !py-1 !text-[10px]`}>
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mx-auto h-48 w-48 sm:h-52 sm:w-52">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          {/* track */}
          {!pie && (
            <circle cx="100" cy="100" r={r} fill="none" strokeWidth={sw} className="stroke-muted/60 dark:stroke-white/[0.05]" />
          )}
          {segs.map((s, i) => (
            <circle
              key={s.name}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={hover === i && !pie ? sw + 6 : sw}
              strokeDasharray={`${drawn ? s.len : 0} ${C}`}
              strokeDashoffset={-s.off}
              transform="rotate(-90 100 100)"
              strokeLinecap="butt"
              className="cursor-pointer"
              style={{
                transition: `stroke-dasharray 1s cubic-bezier(.4,0,.2,1) ${i * 120}ms, stroke-width .2s, opacity .2s`,
                opacity: hover === null || hover === i ? 1 : 0.35,
              }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>

        {!pie && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="max-w-[90px] truncate text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
              {active ? active.name : "Total"}
            </p>
            <p className="mt-0.5 text-lg font-extrabold tracking-tight tabular-nums text-foreground">
              {active ? active.value : fmtCompact(total)}
            </p>
            {active && <p className="text-[10px] font-bold text-muted-foreground">{active.pct}%</p>}
          </div>
        )}
      </div>

      {/* legend */}
      <div className="mt-5 space-y-1.5">
        {items.map((it, i) => (
          <div
            key={it.name}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 transition-colors ${
              hover === i ? "bg-muted/70 dark:bg-white/[0.05]" : ""
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: it.color }} />
              <span className="truncate text-[11px] font-bold text-foreground">{it.name}</span>
            </span>
            <span className="flex shrink-0 items-center gap-3 text-[11px] tabular-nums">
              <span className="font-semibold text-muted-foreground">{it.pct}%</span>
              <span className="font-extrabold text-foreground">{it.value}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CHART 3 · cumulative growth area chart ──────────────────────────────────
function CumulativeChart({ data }: { data: BarPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);

  const cum = useMemo(() => {
    let run = 0;
    return data.map((d) => (run += d.amount));
  }, [data]);

  const n = data.length;
  const max = niceMax(Math.max(0, ...cum));
  const xPct = (i: number) => (n <= 1 ? 50 : (i / (n - 1)) * 100);
  const yPct = (v: number) => 4 + (1 - v / max) * 92; // 4% top / bottom padding

  const line = cum.map((v, i) => `${i === 0 ? "M" : "L"}${xPct(i)},${yPct(v)}`).join(" ");
  const area = n ? `${line} L${xPct(n - 1)},100 L${xPct(0)},100 Z` : "";
  const ticks = [0, 0.5, 1];

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (n < 1) return;
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHover(n <= 1 ? 0 : Math.round(f * (n - 1)));
  };

  return (
    <div className="flex gap-3">
      <div className="relative h-[220px] w-12 shrink-0">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute right-0 -translate-y-1/2 text-[10px] font-semibold tabular-nums text-muted-foreground"
            style={{ top: `${yPct(max * t)}%` }}
          >
            {fmtCompact(max * t)}
          </span>
        ))}
      </div>

      <div
        className="relative h-[220px] flex-1 touch-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible text-emerald-500 dark:text-emerald-300">
          <defs>
            <linearGradient id="cumArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <line
              key={t}
              x1="0"
              x2="100"
              y1={yPct(max * t)}
              y2={yPct(max * t)}
              stroke="currentColor"
              strokeOpacity="0.1"
              strokeDasharray="3 3"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {n > 1 && <path d={area} fill="url(#cumArea)" />}
          {n > 1 && (
            <path
              d={line}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* end dot */}
        {n > 0 && hover === null && (
          <span
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${xPct(n - 1)}%`, top: `${yPct(cum[n - 1])}%` }}
          >
            <span className="absolute -m-1.5 h-4 w-4 animate-ping rounded-full bg-emerald-400/40" />
            <span className="relative block h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-background" />
          </span>
        )}

        {/* hover guide */}
        {hover !== null && n > 0 && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 border-l border-dashed border-emerald-400/50"
              style={{ left: `${xPct(hover)}%` }}
            />
            <span
              className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400 ring-2 ring-background"
              style={{ left: `${xPct(hover)}%`, top: `${yPct(cum[hover])}%` }}
            />
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-popover/95 px-2.5 py-1.5 text-center shadow-xl backdrop-blur dark:border-white/10"
              style={{
                left: `${Math.min(88, Math.max(12, xPct(hover)))}%`,
                top: `${Math.max(0, yPct(cum[hover]) - 24)}%`,
              }}
            >
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                {data[hover].fullLabel}
              </p>
              <p className={`text-xs font-extrabold tabular-nums ${ACCENT}`}>{fmt(cum[hover])}</p>
            </div>
          </>
        )}

        {n === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
            No data for this range
          </div>
        )}
      </div>
    </div>
  );
}

// ─── reusable pieces ──────────────────────────────────────────────────────────
function EmptyState({ icon: Icon, title, hint }: { icon: React.ElementType; title: string; hint: string }) {
  return (
    <div className="flex h-48 items-center justify-center text-muted-foreground">
      <div className="text-center">
        <Icon size={44} className="mx-auto mb-3 opacity-40" />
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs">{hint}</p>
      </div>
    </div>
  );
}

function CardHeader({
  icon: Icon,
  title,
  subtitle,
  right,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${GREEN_TILE}`}>
          <Icon size={16} className={ACCENT} />
        </div>
        <div>
          <p className={LABEL}>{title}</p>
          {subtitle && <div className="mt-0.5 text-lg font-extrabold tracking-tight text-foreground">{subtitle}</div>}
        </div>
      </div>
      {right}
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────
export default function UserAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("5m");
  const [refreshing, setRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [overviewStats, setOverviewStats] = useState({
    totalInvestments: 0,
    totalProfits: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    activePlans: 0,
    roiPercentage: 0,
  });
  const [investmentBreakdown, setInvestmentBreakdown] = useState<any[]>([]);
  const [profitHistory, setProfitHistory] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [performanceMetrics, setPerformanceMetrics] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Helper function to get Lucide icon by name
  const getActivityIcon = (iconName: string) => {
    switch (iconName) {
      case 'TrendingUp': return TrendingUp;
      case 'ArrowDownRight': return ArrowDownRight;
      case 'ArrowUpRight': return ArrowUpRight;
      case 'Target': return Target;
      case 'Zap': return Zap;
      default: return TrendingUp;
    }
  };

  // Extract fetchAnalyticsData function so it can be called by refresh button
  const fetchAnalyticsData = useCallback(async () => {
    setLoading(true);
    
    try {
      console.log(`Fetching analytics data for timeRange: ${timeRange}`);
      const response = await fetch(`/api/user-dashboard/analytics?timeRange=${timeRange}`, {
        credentials: 'include',
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error text:', errorText);
        throw new Error(`Failed to fetch analytics data: ${response.status} ${errorText}`);
      }

      const result = await response.json();
      console.log('Analytics data result:', result);

      if (result.success) {
        const data = result.data;
        console.log('Setting overview stats:', data.overview);
        
        setOverviewStats({
          totalInvestments: data.overview.totalInvestments || 0,
          totalProfits: data.overview.totalProfits || 0,
          totalDeposits: data.overview.totalDeposits || 0,
          totalWithdrawals: data.overview.totalWithdrawals || 0,
          activePlans: data.overview.activePlans || 0,
          roiPercentage: data.overview.roiPercentage || 0,
        });

        setInvestmentBreakdown(
          (data.investmentBreakdown || []).map((item: any, index: number) => ({
            name: item.name || 'Unknown',
            value: item.value || 0,
            percentage: item.percentage || 0,
            color: ["#3b82f6", "#a855f7", "#10b981", "#f59e0b"][index % 4],
            count: item.count || 0,
            profit: item.profit || 0
          }))
        );

        setProfitHistory(data.profitHistory || []);

        setRecentActivity(
          (data.recentActivity || []).map((activity: any) => ({
            ...activity,
            icon: getActivityIcon(activity.icon),
            color: activity.color?.replace('text-', 'text-') || 'text-white',
            bgColor: activity.bgColor?.replace('bg-', 'bg-') || 'bg-white/10'
          }))
        );

        setPerformanceMetrics([
          { 
            metric: "Daily ROI", 
            value: data.performanceMetrics?.dailyROI || "0%", 
            change: "+0.3%", 
            positive: true 
          },
          { 
            metric: "Weekly Growth", 
            value: data.performanceMetrics?.weeklyGrowth || "0%", 
            change: "+2.1%", 
            positive: true 
          },
          { 
            metric: "Success Rate", 
            value: data.performanceMetrics?.successRate || "0%", 
            change: "-1.2%", 
            positive: false 
          },
          { 
            metric: "Risk Score", 
            value: data.performanceMetrics?.riskScore || "Low", 
            change: "Stable", 
            positive: true 
          },
        ]);
      } else {
        console.error('Analytics API error:', result.message);
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Full error details:', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  const profits = useCountUp(overviewStats.totalProfits, 1400, mounted);
  const portfolio = useCountUp(overviewStats.totalInvestments, 1600, mounted);
  const deposits = useCountUp(overviewStats.totalDeposits, 1500, mounted);
  const withdrawals = useCountUp(overviewStats.totalWithdrawals, 1300, mounted);

  const timeRanges = ["1y", "5m", "4w", "7d"];

  // Use real investment breakdown data
  const breakdown: Slice[] = investmentBreakdown.map((item: any) => ({
    name: item.name,
    pct: item.percentage,
    value: fmt(item.value),
    raw: item.value,
    color: item.color,
  }));

  // Use real performance metrics data
  const metrics = performanceMetrics.map((metric: any) => ({
    label: metric.metric,
    value: metric.value,
    delta: metric.change,
    up: metric.positive,
  }));

  // Use real activity data
  const activity = recentActivity.map((act: any) => ({
    icon: act.icon,
    title: act.title,
    desc: act.description,
    amount: act.amount,
    time: act.time,
    amtColor: act.color,
    bg: act.bgColor,
    ico: act.color,
  }));

  // Generate bar chart data based on time range
  const barData: BarPoint[] = useMemo(() => {
    let data: any[] = [];
    let labelFormat: "daily" | "weekly" | "monthly";

    switch (timeRange) {
      case '7d':
        data = profitHistory.slice(0, 7);
        labelFormat = 'daily';
        break;
      case '4w':
        data = profitHistory.slice(0, 28);
        labelFormat = 'daily';
        break;
      case '5m': {
        const weeklyData: any[] = [];
        for (let i = 0; i < 20; i++) {
          const weekStart = i * 7;
          const weekData = profitHistory.slice(weekStart, weekStart + 7);
          const weekTotal = weekData.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
          if (weekData.length > 0) {
            weeklyData.push({ timestamp: weekData[0].timestamp, amount: weekTotal });
          }
        }
        data = weeklyData;
        labelFormat = 'weekly';
        break;
      }
      case '1y': {
        const monthlyData: any[] = [];
        for (let i = 0; i < 12; i++) {
          const monthStart = i * 30;
          const monthData = profitHistory.slice(monthStart, monthStart + 30);
          const monthTotal = monthData.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
          if (monthData.length > 0) {
            monthlyData.push({ timestamp: monthData[0].timestamp, amount: monthTotal });
          }
        }
        data = monthlyData;
        labelFormat = 'monthly';
        break;
      }
      default:
        data = profitHistory.slice(0, 7);
        labelFormat = 'daily';
    }

    return data.map((profit: any, index: number) => {
      const date = new Date(profit.timestamp);
      const amount = profit.amount || 0;
      let label: string;
      let fullLabel: string;

      if (labelFormat === 'daily') {
        label = date.toLocaleDateString('en', { weekday: 'short' });
        fullLabel = date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
      } else if (labelFormat === 'weekly') {
        label = `W${index + 1}`;
        fullLabel = `Week of ${date.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`;
      } else {
        label = date.toLocaleDateString('en', { month: 'short' });
        fullLabel = date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
      }

      return { label, fullLabel, amount, value: fmt(amount) };
    });
  }, [profitHistory, timeRange]);

  // Generate sparkline data from profit history
  const sparkData = profitHistory.slice(0, 7).map((profit: any) => profit.amount || 0);

  const netFlow = overviewStats.totalDeposits - overviewStats.totalWithdrawals;
  const flowMax = Math.max(overviewStats.totalDeposits, overviewStats.totalWithdrawals, 1);

  const exportCsv = () => {
    const rows = [["Period", "Profit (USD)"], ...barData.map((b) => [b.fullLabel, b.amount.toFixed(2)])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `profit-${timeRange}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full pt-4 md:pt-8">
      <div className="relative max-w-7xl mx-auto space-y-6 mb-5 lg:mb-0">
        {/* ── PAGE HEADER ───────────────────────────────────────────── */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="flex-1 w-full">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Analytics</h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm whitespace-nowrap">
                Track investment growth &amp; trade metrics
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className={PILL_WRAP}>
              {timeRanges.map((r) => (
                <button key={r} onClick={() => setTimeRange(r)} className={PILL_BTN(timeRange === r)}>
                  {r}
                </button>
              ))}
            </div>

            <button onClick={exportCsv} disabled={!barData.length} className={`${SECONDARY_BTN} disabled:opacity-40`}>
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export</span>
            </button>

            <button
              onClick={() => {
                setRefreshing(true);
                fetchAnalyticsData().finally(() => {
                  setTimeout(() => setRefreshing(false), 500);
                });
              }}
              className={SECONDARY_BTN}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing || loading ? "animate-spin" : ""}`} />
              <span className="hidden md:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* ── KPI ROW ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Hero */}
          <div className="col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-[#04241c] text-white border border-emerald-400/20">
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "20px 20px" }}
            />
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-300/20 blur-3xl" />
            <div className="relative z-10 p-6 md:p-8 flex flex-col h-full min-h-[190px]">
              <div className="flex items-start justify-between mb-auto">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-100/70 mb-1">
                    Total Portfolio Value
                  </p>
                  <h2 className="text-4xl md:text-5xl font-extrabold tracking-[-2px] leading-none tabular-nums">
                    ${portfolio.toLocaleString()}
                  </h2>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                  <Wallet size={18} className="text-white" />
                </div>
              </div>
              <div className="flex items-end justify-between gap-3 mt-6">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    <TrendingUp size={12} />
                    <span className="text-xs font-bold">{overviewStats.roiPercentage}% ROI</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    <Layers size={12} />
                    <span className="text-xs font-bold">{overviewStats.activePlans} active plans</span>
                  </div>
                </div>
                <div className="hidden sm:block opacity-80">
                  <Sparkline data={sparkData} color="#a7f3d0" w={120} h={36} />
                </div>
              </div>
            </div>
          </div>

          {/* Total Profits */}
          <div className={`${CARD} p-5 relative overflow-hidden group transition-colors hover:border-emerald-400/40`}>
            <div className="absolute bottom-0 right-0 opacity-[0.03] dark:opacity-5 group-hover:opacity-10 transition-opacity">
              <TrendingUp size={90} className="text-emerald-500" />
            </div>
            <div className={`w-9 h-9 rounded-lg ${GREEN_TILE} flex items-center justify-center mb-3`}>
              <TrendingUp size={16} className={ACCENT} />
            </div>
            <div className="relative z-10">
              <p className={`${LABEL} mb-1`}>Total Profits</p>
              {loading ? (
                <Pulse className="h-8 w-24" />
              ) : (
                <p className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                  ${profits.toLocaleString()}
                </p>
              )}
              <div className="flex items-center gap-1 mt-3">
                <div className="flex items-center gap-0.5 text-emerald-500 text-[10px] font-bold">
                  <ArrowUpRight size={11} /> Earned
                </div>
                <div className="ml-auto">
                  <Sparkline data={sparkData} color="#10b981" />
                </div>
              </div>
            </div>
          </div>

          {/* ROI */}
          <div className={`${CARD} p-5 relative overflow-hidden group transition-colors hover:border-emerald-400/40`}>
            <div className="absolute bottom-0 right-0 opacity-[0.03] dark:opacity-5 group-hover:opacity-10 transition-opacity">
              <PieChart size={90} className="text-emerald-500" />
            </div>
            <div className={`w-9 h-9 rounded-lg ${GREEN_TILE} flex items-center justify-center mb-3`}>
              <PieChart size={16} className={ACCENT} />
            </div>
            <div className="relative z-10">
              <p className={`${LABEL} mb-1`}>Total ROI</p>
              {loading ? (
                <Pulse className="h-8 w-20" />
              ) : (
                <p className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {overviewStats.roiPercentage}%
                </p>
              )}
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-1000"
                  style={{ width: `${Math.min(100, Math.max(0, overviewStats.roiPercentage))}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── CASH-FLOW STRIP ───────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: ArrowDownToLine,
              label: "Total Deposits",
              value: `+$${deposits.toLocaleString()}`,
              color: "text-emerald-600 dark:text-emerald-400",
              hover: "hover:border-emerald-400/40",
            },
            {
              icon: ArrowUpFromLine,
              label: "Withdrawals",
              value: `-$${withdrawals.toLocaleString()}`,
              color: "text-red-500",
              hover: "hover:border-red-400/40",
            },
            {
              icon: Scale,
              label: "Net Cash Flow",
              value: `${netFlow >= 0 ? "+" : "-"}${fmt(Math.abs(netFlow))}`,
              color: netFlow >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500",
              hover: "hover:border-emerald-400/40",
            },
            {
              icon: Layers,
              label: "Active Plans",
              value: String(overviewStats.activePlans),
              color: "text-foreground",
              hover: "hover:border-emerald-400/40",
            },
          ].map((s) => (
            <div key={s.label} className={`${CARD} p-4 flex items-center gap-3 transition-colors ${s.hover}`}>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${GREEN_TILE}`}>
                <s.icon size={16} className={ACCENT} />
              </div>
              <div className="min-w-0">
                <p className={LABEL}>{s.label}</p>
                <p className={`mt-0.5 truncate text-lg font-extrabold tracking-tight tabular-nums ${s.color}`}>
                  {s.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── PROFIT BAR CHART (FULL WIDTH) ─────────────────────────── */}
        <section className={`${CARD} p-5 md:p-7`}>
          <CardHeader
            icon={BarChart2}
            title={`Profit performance — ${timeRange}`}
            subtitle={
              loading ? <Pulse className="h-7 w-32" /> : <span className="tabular-nums">{fmt(barData.reduce((s, b) => s + b.amount, 0))}</span>
            }
            right={
              <span className={`hidden rounded-full px-3 py-1 text-[10px] font-bold sm:inline-flex ${GREEN_TILE} ${ACCENT}`}>
                {timeRange === "1y" ? "Monthly" : timeRange === "5m" ? "Weekly" : "Daily"} view
              </span>
            }
          />

          {loading ? (
            <BarChartSkeleton />
          ) : barData.length > 0 ? (
            <ProfitBarChart data={barData} />
          ) : (
            <EmptyState icon={BarChart2} title="No profit data available" hint="Profit history will appear here" />
          )}

          {/* Performance metrics */}
          {metrics.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5 dark:border-white/[0.07] sm:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.label} className={`${TILE} p-4`}>
                  <p className={LABEL}>{m.label}</p>
                  <p className="mt-1 text-lg font-extrabold tracking-tight text-foreground">{m.value}</p>
                  <div className={`mt-0.5 flex items-center gap-0.5 text-[10px] font-bold ${m.up ? "text-emerald-500" : "text-red-500"}`}>
                    {m.up ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />} {m.delta}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── ALLOCATION (PIE) + CUMULATIVE GROWTH ──────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <section className={`${CARD} p-5 md:p-6 lg:col-span-2`}>
            <CardHeader
              icon={Target}
              title="Portfolio allocation"
              subtitle={
                loading ? <Pulse className="h-6 w-24" /> : <span className="tabular-nums">{fmt(overviewStats.totalInvestments)} total</span>
              }
            />
            {loading ? (
              <RoundSkeleton />
            ) : breakdown.length > 0 ? (
              <AllocationChart items={breakdown} total={overviewStats.totalInvestments} />
            ) : (
              <EmptyState icon={Target} title="No portfolio data" hint="Your investment breakdown will appear here" />
            )}
          </section>

          <section className={`${CARD} p-5 md:p-6 lg:col-span-3`}>
            <CardHeader
              icon={Activity}
              title={`Cumulative growth — ${timeRange}`}
              subtitle={
                loading ? (
                  <Pulse className="h-6 w-24" />
                ) : (
                  <span className="tabular-nums">{fmt(barData.reduce((s, b) => s + b.amount, 0))}</span>
                )
              }
            />
            {loading ? <Pulse className="h-[220px] w-full rounded-2xl" /> : <CumulativeChart data={barData} />}
            <p className="mt-3 text-[10px] text-muted-foreground">
              Running total of profit across the selected range. Hover the chart to inspect any point.
            </p>
          </section>
        </div>

        {/* ── LIVE FEED + ACCOUNT HEALTH ────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <section className={`${CARD} p-5 md:p-6 lg:col-span-2`}>
            <p className={`${LABEL} !tracking-[0.2em] mb-4 flex items-center gap-2`}>
              <Clock className={`w-3.5 h-3.5 ${ACCENT}`} /> Live Feed
            </p>
            <div className="space-y-2">
              {loading ? (
                <ActivitySkeleton />
              ) : activity.length > 0 ? (
                activity.map((a, i) => (
                  <div
                    key={i}
                    className={`group flex items-center gap-3 p-3 rounded-xl ${TILE} hover:border-emerald-400/30 transition-all cursor-pointer`}
                  >
                    <div className={`w-8 h-8 rounded-xl ${a.bg} flex items-center justify-center flex-shrink-0`}>
                      <a.icon size={14} className={a.ico} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-black text-foreground leading-none">{a.title}</p>
                      <p className="text-[9px] text-muted-foreground font-bold mt-0.5 truncate">{a.desc}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-[11px] font-black ${a.amtColor}`}>{a.amount}</p>
                      <p className="text-[8px] text-muted-foreground font-bold mt-0.5">{a.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState icon={Clock} title="No recent activity" hint="Your recent transactions will appear here" />
              )}
            </div>
            <Link href="/user-dashboard/transactions">
              <button className={`${SECONDARY_BTN} mt-4 w-full`}>
                View Full Audit Log <ChevronRight size={12} className="ml-1" />
              </button>
            </Link>
          </section>

          <div className="space-y-4">
            {/* Deposits vs withdrawals */}
            <section className={`${CARD} p-5 md:p-6`}>
              <CardHeader icon={Scale} title="Deposits vs withdrawals" />
              <div className="space-y-4">
                {[
                  { label: "Deposits", value: overviewStats.totalDeposits, bar: "bg-emerald-400", text: "text-emerald-600 dark:text-emerald-400" },
                  { label: "Withdrawals", value: overviewStats.totalWithdrawals, bar: "bg-red-500", text: "text-red-500" },
                ].map((f) => (
                  <div key={f.label} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={LABEL}>{f.label}</span>
                      <span className={`text-xs font-extrabold tabular-nums ${f.text}`}>{fmt(f.value)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted dark:bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${f.bar} transition-all duration-1000 ease-out`}
                        style={{ width: mounted ? `${(f.value / flowMax) * 100}%` : "0%" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Trust stats */}
            <section className={`${CARD} p-4`}>
              <div className="grid grid-cols-3 gap-0 divide-x divide-border dark:divide-white/[0.07]">
                {[
                  { icon: ShieldCheck, label: "Capital Safe", value: "100%" },
                  { icon: Clock, label: "Coverage", value: "24/7" },
                  { icon: Gift, label: "Bonuses", value: "3 Active" },
                ].map((s) => (
                  <div key={s.label} className="flex flex-col items-center text-center px-2 py-2">
                    <div className={`w-8 h-8 rounded-lg ${GREEN_TILE} flex items-center justify-center mb-2`}>
                      <s.icon size={14} className={ACCENT} />
                    </div>
                    <p className={`text-sm font-extrabold ${ACCENT}`}>{s.value}</p>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mt-0.5">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}