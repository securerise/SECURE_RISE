"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Image as ImageIcon,
  TrendingUp,
  TrendingDown,
  Wallet,
  Percent,
  Download,
  X,
  Loader2,
  BarChart3,
} from "lucide-react";

// ─── DESIGN TOKENS (same family as transactions / my-investments) ────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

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

// ─── TYPES ───────────────────────────────────────────────────────────────────
type Report = {
  _id: string;
  accountMode: string;
  status: string;
  botRunId: string;
  markets?: string[];
  stakeAmount?: number | null;
  takeProfit?: number | null;
  stopLoss?: number | null;
  netProfitLoss?: number | null;
  totalTrades?: number | null;
  winningTrades?: number | null;
  losingTrades?: number | null;
  winRate?: number | null;
  totalStaked?: number | null;
  startingBalance?: number | null;
  endingBalance?: number | null;
  sessionStartedAt?: string | null;
  sessionCompletedAt?: string | null;
  completionReason?: string | null;
  createdAt?: string;
  imageUrl: string;
};

type Mode = "all" | "demo" | "live";

const fmtUsd = (v?: number | null, signed = false) => {
  if (v === null || v === undefined) return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return "—";
  return `${signed && n > 0 ? "+" : signed && n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const fmtDate = (iso?: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const marketLabel = (markets?: string[]) =>
  markets?.length ? markets.join(", ") : "Volatility Indices";

export default function ReportLibraryPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [mode, setMode] = useState<Mode>("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Report | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = mode === "all" ? "" : `?accountMode=${mode}`;
      const res = await fetch(`/api/user/trading-reports${qs}`, { cache: "no-store" });
      const data = await res.json();
      if (data?.success) setReports(data.reports || []);
      else setReports([]);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch; setState runs after await
    load();
  }, [load]);

  const netPositive = (r: Report) => Number(r.netProfitLoss ?? 0) >= 0;

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Report Library
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm whitespace-nowrap">
                Your completed trading session reports
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          {/* All / Demo / Live toggle */}
          <div className={PILL_WRAP}>
            {(["all", "demo", "live"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={PILL_BTN(mode === m)}
              >
                {m === "all" ? "All" : m === "live" ? "Real" : "Demo"}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        ) : reports.length === 0 ? (
          <div className={`${CARD} flex flex-col items-center justify-center py-20 px-6 text-center`}>
            <div className={`rounded-2xl p-4 ${GREEN_TILE} mb-4`}>
              <ImageIcon className={`w-8 h-8 ${ACCENT}`} />
            </div>
            <h2 className="text-lg font-bold text-foreground">No reports yet</h2>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              When your trading bot finishes a session, a performance report
              will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {reports.map((r) => {
              const win = netPositive(r);
              return (
                <button
                  key={r._id}
                  onClick={() => setSelected(r)}
                  className={`${CARD} group overflow-hidden text-left transition-all hover:border-emerald-400/40 hover:-translate-y-0.5`}
                >
                  <div className="relative aspect-[4/5] w-full bg-black/40 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.imageUrl}
                      alt="Trading session report"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${
                        r.accountMode === "live"
                          ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                          : "border-white/15 bg-black/40 text-white/80"
                      }`}
                    >
                      {r.accountMode === "live" ? "Real" : "Demo"}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-foreground truncate">
                        {marketLabel(r.markets)}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-sm font-extrabold ${
                          win ? "text-emerald-500" : "text-red-500"
                        }`}
                      >
                        {win ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {fmtUsd(r.netProfitLoss, true)}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {fmtDate(r.sessionCompletedAt || r.createdAt)} •{" "}
                      {r.totalTrades ?? 0} trades
                      {r.winRate != null ? ` • ${Number(r.winRate).toFixed(0)}% win` : ""}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className={`${CARD} relative w-full max-w-3xl max-h-[90vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-border dark:border-white/[0.07]">
              <div>
                <h2 className="text-lg font-extrabold text-foreground">
                  Session Report
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {marketLabel(selected.markets)} •{" "}
                  {selected.accountMode === "live" ? "Real" : "Demo"} •{" "}
                  {fmtDate(selected.sessionCompletedAt || selected.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={selected.imageUrl}
                  download={`secure-rise-report-${selected._id}.png`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-5 grid md:grid-cols-2 gap-6">
              <div className="rounded-2xl overflow-hidden bg-black/40 border border-border dark:border-white/[0.07]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.imageUrl}
                  alt="Trading session report"
                  className="w-full h-auto"
                />
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      icon: selected.netProfitLoss != null && Number(selected.netProfitLoss) >= 0 ? TrendingUp : TrendingDown,
                      label: "Net P/L",
                      value: fmtUsd(selected.netProfitLoss, true),
                      color: Number(selected.netProfitLoss ?? 0) >= 0 ? "text-emerald-500" : "text-red-500",
                    },
                    {
                      icon: Wallet,
                      label: "End Balance",
                      value: fmtUsd(selected.endingBalance),
                      color: "text-foreground",
                    },
                    {
                      icon: BarChart3,
                      label: "Trades",
                      value: String(selected.totalTrades ?? 0),
                      color: "text-foreground",
                    },
                    {
                      icon: Percent,
                      label: "Win Rate",
                      value: selected.winRate != null ? `${Number(selected.winRate).toFixed(1)}%` : "—",
                      color: "text-foreground",
                    },
                    {
                      icon: Wallet,
                      label: "Amount Staked",
                      value: fmtUsd(selected.totalStaked),
                      color: "text-foreground",
                    },
                    {
                      icon: ImageIcon,
                      label: "Stake / TP / SL",
                      value: `${fmtUsd(selected.stakeAmount)} / ${fmtUsd(selected.takeProfit)} / ${fmtUsd(selected.stopLoss)}`,
                      color: "text-foreground",
                    },
                  ].map((s, i) => (
                    <div key={i} className="rounded-2xl border border-border dark:border-white/[0.07] bg-muted/30 dark:bg-white/[0.03] p-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <s.icon className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">{s.label}</span>
                      </div>
                      <p className={`text-sm font-extrabold mt-1 ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-border dark:border-white/[0.07] bg-muted/30 dark:bg-white/[0.03] p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Session started</span>
                    <span className="font-semibold text-foreground">{fmtDate(selected.sessionStartedAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Session completed</span>
                    <span className="font-semibold text-foreground">{fmtDate(selected.sessionCompletedAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completion reason</span>
                    <span className="font-semibold text-foreground capitalize">
                      {(selected.completionReason || "manual").replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Markets</span>
                    <span className="font-semibold text-foreground text-right max-w-[60%]">
                      {marketLabel(selected.markets)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
