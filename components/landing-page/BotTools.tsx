"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Montserrat } from "next/font/google";
import {
  ArrowRight,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  ShieldCheck,
} from "lucide-react";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

type BotModule = {
  name: string;
  engine: string;
  trainingDataset: string;
  executionLayer: string;
  cycleWindow: string;
  signalPrecision: string;
  riskCap: string;
  trainingScope: string;
  summary: string;
  chart?: string;
};

const CHARTS = [
  "/BACKTEST/aurion.png",
  "/BACKTEST/cyptara.png",
  "/BACKTEST/falcon.png",
  "/BACKTEST/indiora.png",
  "/BACKTEST/razor.png",
  "/BACKTEST/vectron.png",
  "/BACKTEST/velorav1.png",
];

const BOT_MODULES: BotModule[] = [
  {
    name: "Multi-Market Liquidity Engine",
    engine: "Core Execution",
    trainingDataset: "10+ Yrs Tick Data",
    executionLayer: "M1 – M15",
    cycleWindow: "24/5 Live",
    signalPrecision: "99.4%",
    riskCap: "1.5% Max",
    trainingScope: "Order Flow",
    summary:
      "Trained on multi-year institutional order-book depth and liquidity sweeps across Volatility indices, major FX pairs, and digital assets.",
    chart: CHARTS[0],
  },
  {
    name: "Session Volatility Neural Net",
    engine: "Regime Detection",
    trainingDataset: "London & NY Sessions",
    executionLayer: "M5 – H1",
    cycleWindow: "Session Sync",
    signalPrecision: "98.8%",
    riskCap: "1.2% Max",
    trainingScope: "Macro Spikes",
    summary:
      "Trained on thousands of London and New York open liquidity bursts to adapt lot sizing automatically during high-volatility windows.",
    chart: CHARTS[1],
  },
  {
    name: "Price Action & Structure AI trained",
    engine: "Pattern Recognition",
    trainingDataset: "4.2M+ Historical Candles",
    executionLayer: "M15 – H4",
    cycleWindow: "Continuous",
    signalPrecision: "97.9%",
    riskCap: "1.0% Max",
    trainingScope: "Market Structure",
    summary:
      "Trained on millions of multi-timeframe price structures, fair-value gaps, and breakout confirmations before triggering any entry.",
    chart: CHARTS[2],
  },
  {
    name: "Dynamic Trailing & Exit Core",
    engine: "Profit Protection",
    trainingDataset: "Tick-Level Reversals",
    executionLayer: "Real-Time Tick",
    cycleWindow: "Sub-Second",
    signalPrecision: "99.1%",
    riskCap: "0.8 Max",
    trainingScope: "Exit Modeling",
    summary:
      "Trained on intraday momentum exhaustion curves to step stop-losses into profit and lock in gains before sudden reversals.",
    chart: CHARTS[3],
  },
  {
    name: "Macro & News Sentiment Filter",
    engine: "Event Shield",
    trainingDataset: "CPI, NFP & FOMC Releases",
    executionLayer: "Pre-News Gate",  
    cycleWindow: "24h Calendar",
    signalPrecision: "99.6%",
    riskCap: "0.5 Max",
    trainingScope: "Event Risk",
    summary:
      "Trained on historical central bank announcements and macroeconomic releases to pause entries ahead of abnormal spread spikes.",
    chart: CHARTS[4],
  },
  {
    name: "Capital & Drawdown Guardian",
    engine: "Risk Architecture",
    trainingDataset: "Monte Carlo Stress Runs",
    executionLayer: "Account Guard",
    cycleWindow: "Every Tick",
    signalPrecision: "100%",
    riskCap: "Protected",
    trainingScope: "Loss Shield",
    summary:
      "Trained across 50,000+ simulated worst-case market shocks to enforce strict position sizing and back SECURE RISE capital protection.",
    chart: CHARTS[5],
  },
  {
    name: "Cross-Asset Correlation Matrix",
    engine: "Portfolio Balance",
    trainingDataset: "Vol 100, FX & Crypto Flows",
    executionLayer: "H1 – H4",
    cycleWindow: "24h Cycle",
    signalPrecision: "98.5%",
    riskCap: "1.4% Max",
    trainingScope: "Correlation",
    summary:
      "Trained on volatility-index price behaviour, macro sentiment flows, and cross-asset correlations to prevent overlapping exposure.",
    chart: CHARTS[6],
  },
  {
    name: "24-Hour Cycle Allocation Bot",
    engine: "Payout Engine",
    trainingDataset: "Automated Ledger Sync",
    executionLayer: "Cycle Settlement",
    cycleWindow: "Every 24h",
    signalPrecision: "99.9%",
    riskCap: "Audited",
    trainingScope: "Yield Routing",
    summary:
      "Executes closed daily trading cycles, reconciles net performance, and credits investor profit distributions every 24 hours.",
    chart: CHARTS[0],
  },
];

