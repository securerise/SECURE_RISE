"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowDownCircle,
  ArrowUpRight,
  ChevronRight,
  LineChart,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const PILL_WRAP =
  "inline-flex items-center gap-1 rounded-full bg-muted/40 p-1 border border-border/60 dark:border-white/[0.07]";

const PILL_BTN =
  "px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer";

const DIVIDER = "border-border dark:border-white/[0.06]";

// ─── Types ────────────────────────────────────────────────────────────────────
type AccountMode = "live" | "demo";

interface Tx {
  id: string;
  instrument: string;
  contractType?: string;
  direction?: string;
  stake: number;
  currency?: string;
  entryPrice?: number;
  exitPrice?: number | null;
  potentialPayout?: number;
  actualPayout?: number | null;
  profitLoss?: number | null;
  outcome?: string;
  status: string;
  createdAt: string;
  settledAt?: string | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number, d = 2) =>
  (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });

const fmtTime = (iso?: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

const txResult = (t: Tx): "won" | "lost" | "open" =>
  t.status === "open" ? "open" : t.outcome === "won" ? "won" : "lost";

const marketName = (symbol: string) =>
  symbol.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// ─── Small components ─────────────────────────────────────────────────────────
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

// ─── Component ────────────────────────────────────────────────────────────────
export default function TradingReports() {
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  // Default: real if the user has ANY live trades, else demo.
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

  useEffect(() => {
    if (!mode) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const r = await fetch(
          `/api/user-dashboard/bot/transactions?accountMode=${mode}&scope=all&limit=10`
        );
        const j = await r.json();
        if (cancelled) return;
        if (j.success && Array.isArray(j.transactions)) {
          setTransactions(j.transactions);
        }
      } catch {
        // keep previous data
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const stats = useMemo(() => {
    const closed = transactions.filter((t) => t.status !== "open");
    const won = closed.filter((t) => txResult(t) === "won").length;
    const pl = closed.reduce((s, t) => s + (t.profitLoss ?? 0), 0);
    const staked = transactions.reduce((s, t) => s + (t.stake ?? 0), 0);
    return {
      total: transactions.length,
      won,
      winRate: closed.length ? Math.round((won / closed.length) * 100) : 0,
      pl,
      staked,
    };
  }, [transactions]);

  return (
    <section className="pt-3 border-border dark:border-white/[0.06] hidden md:block lg:block">
      {/* Header — title left, Real/Demo toggle right */}
      <div className="flex items-center justify-between mb-5 gap-2">
        <div className="flex items-center gap-3">
          {/* <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${GREEN_TILE}`}>
            <LineChart className={`w-4 h-4 ${ACCENT}`} />
          </div> */}
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-foreground">
              Trading Reports
            </h2>
            <p className="text-[10px] font-medium text-muted-foreground">
              Latest bot trades · {mode === "live" ? "Real" : mode === "demo" ? "Demo" : "…"} account
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* <Link
            href="/user-dashboard/OPTIONS_TRADING/transactions"
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            View all <ChevronRight className="w-3.5 h-3.5" />
          </Link> */}
          <div className={PILL_WRAP}>
            {(["live", "demo"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`${PILL_BTN} ${
                  mode === m
                    ? "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "live" ? "Real" : "Demo"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary chips */}
      {/* {!loading && transactions.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <div className={`flex items-center gap-2 ${GREEN_TILE} rounded-full px-3 py-1.5`}>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {stats.total} trades
            </span>
          </div>
          <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-full px-3 py-1.5">
            <span className="text-[10px] font-medium text-muted-foreground">
              Win rate {stats.winRate}%
            </span>
          </div>
          <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-full px-3 py-1.5">
            <span className={`text-[10px] font-bold tabular-nums ${stats.pl >= 0 ? ACCENT : "text-red-500"}`}>
              P/L {stats.pl >= 0 ? "+" : ""}${fmt(stats.pl)}
            </span>
          </div>
          <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-full px-3 py-1.5">
            <span className="text-[10px] font-medium text-muted-foreground">
              Staked ${fmt(stats.staked)}
            </span>
          </div>
        </div>
      )} */}

      {/* Table */}
      <div className={`${CARD} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className={`border-b ${DIVIDER}`}>
                {["Time", "Market", "Type", "Entry", "Exit", "Stake", "P/L", "Result"].map((h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${DIVIDER}`}>
              {loading || !mode ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3.5">
                        <div className="h-3.5 bg-muted dark:bg-white/[0.06] rounded w-16" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center">
                    <div className={`mx-auto mb-3 w-11 h-11 rounded-xl ${GREEN_TILE} flex items-center justify-center`}>
                      <LineChart className={`w-5 h-5 ${ACCENT}`} />
                    </div>
                    <p className="text-xs font-bold text-muted-foreground">
                      No {mode === "live" ? "real" : "demo"} trades yet
                    </p>
                    <Link
                      href="/user-dashboard/OPTIONS_TRADING/terminal"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0d3b2e] border border-emerald-400/30 px-4 py-2 text-[11px] font-bold text-emerald-100 hover:bg-[#11503d] transition-colors"
                    >
                      Open terminal <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const result = txResult(t);
                  const pl = t.status === "open" ? null : (t.profitLoss ?? 0);
                  return (
                    <tr key={t.id} className="transition-colors hover:bg-emerald-500/[0.04]">
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground">
                        {fmtTime(t.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <p className="text-xs font-semibold text-foreground">
                          {marketName(t.instrument)}
                        </p>
                        {t.entryPrice != null && (
                          <p className="text-[10px] text-muted-foreground tabular-nums">
                            {fmt(t.entryPrice)} → {t.exitPrice != null ? fmt(t.exitPrice) : "…"}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <DirectionPill dir={t.direction ?? t.contractType} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground">
                        {t.entryPrice != null ? fmt(t.entryPrice) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground">
                        {t.exitPrice != null ? fmt(t.exitPrice) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground">
                        {fmt(t.stake)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {pl === null ? (
                          <span className="text-xs font-semibold text-muted-foreground">—</span>
                        ) : (
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              pl >= 0 ? ACCENT : "text-red-500"
                            }`}
                          >
                            {pl >= 0 ? "+" : ""}
                            {fmt(pl)}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusPill status={result} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
