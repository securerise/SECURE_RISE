"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Flame,
  Users,
  Trophy,
  ArrowRightLeft,
  Wallet,
  Coins,
  Star,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import StatChangeBadge from "@/components/user-dashboard/StatChangeBadge";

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

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 " +
  "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30 text-xs font-bold " +
  "hover:bg-emerald-800/60 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 " +
  "bg-card border border-border text-foreground text-xs font-bold " +
  "dark:border-white/10 dark:bg-white/[0.04] " +
  "hover:border-emerald-400/40 transition-colors cursor-pointer";

// ─── Types & Constants ──────────────────────────────────────────────────────
type XPType = "daily" | "achievement" | "referral";

interface UserBalanceData {
  dailyXP: number;
  achievementXP: number;
  referralXP: number;
  usdtBalance: number;
  conversionRate: number;
}

const EXCHANGE_RATE = 0.02;

const formatNumber = (num: number): string => {
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + "B";
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
};

// ─── XP Pool Config ─────────────────────────────────────────────────────────
const XP_POOLS: { type: XPType; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    type: "daily",
    label: "Daily Streak XP",
    shortLabel: "Daily XP",
    icon: <Flame className="w-4 h-4" />,
  },
  {
    type: "achievement",
    label: "Achievement XP",
    shortLabel: "Achievement XP",
    icon: <Trophy className="w-4 h-4" />,
  },
  {
    type: "referral",
    label: "Referral XP",
    shortLabel: "Referral XP",
    icon: <Users className="w-4 h-4" />,
  },
];

