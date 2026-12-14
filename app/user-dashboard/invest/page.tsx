"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  Zap,
  TrendingUp,
  ShieldCheck,
  Bot,
  Users,
  Building,
  Calculator,
  Gift,
  Star,
  ArrowRight,
  Wallet,
  BarChart2,
  Check,
  Crown,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import InvestmentModal from "@/components/user-dashboard/InvestmentModal";
import CheapPlan from "@/components/user-dashboard/CheapPlan";

// ─── Design tokens (same as Profile & Settings page) ─────────────────────────
const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card " +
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
  "group flex cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "text-xs font-semibold text-muted-foreground";

const CARD_TITLE =
  "text-sm font-bold tracking-tight flex items-center gap-2 text-foreground";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── Types ────────────────────────────────────────────────────────────────────
// color / accent / border are no longer used for styling (the UI uses one emerald
// palette) but are kept on the type so InvestmentModal's `plan` prop is unchanged.
interface Plan {
  id: number;
  name: string;
  min: number;
  max: number | null;
  roi: number;
  duration: number;
  icon: React.ReactNode;
  color: string;
  accent: string;
  border: string;
  badge: string | null;
  perks: string[];
}

// ─── Plan Data ────────────────────────────────────────────────────────────────
const plans: Plan[] = [
  {
    id: 1,
    name: "Starter Rise",
    min: 300,
    max: 499,
    roi: 40,
    duration: 14,
    icon: <Zap className="w-5 h-5" />,
    color: "from-yellow-500/20 to-yellow-500/5",
    accent: "text-yellow-500",
    border: "border-yellow-500/30",
    badge: null,
    perks: ["Daily profit every 24 hours", "$20 welcome bonus eligible", "Secure trade execution", "24/7 support access"],
  },
  {
    id: 2,
    name: "Basic Growth",
    min: 500,
    max: 799,
    roi: 50,
    duration: 14,
    icon: <TrendingUp className="w-5 h-5" />,
    color: "from-green-500/20 to-green-500/5",
    accent: "text-green-500",
    border: "border-green-500/30",
    badge: null,
    perks: ["Daily profit every 24 hours", "Free SR Bot bonus — 30 days", "Priority trade allocation", "Daily earnings tracking"],
  },
  {
    id: 3,
    name: "Pro Trader",
    min: 800,
    max: 999,
    roi: 60,
    duration: 14,
    icon: <ShieldCheck className="w-5 h-5" />,
    color: "from-blue-500/20 to-blue-500/5",
    accent: "text-blue-500",
    border: "border-blue-500/30",
    badge: "Popular",
    perks: ["Daily profit every 24 hours", "Free SR Bot bonus — 45 days", "Diversified trade pool access", "Priority withdrawal processing"],
  },
  {
    id: 4,
    name: "Advanced Wealth",
    min: 1000,
    max: 1999,
    roi: 70,
    duration: 14,
    icon: <Bot className="w-5 h-5" />,
    color: "from-purple-500/20 to-purple-500/5",
    accent: "text-purple-500",
    border: "border-purple-500/30",
    badge: null,
    perks: ["Daily profit every 24 hours", "Free SR Bot bonus — 60 days", "Dedicated account monitoring", "Real-time audit access"],
  },
  {
    id: 5,
    name: "Master Trader",
    min: 2000,
    max: 4999,
    roi: 80,
    duration: 14,
    icon: <Crown className="w-5 h-5" />,
    color: "from-rose-500/20 to-rose-500/5",
    accent: "text-rose-500",
    border: "border-rose-500/30",
    badge: null,
    perks: ["Daily profit every 24 hours", "Free SR Bot bonus — 90 days", "Custom risk configurations", "Priority support line"],
  },
  {
    id: 6,
    name: "Elite Investor",
    min: 5000,
    max: 9999,
    roi: 90,
    duration: 14,
    icon: <Users className="w-5 h-5" />,
    color: "from-orange-500/20 to-orange-500/5",
    accent: "text-orange-500",
    border: "border-orange-500/30",
    badge: null,
    perks: ["Daily profit every 24 hours", "Free SR Bot bonus — 120 days", "VIP support line", "Maximum security protocols"],
  },
  {
    id: 7,
    name: "Secure Partner",
    min: 10000,
    max: null,
    roi: 100,
    duration: 14,
    icon: <Building className="w-5 h-5" />,
    color: "from-cyan-500/20 to-cyan-500/5",
    accent: "text-cyan-500",
    border: "border-cyan-500/30",
    badge: "Exclusive",
    perks: ["Daily profit every 24 hours", "Free SR Bot bonus — 180 days", "Direct admin consulting", "Maximum security protocols"],
  },
];

