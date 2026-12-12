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
  CandlestickChart,
  Play,
  Pause,
  Download,
  Eye,
  Minus,
  Plus,
  Crosshair,
  Check,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Bot,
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

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PRIMARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-emerald-400/30 " +
  "bg-[#0d3b2e] text-emerald-100 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98]";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08]";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── MOCK MARKET CONFIG (2-second-tick Volatility Indices only) ──────────────
// step = typical % move per tick (mock only)
const MARKETS = [
  { symbol: "R_10", name: "Volatility 10 Index", badge: "10", base: 6182.45, step: 0.012 },
  { symbol: "R_25", name: "Volatility 25 Index", badge: "25", base: 960847.22, step: 0.006 },
  { symbol: "R_50", name: "Volatility 50 Index", badge: "50", base: 3208.45, step: 0.02 },
  { symbol: "R_75", name: "Volatility 75 Index", badge: "75", base: 412806.35, step: 0.03 },
  { symbol: "R_100", name: "Volatility 100 Index", badge: "100", base: 490.5, step: 0.04 },
];

const STAKE = 1;
const PAYOUT_RATE = 1.95;
const TICK_MS = 2000;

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
};

type JournalEntry = {
  id: string;
  time: number;
  msg: string;
  kind: "info" | "win" | "loss";
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2;

const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

const fmt = (n: number, d = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtTime = (ms: number) => new Date(ms).toISOString().slice(11, 19);
const fmtDateTime = (ms: number) => {
  const iso = new Date(ms).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)}`;
};

const marketOf = (symbol: string) => MARKETS.find((m) => m.symbol === symbol)!;

let idCounter = 0;
const uid = () => `${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

// ─── CHART ───────────────────────────────────────────────────────────────────
function TerminalChart({
  ticks,
  trades,
  symbol,
}: {
  ticks: Tick[];
  trades: Trade[];
  symbol: string;
}) {
  const n = ticks.length;
  if (n < 2) return null;

  const prices = ticks.map((t) => t.p);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const pad = (hi - lo || 1) * 0.12;
  const min = lo - pad;
  const max = hi + pad;

  // The line fills 78% of the width; the rest is empty space like the reference
  const xOf = (i: number) => (i / (n - 1)) * 78;
  const yOf = (p: number) => 100 - ((p - min) / (max - min)) * 100;

  const line = ticks
    .map((t, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(3)},${yOf(t.p).toFixed(3)}`)
    .join(" ");
  const area = `${line} L${xOf(n - 1).toFixed(3)},100 L0,100 Z`;

  const lastP = prices[n - 1];
  const lastX = xOf(n - 1);
  const lastY = yOf(lastP);

  const yLabels = Array.from({ length: 5 }, (_, i) => {
    const v = lo + (i / 4) * (hi - lo);
    return { v, top: yOf(v) };
  });

  const xLabels = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const i = Math.round(f * (n - 1));
    return { left: xOf(i), t: ticks[i].t };
  });

  const start = ticks[0].t;
  const markers = trades
    .filter((tr) => tr.symbol === symbol && tr.openedAt >= start)
    .map((tr) => {
      const idx = ticks.findIndex((tk) => tk.t >= tr.openedAt);
      return idx < 0 ? null : { tr, left: xOf(idx), top: yOf(tr.entry) };
    })
    .filter(Boolean) as { tr: Trade; left: number; top: number }[];

  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 bottom-7">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible text-emerald-600 dark:text-emerald-300"
        >
          <defs>
            <linearGradient id="termArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yLabels.map((l, i) => (
            <line
              key={`h${i}`}
              x1="0"
              x2="100"
              y1={l.top}
              y2={l.top}
              stroke="currentColor"
              strokeOpacity="0.07"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {xLabels.map((l, i) => (
            <line
              key={`v${i}`}
              x1={l.left}
              x2={l.left}
              y1="0"
              y2="100"
              stroke="currentColor"
              strokeOpacity="0.07"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          <path d={area} fill="url(#termArea)" />
          <path
            d={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={lastX}
            x2="100"
            y1={lastY}
            y2={lastY}
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Y axis labels */}
        {yLabels.map((l, i) => (
          <span
            key={i}
            className="absolute right-2 -translate-y-1/2 text-[10px] tabular-nums text-muted-foreground"
            style={{ top: `${l.top}%` }}
          >
            {fmt(l.v)}
          </span>
        ))}

        {/* Bot trade markers */}
        {markers.map(({ tr, left, top }) => (
          <span
            key={tr.id}
            title={`${tr.side === "rise" ? "Rise" : "Fall"} @ ${fmt(tr.entry)}`}
            className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background ${
              tr.status === "open"
                ? "bg-amber-400"
                : tr.status === "won"
                ? "bg-emerald-400"
                : "bg-rose-500"
            }`}
            style={{ left: `${left}%`, top: `${top}%` }}
          />
        ))}

        {/* Live dot */}
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${lastX}%`, top: `${lastY}%` }}
        >
          <span className="absolute inset-0 -m-1.5 h-4 w-4 animate-ping rounded-full bg-emerald-400/40" />
          <span className="relative block h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-background" />
        </span>

        {/* Price tag */}
        <span
          className="absolute right-1 -translate-y-1/2 rounded-md border border-emerald-400/30 bg-[#0d3b2e] px-2 py-1 text-xs font-bold tabular-nums text-emerald-100"
          style={{ top: `${lastY}%` }}
        >
          {fmt(lastP)}
        </span>
      </div>

      {/* X axis labels */}
      <div className="absolute inset-x-0 bottom-0 h-7">
        {xLabels.map((l, i) => (
          <span
            key={i}
            className="absolute top-1.5 -translate-x-1/2 text-[10px] tabular-nums text-muted-foreground"
            style={{ left: `${l.left}%` }}
          >
            {fmtTime(l.t)}
          </span>
        ))}
      </div>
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
      className={`group flex w-16 cursor-pointer flex-col items-center gap-1 rounded-2xl border px-2 py-2 text-[10px] font-semibold transition-all ${
        active
          ? "border-emerald-500/30 bg-emerald-900/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-emerald-100"
          : "border-transparent text-muted-foreground hover:bg-emerald-500/[0.06] hover:text-emerald-600 dark:hover:bg-white/[0.04] dark:hover:text-emerald-300"
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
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
        <div className={`relative flex h-9 w-9 items-center justify-center rounded-full ${GREEN_TILE}`}>
          <CandlestickChart className={`h-4 w-4 ${ACCENT}`} />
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

  const ticksRef = useRef<Record<string, Tick[]>>({});
  const tradesRef = useRef<Trade[]>([]);
  const journalRef = useRef<JournalEntry[]>([]);
  const balanceRef = useRef(3774.68);
  const runningRef = useRef(true);
  const tickCounter = useRef(0);

  const [, force] = useState(0);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(true);

  const [view, setView] = useState<"home" | "reports">("home");
  const [symbol, setSymbol] = useState(MARKETS[1].symbol);
  const [selOpen, setSelOpen] = useState(false);
  const [win, setWin] = useState(60);
  const [panelTab, setPanelTab] = useState<"summary" | "transactions" | "journal">("transactions");
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState("English");
  const [confirmReset, setConfirmReset] = useState(false);

  const [filterResult, setFilterResult] = useState<"all" | "won" | "lost">("all");
  const [filterMarket, setFilterMarket] = useState("all");

  const [balances, setBalances] = useState<{ account: number; demo: number; live: number } | null>(null);
  const [accountMode, setAccountMode] = useState<"live" | "demo">("live");

  useEffect(() => {
    fetch("/api/user-dashboard/trading-balance")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setBalances({
            account: j.accountBalance ?? 0,
            demo: j.demoTradingBalance ?? 0,
            live: j.liveTradingBalance ?? 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  const displayBalance = accountMode === "demo" ? balances?.demo : balances?.live;

  const addJournal = (msg: string, kind: JournalEntry["kind"] = "info") => {
    journalRef.current = [{ id: uid(), time: Date.now(), msg, kind }, ...journalRef.current].slice(0, 100);
  };

  // ── Init: seed ticks + history (mock data) ──
  useEffect(() => {
    const now = Date.now();

    MARKETS.forEach((m) => {
      const arr: Tick[] = [];
      let p = m.base;
      for (let i = 150; i >= 0; i--) {
        p = p * (1 + (gauss() * m.step) / 100);
        arr.push({ t: now - i * TICK_MS, p });
      }
      ticksRef.current[m.symbol] = arr;
    });

    const rnd = seeded(42);
    const seed: Trade[] = [];
    for (let i = 0; i < 40; i++) {
      const m = MARKETS[Math.floor(rnd() * MARKETS.length)];
      const side: "rise" | "fall" = rnd() > 0.5 ? "rise" : "fall";
      const entry = m.base * (1 + (rnd() - 0.5) * 0.002);
      const won = rnd() < 0.62;
      const move = entry * ((m.step * (0.5 + rnd())) / 100);
      const exit = (side === "rise") === won ? entry + move : entry - move;
      const opened = now - (41 - i) * 6 * 60 * 1000;
      const payout = won ? STAKE * PAYOUT_RATE : 0;
      seed.push({
        id: uid(),
        symbol: m.symbol,
        side,
        entry,
        exit,
        stake: STAKE,
        payout: won ? payout : undefined,
        profit: won ? payout - STAKE : -STAKE,
        status: won ? "won" : "lost",
        openedAt: opened,
        closedAt: opened + TICK_MS,
      });
    }
    tradesRef.current = seed.reverse();

    addJournal("Bot connected. Scanning Volatility Indices (2s ticks).");
    setReady(true);
  }, []);

  // ── Tick engine (mock): the bot trades on its own ──
  useEffect(() => {
    if (!ready) return;

    const iv = setInterval(() => {
      const now = Date.now();

      MARKETS.forEach((m) => {
        const arr = ticksRef.current[m.symbol];
        const last = arr[arr.length - 1].p;
        arr.push({ t: now, p: last * (1 + (gauss() * m.step) / 100) });
        if (arr.length > 400) arr.shift();
      });
      tickCounter.current += 1;

      // Settle any open contract on the new tick
      tradesRef.current = tradesRef.current.map((tr) => {
        if (tr.status !== "open") return tr;
        const arr = ticksRef.current[tr.symbol];
        const exit = arr[arr.length - 1].p;
        const won = tr.side === "rise" ? exit > tr.entry : exit < tr.entry;
        const payout = won ? tr.stake * PAYOUT_RATE : 0;
        const profit = won ? payout - tr.stake : -tr.stake;
        balanceRef.current += payout;
        addJournal(
          `${marketOf(tr.symbol).name}: contract ${won ? "won" : "lost"} (${profit >= 0 ? "+" : ""}${fmt(profit)} USD)`,
          won ? "win" : "loss"
        );
        return {
          ...tr,
          exit,
          payout: won ? payout : undefined,
          profit,
          status: won ? ("won" as const) : ("lost" as const),
          closedAt: now,
        };
      });

      // Bot opens a new contract every few ticks
      const hasOpen = tradesRef.current.some((t) => t.status === "open");
      if (runningRef.current && !hasOpen && tickCounter.current % 3 === 0) {
        const m = MARKETS[Math.floor(Math.random() * MARKETS.length)];
        const arr = ticksRef.current[m.symbol];
        const last = arr[arr.length - 1].p;
        const ref = arr[arr.length - 4].p;
        const side: "rise" | "fall" = last >= ref ? "rise" : "fall";
        balanceRef.current -= STAKE;
        tradesRef.current = [
          {
            id: uid(),
            symbol: m.symbol,
            side,
            entry: last,
            stake: STAKE,
            status: "open" as const,
            openedAt: now,
          },
          ...tradesRef.current,
        ].slice(0, 500);
        addJournal(`${m.name}: bot opened ${side === "rise" ? "Rise" : "Fall"} @ ${fmt(last)}`);
      }

      force((n) => n + 1);
    }, TICK_MS);

    return () => clearInterval(iv);
  }, [ready]);

  const toggleBot = () => {
    const next = !runningRef.current;
    runningRef.current = next;
    setRunning(next);
    addJournal(next ? "Bot resumed." : "Bot paused. Open contracts will still settle.");
    force((n) => n + 1);
  };

  const handleReset = () => {
    tradesRef.current = [];
    journalRef.current = [];
    addJournal("Statistics reset.");
    setConfirmReset(false);
    toast.success("Statistics reset");
    force((n) => n + 1);
  };

  const exportCsv = () => {
    const rows = [
      ["ID", "Market", "Type", "Entry", "Exit", "Stake", "Payout", "Profit", "Status", "Opened (GMT)"],
      ...tradesRef.current.map((t) => [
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
    a.download = "rise-bot-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Transactions downloaded");
  };

  // ── Derived data ──
  const trades = tradesRef.current;
  const journal = journalRef.current;
  const closed = trades.filter((t) => t.status !== "open");
  const wonCount = closed.filter((t) => t.status === "won").length;
  const lostCount = closed.length - wonCount;
  const totalStake = closed.reduce((s, t) => s + t.stake, 0);
  const totalPayout = closed.reduce((s, t) => s + (t.payout ?? 0), 0);
  const totalPL = closed.reduce((s, t) => s + (t.profit ?? 0), 0);
  const winRate = closed.length ? (wonCount / closed.length) * 100 : 0;
  const openTrade = trades.find((t) => t.status === "open");

  const market = marketOf(symbol);
  const allTicks = ticksRef.current[symbol] || [];
  const ticks = allTicks.slice(-win);
  const lastPrice = ticks.length ? ticks[ticks.length - 1].p : 0;
  const change = ticks.length ? lastPrice - ticks[0].p : 0;
  const changePct = ticks.length && ticks[0].p ? (change / ticks[0].p) * 100 : 0;
  const clock = ticks.length ? fmtDateTime(ticks[ticks.length - 1].t) : "";

  const filteredTrades = trades.filter(
    (t) =>
      (filterResult === "all" || t.status === filterResult) &&
      (filterMarket === "all" || t.symbol === filterMarket)
  );

  const dark = resolvedTheme === "dark";
  const goDashboard = () => router.push("/user-dashboard/dashboard");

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
          <div className={`flex h-9 w-9 items-center justify-center rounded-full ${GREEN_TILE}`}>
            <CandlestickChart className={`h-4 w-4 ${ACCENT}`} />
          </div>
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
          {MARKETS.map((m) => (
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
          ))}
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
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/30 bg-[#0d3b2e] text-sm font-extrabold text-emerald-100">
            SR
          </div>

          <RailBtn icon={Home} label="Home" active={view === "home"} onClick={() => setView("home")} />
          <RailBtn icon={FileText} label="Reports" active={view === "reports"} onClick={() => setView("reports")} />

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

                <div className="absolute inset-0 pt-2 md:pt-16">
                  <TerminalChart ticks={ticks} trades={trades} symbol={symbol} />
                </div>

                {/* Zoom controls */}
                <div className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
                  <button
                    onClick={() => setWin((w) => Math.min(150, w + 30))}
                    className={`${SECONDARY_BTN} h-9 w-9`}
                    title="Zoom out"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <button onClick={() => setWin(60)} className={`${SECONDARY_BTN} h-9 w-9`} title="Reset zoom">
                    <Crosshair className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setWin((w) => Math.max(20, w - 20))}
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
                  <MiniTile label="Bot status" value={running ? "Running" : "Paused"} tone={running ? "up" : undefined} />
                  <MiniTile label="Stake" value={`$${fmt(STAKE)}`} />
                  <MiniTile
                    label="Profit/loss"
                    value={`${totalPL >= 0 ? "+" : ""}${fmt(totalPL)}`}
                    tone={totalPL >= 0 ? "up" : "down"}
                  />
                </div>
                <button onClick={toggleBot} className={`${PRIMARY_BTN} w-full py-3`}>
                  <span className="inline-flex items-center gap-2 text-base">
                    {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {running ? "Pause bot" : "Resume bot"}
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
                      {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {running ? "Pause" : "Resume"}
                    </button>
                    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-3">
                      <span className="text-xs font-semibold text-foreground">
                        {running ? "Bot is running" : "Bot is paused"}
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
                            {running ? "Bot is scanning for the next entry…" : "Bot is paused."}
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
                        {MARKETS.map((m) => {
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

                  {confirmReset ? (
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => setConfirmReset(false)} className={`${SECONDARY_BTN} flex-1 py-2.5`}>
                        Cancel
                      </button>
                      <button onClick={handleReset} className={`${PRIMARY_BTN} flex-1 py-2.5`}>
                        Confirm reset
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmReset(true)} className={`${SECONDARY_BTN} mt-4 w-full py-2.5`}>
                      <RotateCcw className="h-3.5 w-3.5" /> Reset
                    </button>
                  )}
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
                <button onClick={exportCsv} className={`${PRIMARY_BTN} px-5 py-2.5 text-xs`}>
                  <Download className="h-4 w-4" /> Download CSV
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: "Total runs", value: String(trades.length), tone: undefined },
                  { label: "Win rate", value: `${fmt(winRate, 1)}%`, tone: "up" as const },
                  { label: "Won / Lost", value: `${wonCount} / ${lostCount}`, tone: undefined },
                  {
                    label: "Total profit/loss",
                    value: `${totalPL >= 0 ? "+" : ""}${fmt(totalPL)} USD`,
                    tone: totalPL >= 0 ? ("up" as const) : ("down" as const),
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
              <div className="flex flex-wrap items-center gap-2">
                {(["all", "won", "lost"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilterResult(r)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold capitalize transition-all ${
                      filterResult === r
                        ? "border-emerald-500/30 bg-emerald-900/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-emerald-100"
                        : "border-border bg-muted/30 text-muted-foreground hover:text-emerald-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:text-emerald-300"
                    }`}
                  >
                    {r}
                  </button>
                ))}
                <select
                  value={filterMarket}
                  onChange={(e) => setFilterMarket(e.target.value)}
                  className="cursor-pointer rounded-full border border-border bg-muted/30 px-4 py-2 text-xs font-semibold text-foreground outline-none focus:border-emerald-400/40 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <option value="all">All markets</option>
                  {MARKETS.map((m) => (
                    <option key={m.symbol} value={m.symbol}>
                      {m.name}
                    </option>
                  ))}
                </select>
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
                      {filteredTrades.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-14 text-center text-sm text-muted-foreground">
                            No transactions found
                          </td>
                        </tr>
                      ) : (
                        filteredTrades.slice(0, 100).map((t) => (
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
                Showing the latest {Math.min(filteredTrades.length, 100)} of {filteredTrades.length} transactions
              </p>
            </div>
          )}

          {/* Desktop footer status bar */}
          <div
            className={`hidden shrink-0 items-center justify-between border-t px-6 py-2.5 text-[11px] text-muted-foreground md:flex ${DIVIDER}`}
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live
            </span>
            <span className="tabular-nums">{clock} GMT</span>
          </div>
        </div>

        {/* ── Bottom nav (mobile) — matches UserNav style ── */}
        <nav
          className={`flex shrink-0 items-center justify-around border-t bg-background/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.10)_0%,rgba(16,185,129,0.02)_45%,rgba(0,0,0,0)_100%)]`}
        >
          {([
            { icon: Home, label: "Home", active: view === "home", onClick: () => setView("home") },
            { icon: FileText, label: "Reports", active: view === "reports", onClick: () => setView("reports") },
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