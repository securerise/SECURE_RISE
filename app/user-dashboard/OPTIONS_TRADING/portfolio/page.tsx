"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import MostTradedMarkets from "@/components/user-dashboard/MostTradedMarkets";
import {
  Eye,
  EyeOff,
  RefreshCcw,
  CandlestickChart,
  ArrowLeftRight,
  Clock,
  ShieldCheck,
  Pencil,
  X,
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

const CHIP =
  "inline-flex items-center rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground " +
  "dark:border-white/[0.08] dark:bg-white/[0.04]";

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function MarketsHomePage() {
  const [mode, setMode] = useState<"real" | "demo">("real");
  const [hidden, setHidden] = useState(false);
  const [balances, setBalances] = useState<{ account: number; demo: number; live: number } | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [editingDemo, setEditingDemo] = useState(false);
  const [demoInput, setDemoInput] = useState("");
  const [savingDemo, setSavingDemo] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferDir, setTransferDir] = useState<"to-live" | "to-account">("to-live");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferring, setTransferring] = useState(false);

  const fetchBalance = useCallback(async () => {
    setLoadingBalance(true);
    try {
      const res = await fetch("/api/user-dashboard/trading-balance");
      const json = await res.json();
      if (json.success) {
        setBalances({
          account: json.accountBalance ?? 0,
          demo: json.demoTradingBalance ?? 0,
          live: json.liveTradingBalance ?? 0,
        });
      }
    } catch (e) {
      console.error("Error fetching balances:", e);
    } finally {
      setLoadingBalance(false);
    }
  }, []);

  const saveDemoBalance = async () => {
    const value = parseFloat(demoInput);
    if (isNaN(value) || value < 0) {
      toast.error("Enter a valid non-negative amount");
      return;
    }
    setSavingDemo(true);
    try {
      const res = await fetch("/api/user-dashboard/trading-balance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoTradingBalance: value }),
      });
      const json = await res.json();
      if (json.success) {
        setBalances((b) =>
          b
            ? {
                account: json.accountBalance ?? b.account,
                demo: json.demoTradingBalance ?? b.demo,
                live: json.liveTradingBalance ?? b.live,
              }
            : b
        );
        setEditingDemo(false);
        toast.success("Demo balance updated");
      } else {
        toast.error(json.error || "Failed to update demo balance");
      }
    } catch (e) {
      toast.error("Failed to update demo balance");
    } finally {
      setSavingDemo(false);
    }
  };

  const handleTransfer = async () => {
    const value = parseFloat(transferAmount);
    if (isNaN(value) || value <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setTransferring(true);
    try {
      const res = await fetch("/api/user-dashboard/trading-transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction: transferDir, amount: value }),
      });
      const json = await res.json();
      if (json.success) {
        setBalances((b) =>
          b
            ? {
                account: json.accountBalance ?? b.account,
                demo: b.demo,
                live: json.liveTradingBalance ?? b.live,
              }
            : b
        );
        setShowTransfer(false);
        setTransferAmount("");
        toast.success(
          transferDir === "to-live"
            ? `$${value.toLocaleString()} moved to live trading balance`
            : `$${value.toLocaleString()} moved back to account balance`
        );
      } else {
        toast.error(json.error || "Transfer failed");
      }
    } catch (e) {
      toast.error("Transfer failed");
    } finally {
      setTransferring(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  const activeBalance = mode === "demo" ? balances?.demo : balances?.live;

  return (
    <div className="w-full pt-4 md:pt-8 mb-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* ── Top card ── */}
        <div className={`${CARD} relative p-5 sm:p-6`}>
          <div className="flex items-start justify-between">
            {/* Real / Demo pill */}
            <div className="mx-auto flex items-center rounded-full border border-border bg-muted/40 p-1 dark:border-white/10 dark:bg-white/[0.04]">
              <button
                onClick={() => setMode("real")}
                className={`rounded-full px-5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  mode === "real"
                    ? "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30"
                    : "text-muted-foreground border border-transparent"
                }`}
              >
                Real
              </button>
              <button
                onClick={() => {
                  setMode("demo");
                  setShowTransfer(false);
                }}
                className={`rounded-full px-5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  mode === "demo"
                    ? "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30"
                    : "text-muted-foreground border border-transparent"
                }`}
              >
                Demo
              </button>
            </div>
            {mode === "demo" && (
              <button
                onClick={() => {
                  setDemoInput(String(balances?.demo ?? 0));
                  setEditingDemo(true);
                }}
                className="absolute left-5 top-5 sm:left-6 sm:top-6 rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-emerald-400/40 hover:text-emerald-600 dark:border-white/10 dark:hover:text-emerald-300 cursor-pointer"
                title="Edit demo balance"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => setHidden((h) => !h)}
              className="absolute right-5 top-5 sm:right-6 sm:top-6 rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-emerald-600 dark:border-white/10 dark:hover:text-emerald-300 cursor-pointer"
              title={hidden ? "Show balance" : "Hide balance"}
            >
              {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">
                {mode === "demo" ? "Demo trading balance" : "Live trading balance"}
              </p>
              <div className="mt-1 flex items-center gap-2">
                {loadingBalance ? (
                  <div className="h-9 w-32 animate-pulse rounded bg-muted dark:bg-white/[0.06]" />
                ) : (
                  <>
                    <p className="text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                      {hidden
                        ? "••••••"
                        : (activeBalance ?? 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                      <span className="text-lg">USD</span>
                    </p>
                  </>
                )}
                <button
                  onClick={fetchBalance}
                  className="text-muted-foreground transition-colors hover:text-emerald-600 dark:hover:text-emerald-300 cursor-pointer"
                  title="Refresh"
                >
                  <RefreshCcw className={`h-4 w-4 ${loadingBalance ? "animate-spin" : ""}`} />
                </button>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {loadingBalance ? "Updating…" : "Updated just now"}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/user-dashboard/OPTIONS_TRADING/terminal" className="flex flex-col items-center gap-1.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 transition-colors hover:bg-[#11503d]">
                  <CandlestickChart className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-semibold text-foreground">Trade</span>
              </Link>
              {mode === "real" && (
                <button
                  onClick={() => {
                    setTransferDir("to-live");
                    setTransferAmount("");
                    setShowTransfer(true);
                  }}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted/40 text-foreground transition-colors hover:bg-muted dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]">
                    <ArrowLeftRight className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-foreground">Transfer</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Most traded markets ── */}
        <MostTradedMarkets />

        {/* ── Featured ── */}
        <section>
          <h2 className="mb-3 text-base font-bold tracking-tight text-foreground">Featured</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Rise / Fall */}
            <div className={`${TILE} overflow-hidden`}>
              <div className="relative h-36 bg-black">
                <video
                  src="/VIDEOS/risefall.webm"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-bold text-foreground">Rise / Fall</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Predict whether the market price will rise or fall by the end of your contract.
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <span className={CHIP}>100+ markets</span>
                    <span className={CHIP}>From 1 USD</span>
                  </div>
                  <Link href="/user-dashboard/invest" className={`${SECONDARY_BTN} px-3.5 py-1.5 text-xs`}>
                    Trade now
                  </Link>
                </div>
              </div>
            </div>

            {/* Trade on Gold */}
            <div className={`${TILE} overflow-hidden`}>
              <div className="relative h-36 bg-black">
                <video
                  src="/VIDEOS/trade-on-gold.webm"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-bold text-foreground">Trade on Gold</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Predict whether gold prices will rise or fall. Trade one of the world&apos;s most popular
                  commodities, available 24/5.
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <span className={CHIP}>24/5 trading</span>
                    <span className={CHIP}>From 1 USD</span>
                  </div>
                  <Link href="/user-dashboard/invest" className={`${SECONDARY_BTN} px-3.5 py-1.5 text-xs`}>
                    Trade now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Platforms ── */}
        <section>
          <h2 className="mb-3 text-base font-bold tracking-tight text-foreground">Platforms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Secure Rise Terminal — active */}
            <Link
              href="/user-dashboard/OPTIONS_TRADING/bot"
              className={`${TILE} flex items-start gap-3 p-4 transition-colors hover:border-emerald-400/30`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-400/30 bg-[#0d3b2e]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/BROKER_LOGOS/Securerise.png" alt="Secure Rise" className="h-8 w-8 object-contain rounded-sm" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-foreground">Secure Rise Terminal</p>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" /> Active
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Our own trading terminal. Trade and manage your investments in one place.
                </p>
              </div>
            </Link>

            {/* Deriv — pending */}
            <div className={`${TILE} flex items-start gap-3 p-4 opacity-70 cursor-not-allowed`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted dark:border-white/10 dark:bg-white/[0.04]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/BROKER_LOGOS/deriv.png" alt="Deriv" className="h-7 w-7 rounded-sm object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-foreground">Deriv</p>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-500">
                    <Clock className="h-3 w-3" /> Pending
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Deriv integration is on the way.
                </p>
              </div>
            </div>

            {/* MT5 — pending */}
            <div className={`${TILE} flex items-start gap-3 p-4 opacity-70 cursor-not-allowed`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted dark:border-white/10 dark:bg-white/[0.04]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/BROKER_LOGOS/mt5.png" alt="MT5" className="h-7 w-7 rounded-sm object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-foreground">MT5</p>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-500">
                    <Clock className="h-3 w-3" /> Pending
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  MetaTrader 5 support is on the way.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ── Edit demo balance modal ── */}
      {editingDemo && (
        <div
          className="fixed inset-0 z-[600] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !savingDemo && setEditingDemo(false)}
        >
          <div
            className={`${CARD} relative w-full max-w-md p-6`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setEditingDemo(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-base font-bold tracking-tight text-foreground">
              Edit Demo Balance
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Set your demo trading balance. This is virtual money and does not affect your real funds.
            </p>

            <div className="mt-5">
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                Balance (USD)
              </label>
              <div className="flex items-center rounded-2xl border border-border bg-muted/30 px-4 dark:border-white/[0.08] dark:bg-white/[0.04] focus-within:border-emerald-400/50">
                <span className="text-sm font-bold text-muted-foreground">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={demoInput}
                  onChange={(e) => setDemoInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveDemoBalance()}
                  placeholder="0.00"
                  autoFocus
                  className="w-full bg-transparent py-3 pl-2 text-lg font-bold text-foreground tabular-nums outline-none"
                />
              </div>
            </div>

            <button
              onClick={saveDemoBalance}
              disabled={savingDemo}
              className={`${PRIMARY_BTN} mt-5 w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {savingDemo ? "Saving…" : "Save Balance"}
            </button>
          </div>
        </div>
      )}

      {/* ── Transfer modal ── */}
      {showTransfer && (
        <div
          className="fixed inset-0 z-[600] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !transferring && setShowTransfer(false)}
        >
          <div
            className={`${CARD} relative w-full max-w-md p-6`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowTransfer(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-base font-bold tracking-tight text-foreground">
              Transfer Funds
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Move funds between your account balance and live trading balance.
            </p>

            {/* Direction toggle */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                onClick={() => setTransferDir("to-live")}
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  transferDir === "to-live"
                    ? "border-emerald-400/40 bg-emerald-500/10"
                    : "border-border bg-muted/30 hover:border-emerald-400/20 dark:border-white/[0.08] dark:bg-white/[0.03]"
                }`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Account → Live
                </p>
                <p className="mt-1 text-sm font-bold text-foreground tabular-nums">
                  ${(balances?.account ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-muted-foreground">available</p>
              </button>
              <button
                onClick={() => setTransferDir("to-account")}
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  transferDir === "to-account"
                    ? "border-emerald-400/40 bg-emerald-500/10"
                    : "border-border bg-muted/30 hover:border-emerald-400/20 dark:border-white/[0.08] dark:bg-white/[0.03]"
                }`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Live → Account
                </p>
                <p className="mt-1 text-sm font-bold text-foreground tabular-nums">
                  ${(balances?.live ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-muted-foreground">available</p>
              </button>
            </div>

            {/* Amount */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Amount (USD)
                </label>
                <button
                  onClick={() =>
                    setTransferAmount(
                      String(
                        transferDir === "to-live"
                          ? balances?.account ?? 0
                          : balances?.live ?? 0
                      )
                    )
                  }
                  className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  Max
                </button>
              </div>
              <div className="flex items-center rounded-2xl border border-border bg-muted/30 px-4 dark:border-white/[0.08] dark:bg-white/[0.04] focus-within:border-emerald-400/50">
                <span className="text-sm font-bold text-muted-foreground">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleTransfer()}
                  placeholder="0.00"
                  className="w-full bg-transparent py-3 pl-2 text-lg font-bold text-foreground tabular-nums outline-none"
                />
              </div>
            </div>

            {/* Summary */}
            <div className={`${TILE} mt-4 flex items-center justify-between px-4 py-3`}>
              <span className="text-xs text-muted-foreground">
                {transferDir === "to-live" ? "Account → Live trading" : "Live trading → Account"}
              </span>
              <span className="text-sm font-bold text-foreground tabular-nums">
                ${parseFloat(transferAmount || "0").toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <button
              onClick={handleTransfer}
              disabled={transferring || !transferAmount || parseFloat(transferAmount) <= 0}
              className={`${PRIMARY_BTN} mt-5 w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {transferring
                ? "Transferring…"
                : transferDir === "to-live"
                  ? "Transfer to Live"
                  : "Transfer to Account"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}