// ROI scales with the deposit tier: $300→40%, $500→50%, $800→60%,
// $1000→70%, $2000→80%, $5000→90%, $10000→100% (daily rate).
const ROI_TIERS: [min: number, rate: number][] = [
  [10000, 1.0],
  [5000, 0.9],
  [2000, 0.8],
  [1000, 0.7],
  [800, 0.6],
  [500, 0.5],
  [300, 0.4],
];

const roiRateFor = (amt: number) =>
  ROI_TIERS.find(([min]) => amt >= min)?.[1] ?? 0;

// ─── Calculator ────────────────────────────────────────────────────────────────
// MATH:
//   Daily ROI rate  = tier rate for the amount (40%–100%)
//   Daily earnings  = amount × rate           → $300 × 0.40 = $120/day
//   Total profit    = dailyEarnings × days    → $120  × 14   = $1,680
//   Total returned  = amount + totalProfit    → $300 + $1,680 = $1,980
function InvestmentCalculator({ setSelectedPlan, setIsModalOpen }: { setSelectedPlan: (plan: Plan) => void; setIsModalOpen: (isOpen: boolean) => void }) {
  const [amount, setAmount] = useState(500);
  const [days, setDays] = useState(14);

  const roiRate = roiRateFor(amount);
  const dailyEarnings = amount * roiRate;
  const totalProfit = dailyEarnings * days;
  const totalReturn = amount + totalProfit;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${GREEN_TILE}`}>
          <Calculator className={`h-[18px] w-[18px] ${ACCENT}`} />
        </div>
        <div>
          <h2 className={CARD_TITLE}>Investment Calculator</h2>
          <p className="text-xs text-muted-foreground">
            ROI scales by plan tier (40–100% daily) · 14-day plans · drag the sliders to estimate
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* ── Inputs ── */}
        <div className={`${CARD} space-y-6 p-5 md:p-6`}>

          {/* Amount Slider */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={LABEL}>Investment amount</label>
              <span className={`text-sm font-bold tabular-nums ${ACCENT}`}>${amount.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={300}
              max={10000}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer rounded-full accent-emerald-500"
            />
            <div className="mt-1 flex justify-between">
              <span className="text-[11px] text-muted-foreground">$300</span>
              <span className="text-[11px] text-muted-foreground">$10,000</span>
            </div>
          </div>

          {/* Duration Slider — draggable 1–30 days */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={LABEL}>Duration</label>
              <span className={`text-sm font-bold tabular-nums ${ACCENT}`}>
                {days} {days === 1 ? "Day" : "Days"}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer rounded-full accent-emerald-500"
            />
            <div className="mt-1 flex justify-between">
              <span className="text-[11px] text-muted-foreground">1 Day</span>
              <span className="text-[11px] text-muted-foreground">30 Days</span>
            </div>
          </div>

          {/* Rate breakdown box */}
          <div className={`${TILE} divide-y p-1 ${DIVIDER}`}>
            {[
              { k: "Daily ROI rate", v: `${Math.round(roiRate * 100)}% per day`, accent: true },
              { k: "Earnings per day", v: `+$${dailyEarnings.toFixed(2)}` },
              { k: "Duration selected", v: `${days} ${days === 1 ? "day" : "days"}` },
            ].map((row) => (
              <div key={row.k} className={`flex justify-between px-3 py-2.5 text-xs ${DIVIDER}`}>
                <span className="font-medium text-muted-foreground">{row.k}</span>
                <span className={`font-bold tabular-nums ${row.accent ? ACCENT : "text-foreground"}`}>{row.v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Results ── */}
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#0d3b2e] bg-[linear-gradient(180deg,rgba(16,185,129,0.18)_0%,rgba(0,0,0,0)_70%)] p-5 text-emerald-50 md:p-6">
          <TrendingUp className="absolute -right-4 -top-4 h-28 w-28 text-emerald-300 opacity-[0.06]" />
          <p className="relative text-xs font-semibold text-emerald-100/70">Projected returns</p>

          <div className="relative space-y-4">
            {/* Daily earnings */}
            <div>
              <p className="mb-0.5 text-xs text-emerald-100/60">Daily earnings</p>
              <p className="text-xl font-extrabold tracking-tight tabular-nums">
                +${dailyEarnings.toFixed(2)}
                <span className="text-xs font-semibold opacity-50"> /day</span>
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-100/50">
                ${amount.toLocaleString()} × {Math.round(roiRate * 100)}%
              </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Total profit */}
            <div>
              <p className="mb-0.5 text-xs text-emerald-100/60">
                Total profit after {days} {days === 1 ? "day" : "days"}
              </p>
              <p className="text-xl font-extrabold tracking-tight tabular-nums">
                +${totalProfit.toFixed(2)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-100/50">
                ${dailyEarnings.toFixed(2)} × {days} {days === 1 ? "day" : "days"}
              </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Total returned */}
            <div>
              <p className="mb-0.5 text-xs text-emerald-100/60">Total returned to wallet</p>
              <p className="text-2xl font-extrabold tracking-tight tabular-nums text-emerald-300">
                ${totalReturn.toFixed(2)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-100/50">
                ${amount.toLocaleString()} + ${totalProfit.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Plan Card ────────────────────────────────────────────────────────────────
function PlanCard({ plan, onInvestClick }: { plan: Plan; onInvestClick: (plan: Plan) => void }) {
  const dailyEarnings = plan.min * (plan.roi / 100);
  const totalProfit = dailyEarnings * plan.duration;
  const totalReturn = plan.min + totalProfit;
  const featured = !!plan.badge;

  return (
    <div
      className={`${CARD} group flex flex-col transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-emerald-400/30 ${
        featured ? "ring-1 ring-emerald-400/30 dark:border-t-emerald-400/50" : ""
      }`}
    >
      <div className="flex flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${GREEN_TILE} ${ACCENT}`}
            >
              {plan.icon}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold leading-tight tracking-tight text-foreground">
                {plan.name}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                ${plan.min.toLocaleString()}
                {plan.max ? ` – $${plan.max.toLocaleString()}` : "+"}
              </p>
            </div>
          </div>

          {plan.badge && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/40 bg-[#0d3b2e] px-2.5 py-1 text-[10px] font-semibold text-emerald-100">
              <Star className="h-3 w-3 fill-current" />
              {plan.badge}
            </span>
          )}
        </div>

        {/* ROI hero */}
        <div className={`${TILE} mt-4 p-4`}>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Daily ROI</p>
              <p className={`text-3xl font-extrabold leading-none tracking-tight tabular-nums ${ACCENT}`}>
                {plan.roi}%
              </p>
            </div>
            <p className="pb-0.5 text-right text-[11px] text-muted-foreground">
              for {plan.duration} days
            </p>
          </div>
          {/* ROI meter (relative to the top 100% tier) */}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-300"
              style={{ width: `${Math.min(100, plan.roi)}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className={`${TILE} px-2 py-2.5 text-center`}>
            <p className={`text-xs font-bold tabular-nums ${ACCENT}`}>+${dailyEarnings.toLocaleString()}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Per day</p>
          </div>
          <div className={`${TILE} px-2 py-2.5 text-center`}>
            <p className="text-xs font-bold text-foreground">{plan.duration} days</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Duration</p>
          </div>
          <div className={`${TILE} px-2 py-2.5 text-center`}>
            <p className="text-xs font-bold tabular-nums text-foreground">${totalReturn.toLocaleString()}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Returned</p>
          </div>
        </div>

        {/* Example */}
        <p className="mt-3 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] px-3 py-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          ${plan.min.toLocaleString()} deposit →{" "}
          <span className={`font-bold ${ACCENT}`}>+${totalProfit.toLocaleString()}</span> profit in {plan.duration} days
        </p>

        {/* Perks */}
        <ul className={`mt-4 flex-1 space-y-2 border-t pt-4 ${DIVIDER}`}>
          {plan.perks.map((perk: string, i: number) => (
            <li key={i} className="flex items-start gap-2.5 text-xs leading-snug text-foreground/85">
              <span className={`mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${GREEN_TILE}`}>
                <Check className={`h-2.5 w-2.5 ${ACCENT}`} strokeWidth={3} />
              </span>
              {perk}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <button
          onClick={() => onInvestClick(plan)}
          className={`${featured ? PRIMARY_BTN : SECONDARY_BTN} group/btn mt-5 w-full py-2.5`}
        >
          Start Trading
          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
        </button>

        <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
          Minimum deposit: ${plan.min.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function InvestPage() {

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCheapPlanOpen, setIsCheapPlanOpen] = useState(false);
  const [userBalance, setUserBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [userStats, setUserStats] = useState({
    hasCompletedProfile: false,
    hasKyc: false,
    totalWithdrawn: 0,
    withdrawnOver500: false,
    hasWallet: false,
    hasGifted: false,
    totalDeposited: 0,
    depositedOver3000: false,
  });
  const calcRef = useRef<HTMLDivElement>(null);

  const fetchUserBalance = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setUserBalance(data.user.accountBalance || 0);
      }
    } catch (error) {
      console.error('Error fetching user balance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUnlockStats = async () => {
    try {
      const response = await fetch('/api/user/unlock-stats');
      if (response.ok) {
        const data = await response.json();
        setUserStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching unlock stats:', error);
    }
  };

  useEffect(() => {
    fetchUserBalance();
    fetchUnlockStats();
  }, []);

  const scrollToCalc = () => {
    calcRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleInvestClick = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
  };

  const handleInvestConfirm = async (planId: number, amount: number) => {
    try {
      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planId, amount }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Investment failed');
      }

      // Update user balance
      setUserBalance(prev => prev - amount);
      
      return data;
    } catch (error) {
      throw error;
    }
  };

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page Hero */}
        <section className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="w-full flex-1">
            <h1 className="text-xl font-extrabold tracking-tight text-foreground">
              Investment Plans
            </h1>
            <div className="mt-1 flex items-center gap-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className={`h-4 w-4 shrink-0 ${ACCENT}`} />
                40–100% daily ROI · 14-day plans · daily payouts
              </p>
              <div className="hidden h-[1px] flex-1 bg-border dark:bg-white/[0.07] md:block" />
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
            {!isLoading && (
              <span className={`${TILE} inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-muted-foreground`}>
                <Wallet className={`h-4 w-4 ${ACCENT}`} />
                Balance
                <span className={`font-bold tabular-nums ${ACCENT}`}>
                  ${userBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </span>
            )}

            {/* CHEAP PLAN OFFER */}
            <button
              onClick={() => setIsCheapPlanOpen(true)}
              className={`${PRIMARY_BTN} w-full rounded-xl px-4 py-2.5 md:w-auto`}
            >
              <Gift className="h-4 w-4" />
              $20 Welcome Bonus Plan
            </button>
          </div>
        </section>

        {/* Fixed Calculator Button */}
        <button
          onClick={scrollToCalc}
          aria-label="Jump to investment calculator"
          className="fixed bottom-15 right-1 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/40 bg-[#0d3b2e] text-emerald-100 shadow-xl shadow-black/30 transition-all duration-300 hover:scale-110 hover:bg-[#11503d] lg:bottom-6 lg:right-8"
        >
          <Calculator className="h-5 w-5" />
        </button>

        {/* Plans Grid */}
        <section className="space-y-4">
          <h2 className={CARD_TITLE}>
            <BarChart2 className={`h-4 w-4 ${ACCENT}`} /> Choose your plan
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onInvestClick={handleInvestClick} />
            ))}
          </div>
        </section>

        {/* Calculator */}
        <div ref={calcRef}>
          <InvestmentCalculator setSelectedPlan={setSelectedPlan} setIsModalOpen={setIsModalOpen} />
        </div>

        {/* Trust strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { icon: ShieldCheck,  title: "Safe & Protected",  desc: "All investments are insured and secured" },
            { icon: Zap,          title: "Instant Activation",   desc: "Here, Plans activate immediately after deposit" },
            // { icon: CheckCircle2, title: "Daily Withdrawals",    desc: "Withdraw your earnings every 7 days" },
          ].map((t, i) => (
            <div key={i} className={`${CARD} flex items-center gap-4 p-4`}>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${GREEN_TILE}`}>
                <t.icon className={`h-5 w-5 ${ACCENT}`} />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{t.title}</p>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </div>
            </div>
          ))}
        </section>

      </div>

      {/* Investment Modal */}
      {selectedPlan && (
        <InvestmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          plan={selectedPlan}
          userBalance={userBalance}
          onConfirm={handleInvestConfirm}
        />
      )}

      {/* Cheap Plan Modal */}
      <CheapPlan
        isOpen={isCheapPlanOpen}
        onClose={() => setIsCheapPlanOpen(false)}
        userStats={userStats}
      />
    </div>
  );
}