"use client";

import React, { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import {
  History,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
} from "lucide-react";
import StatChangeBadge from "@/components/user-dashboard/StatChangeBadge";

// ─── DESIGN TOKENS (same family as gift-member / my-investments) ─────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

// Segmented pill (same as Real/Demo switch)
const PILL_WRAP =
  "inline-flex items-center rounded-full border border-border bg-muted/40 p-1 " +
  "dark:border-white/10 dark:bg-white/[0.04]";

const PILL_BTN = (active: boolean) =>
  `cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-all border ${
    active
      ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/30"
      : "text-muted-foreground border-transparent hover:text-foreground"
  }`;

// ─── TYPES ───────────────────────────────────────────────────────────────────
type Tx = {
  id: string;
  instrument: string;
  contractType?: string;
  direction?: string;
  stake: number;
  currency?: string;
  entryPrice?: number;
  entryEpochMs?: number;
  exitPrice?: number | null;
  exitEpochMs?: number | null;
  potentialPayout?: number;
  actualPayout?: number | null;
  profitLoss?: number | null;
  outcome?: string;
  status: string;
  realExitPrice?: number | null;
  marketOutcome?: string;
  biasedApplied?: boolean;
  createdAt: string;
  settledAt?: string | null;
};

type AccountMode = "live" | "demo";
type ResultFilter = "all" | "won" | "lost" | "open";
type PeriodFilter = "all" | "today" | "yesterday" | "week" | "month";

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n: number, d = 2) =>
  (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });

const fmtDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function inPeriod(iso: string | undefined, p: PeriodFilter): boolean {
  if (p === "all" || !iso) return true;
  const t = new Date(iso).getTime();
  if (isNaN(t)) return false;
  const now = new Date();
  const todayStart = startOfDay(now);
  const dayMs = 86400000;
  if (p === "today") return t >= todayStart;
  if (p === "yesterday") return t >= todayStart - dayMs && t < todayStart;
  if (p === "week") return t >= todayStart - 6 * dayMs;
  if (p === "month") {
    const mStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return t >= mStart;
  }
  return true;
}

const txResult = (t: Tx): "won" | "lost" | "open" =>
  t.status === "open" ? "open" : t.outcome === "won" ? "won" : "lost";

const marketName = (symbol: string) =>
  symbol.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
  const styles =
    status === "won"
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20"
      : status === "lost"
      ? "bg-red-500/10 text-red-500 border-red-500/20"
      : "bg-amber-500/10 text-amber-500 border-amber-500/20";
  const dot =
    status === "won" ? "bg-emerald-400" : status === "lost" ? "bg-red-500" : "bg-amber-500";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