// ─── Component ───────────────────────────────────────────────────────────────
const DailyStreakPage = () => {

  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [balances, setBalances] = useState<UserBalanceData>({
    dailyXP: 0,
    achievementXP: 0,
    referralXP: 0,
    usdtBalance: 0,
    conversionRate: 0.02,
  });

  const [selectedXPType, setSelectedXPType] = useState<XPType>("daily");
  const [xpInput, setXpInput] = useState<string>("");
  const [changes, setChanges] = useState<Record<string, number>>({});

  const selectedPool = XP_POOLS.find((p) => p.type === selectedXPType)!;
  const currentMaxXP =
    selectedXPType === "daily"
      ? balances.dailyXP
      : selectedXPType === "achievement"
      ? balances.achievementXP
      : balances.referralXP;

  const numericXPInput = Number(xpInput) || 0;
  const estimatedUSDT = (numericXPInput * EXCHANGE_RATE).toFixed(2);
  const progressPct = currentMaxXP > 0 ? Math.min((numericXPInput / currentMaxXP) * 100, 100) : 0;

  useEffect(() => {
    const fetchBalanceData = async () => {
      try {
        const response = await fetch("/api/user-dashboard/xp-balance");
        const result = await response.json();
        if (result.success) {
          setBalances({
            dailyXP: result.data.dailyXP,
            achievementXP: result.data.achievementXP,
            referralXP: result.data.referralXP || 0,
            usdtBalance: result.data.accountBalance,
            conversionRate: result.data.conversionRate,
          });
        }
      } catch (error) {
        console.error("Error fetching balance data:", error);
        toast.error("Error", { description: "Failed to load balance data. Please refresh.", duration: 3000 });
      } finally {
        setLoading(false);
      }
    };
    fetchBalanceData();
    fetch("/api/user-dashboard/period-change")
      .then((r) => r.json())
      .then((d) => { if (d.success) setChanges(d.changes || {}); })
      .catch(() => {});
  }, []);

  const handleSetMax = () => setXpInput(currentMaxXP.toString());

  const handleRedeemExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (numericXPInput <= 0) {
      toast.error("Invalid Amount", { description: "Please enter an XP amount greater than 0.", duration: 3000 });
      return;
    }
    if (numericXPInput > currentMaxXP) {
      toast.error("Insufficient Balance", {
        description: `You don't have enough ${selectedXPType} XP to complete this conversion.`,
        duration: 4000,
      });
      return;
    }
    setRedeeming(true);
    try {
      const response = await fetch("/api/user-dashboard/redeem-xp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xpType: selectedXPType, xpAmount: numericXPInput }),
      });
      const result = await response.json();
      if (result.success) {
        const convertedUSDT = numericXPInput * EXCHANGE_RATE;
        setBalances((prev) => ({
          ...prev,
          dailyXP: selectedXPType === "daily" ? prev.dailyXP - numericXPInput : prev.dailyXP,
          achievementXP: selectedXPType === "achievement" ? prev.achievementXP - numericXPInput : prev.achievementXP,
          referralXP: selectedXPType === "referral" ? prev.referralXP - numericXPInput : prev.referralXP,
          usdtBalance: prev.usdtBalance + convertedUSDT,
        }));
        toast.success("Redemption Successful!", {
          description: `Exchanged ${numericXPInput.toLocaleString()} ${selectedXPType.toUpperCase()} XP → +$${convertedUSDT.toFixed(2)} USDT`,
          duration: 4000,
        });
        setXpInput("");
      } else {
        toast.error("Redemption Failed", { description: result.message || "Something went wrong. Please try again.", duration: 4000 });
      }
    } catch {
      toast.error("Error", { description: "Failed to process redemption. Please try again.", duration: 4000 });
    } finally {
      setRedeeming(false);
    }
  };

  // ─── Stat Cards (4 only) ─────────────────────────────────────────────────
  const statCards = [
    {
      label: "Account Balance",
      value: `$${formatNumber(balances.usdtBalance)}`,
      sub: "USDT",
      icon: Wallet,
      changePercent: changes.accountBalance ?? 0,
    },
    {
      label: "Daily XP",
      value: formatNumber(balances.dailyXP),
      sub: "XP",
      icon: Flame,
      changePercent: changes.xpEarned ?? 0,
    },
    {
      label: "Achievement XP",
      value: formatNumber(balances.achievementXP),
      sub: "XP",
      icon: Trophy,
      changePercent: 0,
    },
    {
      label: "Referral XP",
      value: formatNumber(balances.referralXP),
      sub: "XP",
      icon: Users,
      changePercent: 0,
    },
  ];

  return (
    <div className="w-full pt-4 md:pt-8">
          <div className="max-w-7xl mx-auto space-y-8 mb-5 lg:mb-0">

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                  Redeem Rewards
                </h1>
                <div className="flex items-center gap-4 mt-1">
                  <p className="text-muted-foreground text-sm whitespace-nowrap">
                    Convert XP into tradeable USDT · Instant settlement
                  </p>
                  <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
                </div>
              </div>

              {/* Live rate badge */}
              <div className={`${SECONDARY_BTN} w-full sm:w-auto justify-between sm:justify-center`}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Live Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">50 XP</span>
                  <ArrowRightLeft className="w-3 h-3 text-muted-foreground" />
                  <span className={`text-xs font-bold ${ACCENT}`}>$1.00 USDT</span>
                </div>
              </div>
            </div>

            {/* ── 4 Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((card, i) => (
                <div
                  key={i}
                  className={`${CARD} group px-5 py-3 transition-colors hover:border-emerald-400/40`}
                >
                  {/* TOP: Label + Icon */}
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                    <div className={`${GREEN_TILE} w-8 h-8 rounded-full flex items-center justify-center`}>
                      <card.icon className={`w-4 h-4 ${ACCENT}`} />
                    </div>
                  </div>

                  {/* CENTER: Value */}
                  <div className="mb-2">
                    <p className="text-xl font-extrabold tracking-tight text-foreground">
                      {card.value}
                      <span className="text-xs font-medium text-muted-foreground ml-1.5">{card.sub}</span>
                    </p>
                  </div>

                  {/* BOTTOM: Percentage Indicator */}
                  <StatChangeBadge changePercent={card.changePercent} />
                </div>
              ))}
            </div>

            {/* ── Main Exchange Panel (two-column on lg) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

              {/* Left: Swap Engine */}
              <div className={`lg:col-span-3 ${CARD} overflow-hidden`}>
                {/* Terminal header bar */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-border dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${GREEN_TILE}`}>
                      <ArrowRightLeft className={`w-3.5 h-3.5 ${ACCENT}`} />
                    </div>
                    <span className="text-xs font-bold text-foreground">
                      XP → USDT Swap Engine
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${ACCENT}`}>
                    Instant
                  </span>
                </div>

                <div className="p-5 md:p-7 space-y-5">
                  {/* FROM: XP Pool selector */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        From
                      </label>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Available:{" "}
                        <span className={ACCENT}>
                          {currentMaxXP.toLocaleString()} XP
                        </span>
                      </span>
                    </div>

                    {/* Custom Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setDropdownOpen((o) => !o)}
                        className="w-full flex items-center justify-between gap-3 bg-background dark:bg-white/[0.03] border border-border dark:border-white/[0.08] rounded-2xl px-4 py-3 hover:border-emerald-400/40 transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-1.5 rounded-lg ${GREEN_TILE} ${ACCENT}`}>
                            {selectedPool.icon}
                          </div>
                          <div className="text-left">
                            <p className="text-xs font-bold">{selectedPool.label}</p>
                            <p className="text-[10px] text-muted-foreground font-medium">
                              {currentMaxXP.toLocaleString()} XP available
                            </p>
                          </div>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                      </button>

                      {dropdownOpen && (
                        <div className={`${CARD} absolute top-full left-0 right-0 mt-1.5 overflow-hidden z-50 shadow-xl`}>
                          {XP_POOLS.map((pool) => {
                            const bal = pool.type === "daily" ? balances.dailyXP : pool.type === "achievement" ? balances.achievementXP : balances.referralXP;
                            return (
                              <button
                                key={pool.type}
                                type="button"
                                onClick={() => {
                                  setSelectedXPType(pool.type);
                                  setXpInput("");
                                  setDropdownOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/10 transition-colors cursor-pointer ${selectedXPType === pool.type ? "bg-emerald-500/5" : ""}`}
                              >
                                <div className={`p-1.5 rounded-lg ${GREEN_TILE} ${ACCENT}`}>{pool.icon}</div>
                                <div className="text-left flex-1">
                                  <p className="text-xs font-bold">{pool.label}</p>
                                  <p className="text-[10px] text-muted-foreground font-medium">{bal.toLocaleString()} XP</p>
                                </div>
                                {selectedXPType === pool.type && <CheckCircle2 className={`w-4 h-4 ${ACCENT}`} />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>



                    {/* XP Amount Input */}
                    <div className="relative mt-1">
                      <input
                        type="number"
                        placeholder="0"
                        value={xpInput}
                        min="0"
                        max={currentMaxXP}
                        onChange={(e) => setXpInput(e.target.value)}
                        className="w-full bg-background dark:bg-white/[0.03] border border-border dark:border-white/[0.08] rounded-2xl pl-4 pr-20 py-3 text-2xl font-extrabold tracking-tight focus:outline-none focus:border-emerald-400/50 transition-all placeholder:text-muted-foreground/30"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSetMax}
                          className={`${SECONDARY_BTN} !px-3 !py-1 !text-[10px]`}
                        >
                          Max
                        </button>
                        <span className="text-[10px] font-bold text-muted-foreground">XP</span>
                      </div>
                    </div>



                    {/* Progress bar */}
                    <div className="w-full h-1.5 bg-muted/50 dark:bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300 bg-emerald-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="text-[10px] font-medium text-muted-foreground text-right">
                      {progressPct.toFixed(0)}% of balance
                    </p>
                  </div>




                  {/* Arrow divider */}
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${GREEN_TILE} shrink-0`}>
                      <Coins className={`w-4 h-4 ${ACCENT}`} />
                    </div>
                    <div className="flex-1 h-px bg-border dark:bg-white/[0.07]" />
                    <div className={`p-2 rounded-lg ${GREEN_TILE} shrink-0`}>
                      <ArrowRightLeft className={`w-4 h-4 ${ACCENT}`} />
                    </div>
                    <div className="flex-1 h-px bg-border dark:bg-white/[0.07]" />
                    <div className={`p-2 rounded-lg ${GREEN_TILE} shrink-0`}>
                      <Wallet className={`w-4 h-4 ${ACCENT}`} />
                    </div>
                  </div>




                  {/* TO: USDT output */}
                  <div className="space-y-2">
  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block">
    To
  </label>
  <div className={`${TILE} flex items-center gap-2 px-3 py-3`}>
    <div className={`p-1.5 rounded-lg ${GREEN_TILE} shrink-0`}>
      <Wallet className={`w-4 h-4 ${ACCENT}`} />
    </div>

    <div className="flex flex-1 items-center justify-between gap-2 min-w-0">
      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest shrink-0">
        You receive
      </p>
      <p className="text-2xl font-extrabold tracking-tight text-foreground leading-tight truncate">
        {estimatedUSDT}
        <span className="text-sm ml-2 font-bold text-muted-foreground">USDT</span>
      </p>
    </div>
  </div>
</div>



                  {/* Conversion Rate inline */}
                  <div className="flex items-center justify-between text-[10px] font-medium text-muted-foreground px-1">
                    <span>Rate</span>
                    <span>50 XP = <span className="text-foreground font-bold">$1.00 USDT</span></span>
                    <span>Fee</span>
                    <span className={ACCENT}>None</span>
                  </div>

                  {/* Submit */}
                  <button
                    onClick={handleRedeemExchange}
                    disabled={redeeming || numericXPInput <= 0}
                    className={`${PRIMARY_BTN} w-full !py-3.5 !text-xs uppercase tracking-widest`}
                  >
                    <Coins className="w-4 h-4" />
                    {redeeming ? "Executing Swap..." : "Confirm Swap"}
                  </button>
                </div>
              </div>

              {/* Right: Info Panel */}
              <div className="lg:col-span-2 flex flex-col gap-4">

                {/* Market rate card */}
                <div className={`${CARD} p-5 space-y-4`}>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Star className={`w-3.5 h-3.5 ${ACCENT}`} /> Exchange Info
                  </p>

                  <div className="space-y-3">
                    {[
                      { label: "Settlement", value: "Instant", color: ACCENT },
                      { label: "Network Fee", value: "Zero", color: ACCENT },
                      { label: "Minimum", value: "1 XP", color: "text-foreground" },
                      { label: "Rate Lock", value: "Real-time", color: ACCENT },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">{row.label}</span>
                        <span className={`text-xs font-bold ${row.color}`}>{row.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="h-px bg-border dark:bg-white/[0.07]" />

                  {/* Pool breakdown */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your XP Pools</p>
                    {XP_POOLS.map((pool) => {
                      const bal = pool.type === "daily" ? balances.dailyXP : pool.type === "achievement" ? balances.achievementXP : balances.referralXP;
                      const usdVal = (bal * EXCHANGE_RATE).toFixed(2);
                      return (
                        <div key={pool.type} className="flex items-center gap-3">
                          <div className={`p-1.5 rounded-lg ${GREEN_TILE} ${ACCENT} shrink-0`}>
                            {pool.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-foreground">{pool.shortLabel}</span>
                              <span className="text-xs font-bold text-foreground">{bal.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className={`text-[10px] font-medium ${ACCENT}`}>≈ ${usdVal}</span>
                              <span className="text-[10px] text-muted-foreground">XP</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Guidelines */}
                <div className={`${CARD} p-5 space-y-3`}>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Guidelines</p>
                  {[
                    { icon: "✦", text: "No minimum. Redeem any amount, anytime." },
                    { icon: "✦", text: "USDT settles instantly to your internal balance." },
                    { icon: "✦", text: "All XP pools share the same flat conversion rate." },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className={`text-[10px] mt-0.5 shrink-0 ${ACCENT}`}>{item.icon}</span>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

    </div>
  );
};

export default DailyStreakPage;