const GAP = 24;
const SPEED = 55;
const REPEATS = 3;

function curvePoints(seed: number, up: number) {
  const pts: [number, number][] = [];
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const n = 36;
  let y = 100;
  for (let i = 0; i <= n; i++) {
    const trend = (up / n) * 0.9;
    y -= trend + (rand() - 0.42) * 4;
    pts.push([(i / n) * 300, Math.max(14, Math.min(108, y))]);
  }
  return pts;
}

function MiniChart({ idx }: { idx: number }) {
  const pts = useMemo(() => curvePoints(idx + 3, 95), [idx]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `0,120 ${line} 300,120`;
  const gid = `sr-bot-grad-${idx}`;

  return (
    <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[24, 48, 72, 96].map((y) => (
        <line
          key={y}
          x1="0"
          x2="300"
          y1={y}
          y2={y}
          stroke="currentColor"
          strokeWidth="0.6"
          className="text-emerald-500/20"
        />
      ))}
      {Array.from({ length: 22 }).map((_, i) => (
        <rect
          key={i}
          x={8 + i * 13.5}
          y={120 - (6 + ((i * 37 + idx * 11) % 22))}
          width="5"
          height={6 + ((i * 37 + idx * 11) % 22)}
          fill="#34d399"
          opacity="0.35"
        />
      ))}
      <polygon points={area} fill={`url(#${gid})`} />
      <polyline points={line} fill="none" stroke="#10b981" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function BotModuleCard({ item, idx, width }: { item: BotModule; idx: number; width: number }) {
  const stepNumber = String(idx + 1).padStart(2, "0");

  return (
    <article
      className="group shrink-0 rounded-3xl border border-emerald-500/25 bg-card p-5 shadow-xl shadow-emerald-950/10 transition-all duration-300 hover:border-emerald-400/60"
      style={{ width }}
    >
      {/* Top row */}
      <div className="flex items-center justify-between">
        <span
          className={`${montserrat.className} inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400`}
        >
          <Cpu size={14} />
          Module {stepNumber} · {item.engine}
        </span>
      </div>

      <h3 className={`${montserrat.className} mt-3 text-xl font-extrabold tracking-tight text-foreground`}>
        {item.name}
      </h3>
      <p className="mt-0.5 text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80">
        {item.trainingDataset} · {item.executionLayer} · {item.cycleWindow}
      </p>

      <div className="my-4 h-px bg-border" />

      {/* Chart / Neural Visual */}
      <div className="relative h-[145px] w-full overflow-hidden rounded-xl border border-emerald-500/20 bg-gradient-to-b from-emerald-950 via-emerald-900/40 to-transparent">
        {item.chart ? (
          <Image src={item.chart} alt={`${item.name} model telemetry`} fill className="object-cover opacity-90" />
        ) : (
          <MiniChart idx={idx} />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-transparent to-emerald-950/30" />
        <span className="absolute left-2.5 top-2 inline-flex items-center gap-1 rounded-md bg-emerald-950/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-sm">
          <Database size={10} />
          {item.trainingScope} Model
        </span>
      </div>

      {/* Summary of how it works & what it's trained on */}
      <p className="mt-3.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
        {item.summary}
      </p>

      {/* Telemetry Stats */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-border bg-muted/40 px-2.5 py-2.5">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Execution</p>
          <p className="mt-1 text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{item.signalPrecision}</p>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 px-2.5 py-2.5">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Risk Cap</p>
          <p className="mt-1 text-sm font-extrabold text-foreground">{item.riskCap}</p>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2.5">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Trained On
          </p>
          <p className="mt-1 truncate text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
            {item.trainingScope}
          </p>
        </div>
      </div>

      {/* CTA */}
      <Link
        href="/auth-page/register"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 py-3 text-sm font-bold text-emerald-50 shadow-md shadow-emerald-950/30 transition-all hover:from-emerald-500 hover:via-emerald-600 hover:to-emerald-800 active:scale-[0.98]"
      >
        <ShieldCheck size={16} />
        Activate SR Broker Bot
      </Link>
    </article>
  );
}

export default function BrokerBotArchitecture() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [vw, setVw] = useState(0);
  const [paused, setPaused] = useState(false);

  const N = BOT_MODULES.length;
  const slides = useMemo(() => Array.from({ length: REPEATS }, () => BOT_MODULES).flat(), []);

  const posRef = useRef(0);
  const pausedRef = useRef(false);
  const setWidthRef = useRef(0);
  const manualRef = useRef<{ from: number; to: number; start: number; dur: number } | null>(null);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setVw(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const visible = vw < 640 ? 1.12 : vw < 1024 ? 2.15 : vw < 1280 ? 3.15 : vw < 1600 ? 4.15 : 5;
  const cardW = vw ? (vw - GAP * (Math.ceil(visible) - 1)) / visible : 320;
  const step = cardW + GAP;
  const setWidth = N * step;

  useEffect(() => {
    setWidthRef.current = setWidth;
    pausedRef.current = paused;
  }, [setWidth, paused]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(64, t - last);
      last = t;
      const sw = setWidthRef.current;
      if (sw > 0 && trackRef.current) {
        if (manualRef.current) {
          const m = manualRef.current;
          const k = Math.min(1, (t - m.start) / m.dur);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          posRef.current = m.from + (m.to - m.from) * e;
          if (k >= 1) {
            posRef.current = ((posRef.current % sw) + sw) % sw;
            manualRef.current = null;
          }
        } else if (!pausedRef.current) {
          posRef.current = (posRef.current + (SPEED * dt) / 1000) % sw;
        }
        trackRef.current.style.transform = `translate3d(${-posRef.current}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const glideTo = useCallback((target: number) => {
    manualRef.current = { from: posRef.current, to: target, start: performance.now(), dur: 650 };
  }, []);

  const next = useCallback(() => glideTo(posRef.current + step), [glideTo, step]);

  const prev = useCallback(() => {
    const p = posRef.current;
    const sw = setWidthRef.current;
    glideTo(p - step + (p < step && sw > 0 ? sw : 0));
  }, [glideTo, step]);

  return (
    <section id="broker-bot" className="relative mx-auto max-w-full overflow-hidden bg-background py-16 md:py-12">
      <div className="relative z-10 mx-auto max-w-full px-4 lg:px-10">
        {/* Header */}
        <div className="mb-5 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">

            <h2
              className={`${montserrat.className} text-2xl font-black leading-[1.1] uppercase tracking-tight text-foreground md:text-2xl`}
            >
              How Our Broker Bot Works &amp; What It&apos;s Trained With.
            </h2>

            <p className="mt-2 max-w-2xl text-base text-muted-foreground md:text-lg">
              The SR Trading Bot trades your funded broker account on Volatility 100 — trained on 10+ years of
              institutional order flow, 4.2M+ historical candles, macro news events, and 50,000+ Monte Carlo risk
              simulations to execute automated trading cycles.
            </p>
          </div>
        </div>

        {/* Slider */}
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div
            ref={viewportRef}
            className="overflow-hidden py-6"
            style={{
              WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
              maskImage: "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
            }}
          >
            <div
              ref={trackRef}
              className="flex will-change-transform"
              style={{ gap: GAP, transform: "translate3d(0,0,0)" }}
            >
              {slides.map((item, i) => (
                <BotModuleCard key={`${item.name}-${i}`} item={item} idx={i % N} width={cardW} />
              ))}
            </div>
          </div>

          {/* Arrows */}
          <button
            onClick={prev}
            aria-label="Previous bot module"
            className="absolute left-0 top-1/2 z-20 flex h-12 w-12 -translate-x-1/3 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-emerald-500/35 bg-card text-emerald-600 shadow-xl shadow-emerald-950/20 transition-all hover:scale-105 hover:bg-gradient-to-br hover:from-emerald-600 hover:to-emerald-800 hover:text-emerald-50 dark:text-emerald-400"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            aria-label="Next bot module"
            className="absolute right-0 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 translate-x-1/3 cursor-pointer items-center justify-center rounded-full border border-emerald-500/35 bg-card text-emerald-600 shadow-xl shadow-emerald-950/20 transition-all hover:scale-105 hover:bg-gradient-to-br hover:from-emerald-600 hover:to-emerald-800 hover:text-emerald-50 dark:text-emerald-400"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Footer link + note */}
        <div className="mt-2 text-center">
          <Link
            href="/auth-page/register"
            className={`${montserrat.className} group inline-flex items-center gap-2 border-b-2 border-emerald-500 pb-1 text-sm font-bold text-foreground transition-colors hover:text-emerald-600 dark:hover:text-emerald-400`}
          >
            Start a trading cycle with the SR Broker Bot
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="mt-3 text-sm italic text-muted-foreground">
            Every active cycle is governed by automated risk controls and backed by SECURE RISE capital protection.
          </p>
        </div>
      </div>
    </section>
  );
}