function StatCard({
  icon: Icon,
  value,
  label,
  changePercent,
}: {
  icon: React.ElementType;
  value: string;
  label: string;
  changePercent?: number;
}) {
  return (
    <div className={`${CARD} group px-5 py-3 transition-colors hover:border-emerald-400/40`}>
      {/* TOP: Label + Icon */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className={`${GREEN_TILE} w-8 h-8 rounded-full flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${ACCENT}`} />
        </div>
      </div>

      {/* CENTER: Value */}
      <div className="mb-2">
        <p className="text-xl font-extrabold tracking-tight text-foreground">{value}</p>
      </div>

      {/* BOTTOM: Percentage Indicator */}
      <StatChangeBadge changePercent={changePercent} />
    </div>
  );
}

function DirectionPill({ dir }: { dir?: string }) {
  const up = (dir ?? "").toLowerCase() !== "fall";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        up
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
          : "border-rose-500/20 bg-rose-500/10 text-rose-500"
      }`}
    >
      {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {up ? "Rise" : "Fall"}
    </span>
  );
}

function TxRow({ t }: { t: Tx }) {
  const result = txResult(t);
  const pl = t.status === "open" ? null : (t.profitLoss ?? 0);
  return (
    <tr className="transition-colors hover:bg-emerald-500/[0.04]">
      <td className="px-6 py-4">
        <p className="text-xs font-semibold text-foreground">{fmtDateTime(t.createdAt)}</p>
      </td>
      <td className="px-6 py-4">
        <p className="text-sm font-semibold text-foreground">{marketName(t.instrument)}</p>
        {t.entryPrice != null && (
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {fmt(t.entryPrice)} → {t.exitPrice != null ? fmt(t.exitPrice) : "…"}
          </p>
        )}
      </td>
      <td className="px-6 py-4">
        <DirectionPill dir={t.direction ?? t.contractType} />
      </td>
      <td className="px-6 py-4 text-right">
        <p className="text-sm font-bold text-foreground tabular-nums">
          {fmt(t.stake)} {t.currency ?? "USD"}
        </p>
      </td>
      <td className="px-6 py-4 text-right">
        {pl === null ? (
          <span className="text-xs font-semibold text-muted-foreground">—</span>
        ) : (
          <span
            className={`text-sm font-black tabular-nums ${
              pl >= 0 ? ACCENT : "text-red-500"
            }`}
          >
            {pl >= 0 ? "+" : ""}
            {fmt(pl)}
          </span>
        )}
      </td>
      <td className="px-6 py-4 text-center">
        <StatusPill status={result} />
      </td>
    </tr>
  );
}

function TxCard({ t }: { t: Tx }) {
  const result = txResult(t);
  const pl = t.status === "open" ? null : (t.profitLoss ?? 0);
  return (
    <div className={`${CARD} p-4`}>
      <div className="flex items-center gap-3">
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${GREEN_TILE}`}>
          <Receipt className={`h-4 w-4 ${ACCENT}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground truncate">
            {marketName(t.instrument)}
          </p>
          <p className="text-xs text-muted-foreground truncate">{fmtDateTime(t.createdAt)}</p>
        </div>
        {pl !== null && (
          <span
            className={`text-base font-black tabular-nums ${pl >= 0 ? ACCENT : "text-red-500"}`}
          >
            {pl >= 0 ? "+" : ""}
            {fmt(pl)}
          </span>
        )}
      </div>
      <div className="mt-3 pt-3 border-t border-border dark:border-white/[0.07] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <DirectionPill dir={t.direction ?? t.contractType} />
          <span className="text-[11px] text-muted-foreground tabular-nums">
            Stake {fmt(t.stake)}
          </span>
        </div>
        <StatusPill status={result} />
      </div>
    </div>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function TransactionsPage() {
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [resultFilter, setResultFilter] = useState<ResultFilter>("all");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");

  // Decide default mode: live if the user has ANY live trades, else demo.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(
          "/api/user-dashboard/bot/transactions?accountMode=live&scope=all&limit=1"
        );
        const j = await r.json();
        if (cancelled) return;
        const hasLive = j.success && Array.isArray(j.transactions) && j.transactions.length > 0;
        setMode(hasLive ? "live" : "demo");
      } catch {
        if (!cancelled) setMode("demo");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const [changes, setChanges] = useState<Record<string, number>>({});

  // Fetch all transactions for the selected mode (paginated, capped).
  useEffect(() => {
    if (!mode) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const pcRes = await fetch(`/api/user-dashboard/period-change?accountType=${mode}`);
        const pcJson = await pcRes.json();
        if (!cancelled && pcJson.success) setChanges(pcJson.changes || {});
      } catch { /* badge data is optional */ }
    })();
    (async () => {
      try {
        const all: Tx[] = [];
        let before: string | null = null;
        for (let page = 0; page < 5; page++) {
          const url: string =
            `/api/user-dashboard/bot/transactions?accountMode=${mode}&scope=all&limit=100` +
            (before ? `&before=${encodeURIComponent(before)}` : "");
          const r: Response = await fetch(url);
          const j: { success?: boolean; transactions?: Tx[]; nextCursor?: string | null } =
            await r.json();
          if (!j.success) break;
          all.push(...(j.transactions as Tx[]));
          before = j.nextCursor ?? null;
          if (!before) break;
        }
        if (!cancelled) setTransactions(all);
      } catch (e) {
        console.error("Failed to load transactions", e);
        toast.error("Failed to load transactions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const closed = useMemo(() => transactions.filter((t) => t.status !== "open"), [transactions]);
  const won = closed.filter((t) => txResult(t) === "won").length;
  const lost = closed.length - won;
  const netPL = closed.reduce((s, t) => s + (t.profitLoss ?? 0), 0);
  const totalStaked = transactions.reduce((s, t) => s + (t.stake || 0), 0);
  const winRate = closed.length ? (won / closed.length) * 100 : 0;

  const filtered = useMemo(
    () =>
      transactions.filter(
        (t) =>
          (resultFilter === "all" || txResult(t) === resultFilter) &&
          inPeriod(t.createdAt, periodFilter)
      ),
    [transactions, resultFilter, periodFilter]
  );

  const stats = [
    { label: "Total Trades", value: String(transactions.length), icon: Receipt, changePercent: changes.tradesCount ?? 0 },
    { label: "Win Rate", value: `${fmt(winRate, 1)}%`, icon: TrendingUp, changePercent: changes.tradesWinRate ?? 0 },
    {
      label: "Net Profit/Loss",
      value: `${netPL >= 0 ? "+" : ""}${fmt(netPL)} USD`,
      icon: netPL >= 0 ? ArrowUpRight : ArrowDownRight,
      changePercent: changes.tradesNetPL ?? 0,
    },
    { label: "Won / Lost", value: `${won} / ${lost}`, icon: History, changePercent: changes.tradesClosed ?? 0 },
    { label: "Total Staked", value: `${fmt(totalStaked)} USD`, icon: Wallet, changePercent: changes.tradesStaked ?? 0 },
  ];

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Transactions
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm whitespace-nowrap">
                {mode === "live"
                  ? "Your live trading history"
                  : "Your demo trading history"}
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          {/* Live / Demo toggle */}
          <div className={PILL_WRAP}>
            {(["live", "demo"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={PILL_BTN(mode === m)}
              >
                {m === "live" ? "Real" : "Demo"}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {stats.map((s, i) => (
            <StatCard key={i} icon={s.icon} value={s.value} label={s.label} changePercent={s.changePercent} />
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className={PILL_WRAP}>
            {(["all", "won", "lost", "open"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setResultFilter(r)}
                className={PILL_BTN(resultFilter === r)}
              >
                {r}
              </button>
            ))}
          </div>
          <div className={PILL_WRAP}>
            {(
              [
                ["all", "All time"],
                ["today", "Today"],
                ["yesterday", "Yesterday"],
                ["week", "This week"],
                ["month", "This month"],
              ] as const
            ).map(([p, label]) => (
              <button
                key={p}
                onClick={() => setPeriodFilter(p)}
                className={PILL_BTN(periodFilter === p)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Table (desktop) */}
        <div className={`${CARD} hidden md:block overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border dark:border-white/[0.07]">
                  {["Time", "Market", "Type", "Stake", "P/L", "Result"].map((h, i) => (
                    <th
                      key={h}
                      className={`px-6 py-3.5 text-xs font-semibold text-muted-foreground ${
                        i >= 3 && i <= 4 ? "text-right" : i === 5 ? "text-center" : "text-left"
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-white/[0.06]">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="h-4 w-full rounded bg-muted dark:bg-white/[0.06]" />
                      </td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-14 text-center">
                      <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-border dark:border-white/10 bg-muted dark:bg-white/[0.06] flex items-center justify-center">
                        <Receipt className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-foreground font-semibold mb-1">
                        No transactions found
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {transactions.length === 0
                          ? `No ${mode === "live" ? "live" : "demo"} trades yet`
                          : "Try changing your filters"}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.slice(0, 200).map((t) => <TxRow key={t.id} t={t} />)
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cards (mobile) */}
        <div className="md:hidden space-y-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`${CARD} p-4 animate-pulse`}>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-muted dark:bg-white/[0.06]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-32 bg-muted dark:bg-white/[0.06] rounded" />
                    <div className="h-3 w-44 bg-muted dark:bg-white/[0.06] rounded" />
                  </div>
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className={`${CARD} p-12 text-center`}>
              <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-border dark:border-white/10 bg-muted dark:bg-white/[0.06] flex items-center justify-center">
                <Receipt className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-foreground font-semibold mb-1">No transactions found</p>
              <p className="text-sm text-muted-foreground">
                {transactions.length === 0
                  ? `No ${mode === "live" ? "live" : "demo"} trades yet`
                  : "Try changing your filters"}
              </p>
            </div>
          ) : (
            filtered.slice(0, 200).map((t) => <TxCard key={t.id} t={t} />)
          )}
        </div>

        {!loading && filtered.length > 200 && (
          <p className="text-[11px] text-muted-foreground text-center">
            Showing the latest 200 of {filtered.length} transactions
          </p>
        )}
      </div>
    </div>
  );
}
