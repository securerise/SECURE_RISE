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
  DollarSign,
  Clock,
  BarChart2,
  CheckCircle2,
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
  "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

// ─── Types ────────────────────────────────────────────────────────────────────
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
    <section className="space-y-5">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
          <Calculator className={`w-5 h-5 ${ACCENT}`} />
        </div>
        <div>
          <h2 className={CARD_TITLE}>Investment Calculator</h2>
          <p className="text-xs text-muted-foreground">
            ROI scales by plan tier (40–100% daily) · 14-day plans · drag sliders to estimate
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Inputs ── */}
        <div className={`${CARD} p-6 md:p-8 space-y-6`}>

          {/* Amount Slider */}
          <div>
            <div className="flex justify-between mb-2">
              <label className={LABEL}>Investment Amount</label>
              <span className={`text-sm font-bold ${ACCENT}`}>${amount.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={300}
              max={10000}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 rounded-full cursor-pointer"
            />
            <div className="flex justify-between mt-1">
              <span className="text-[11px] text-muted-foreground">$300</span>
              <span className="text-[11px] text-muted-foreground">$10,000</span>
            </div>
          </div>

          {/* Duration Slider — draggable 1–30 days */}
          <div>
            <div className="flex justify-between mb-2">
              <label className={LABEL}>Duration</label>
              <span className={`text-sm font-bold ${ACCENT}`}>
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
              className="w-full accent-emerald-500 h-1.5 rounded-full cursor-pointer"
            />
            <div className="flex justify-between mt-1">
              <span className="text-[11px] text-muted-foreground">1 Day</span>
              <span className="text-[11px] text-muted-foreground">30 Days</span>
            </div>
          </div>

          {/* Rate breakdown box */}
          <div className={`${TILE} p-4 space-y-3`}>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground font-medium">Daily ROI Rate</span>
              <span className={`font-bold ${ACCENT}`}>{Math.round(roiRate * 100)}% per day</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground font-medium">Earnings per day</span>
              <span className="font-bold text-foreground">+${dailyEarnings.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground font-medium">Duration selected</span>
              <span className="font-bold text-foreground">{days} {days === 1 ? "day" : "days"}</span>
            </div>
          </div>
        </div>

        {/* ── Results ── */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#0d3b2e] bg-[linear-gradient(180deg,rgba(16,185,129,0.18)_0%,rgba(0,0,0,0)_70%)] text-emerald-50 p-6 md:p-8 flex flex-col justify-between gap-4">
          <TrendingUp className="absolute -right-4 -top-4 w-28 h-28 text-emerald-300 opacity-[0.06]" />
          <p className="relative text-xs font-semibold text-emerald-100/70">Projected Returns</p>

          <div className="relative space-y-4">
            {/* Daily earnings */}
            <div>
              <p className="text-xs text-emerald-100/60 mb-0.5">Daily Earnings</p>
              <p className="text-2xl font-extrabold tracking-tight">
                +${dailyEarnings.toFixed(2)}
                <span className="text-sm font-semibold opacity-50">/day</span>
              </p>
              <p className="text-[11px] text-emerald-100/50 mt-0.5">
                ${amount.toLocaleString()} × {Math.round(roiRate * 100)}%
              </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Total profit */}
            <div>
              <p className="text-xs text-emerald-100/60 mb-0.5">
                Total Profit After {days} {days === 1 ? "Day" : "Days"}
              </p>
              <p className="text-2xl font-extrabold tracking-tight">
                +${totalProfit.toFixed(2)}
              </p>
              <p className="text-[11px] text-emerald-100/50 mt-0.5">
                ${dailyEarnings.toFixed(2)} × {days} {days === 1 ? "day" : "days"}
              </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Total returned */}
            <div>
              <p className="text-xs text-emerald-100/60 mb-0.5">Total Returned to Wallet</p>
              <p className="text-3xl font-extrabold text-emerald-300 tracking-tight">
                ${totalReturn.toFixed(2)}
              </p>
              <p className="text-[11px] text-emerald-100/50 mt-0.5">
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

  return (
    <div
      className={`${CARD} cursor-pointer group hover:border-emerald-400/30 hover:-translate-y-0.5 transition-all duration-500 ease-out`}
    >
      {/* Badge */}
      {plan.badge && (
        <div className="absolute top-4 right-4 bg-[#0d3b2e] border border-emerald-400/40 text-emerald-100 text-[10px] font-bold uppercase px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <Star className="w-3 h-3 fill-current" />
          {plan.badge}
        </div>
      )}

      <div className="p-6 space-y-5">
        {/* Header — each plan keeps its own accent colour on the icon */}
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center bg-gradient-to-br ${plan.color} ${plan.accent} border ${plan.border} group-hover:scale-110 transition-transform duration-300`}>
            {plan.icon}
          </div>
          <div className="flex-1 pr-16">
            <h3 className="text-base font-bold tracking-tight text-foreground leading-tight">{plan.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">
              ${plan.min.toLocaleString()}
              {plan.max ? ` – $${plan.max.toLocaleString()}` : "+"}
            </p>
          </div>
        </div>

        {/* ROI Display */}
        <div className={`${TILE} p-5 text-center`}>
          <p className={`text-5xl font-extrabold tracking-tight ${plan.accent}`}>
            {plan.roi}%
          </p>
          <p className="text-xs font-medium text-muted-foreground mt-1">
            Daily ROI · {plan.duration} Days
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className={`${TILE} p-3 text-center`}>
            <p className={`text-sm font-bold ${plan.accent}`}>+${dailyEarnings.toLocaleString()}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Per Day</p>
          </div>
          <div className={`${TILE} p-3 text-center`}>
            <p className="text-sm font-bold text-foreground">{plan.duration}d</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Duration</p>
          </div>
          <div className={`${TILE} p-3 text-center`}>
            <p className="text-sm font-bold text-foreground">${totalReturn.toLocaleString()}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Returned</p>
          </div>
        </div>

        {/* Example Note */}
        <div className="rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/15 py-3 px-4">
          <p className="text-xs text-muted-foreground text-center leading-relaxed">
            ${plan.min.toLocaleString()} deposit → <span className={`font-bold ${plan.accent}`}>+${totalProfit.toLocaleString()}</span> profit in {plan.duration} days
          </p>
        </div>

        {/* Perks */}
        <ul className="space-y-2.5">
          {plan.perks.map((perk: string, i: number) => (
            <li key={i} className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${ACCENT}`} />
              {perk}
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        <button
          onClick={() => onInvestClick(plan)}
          className={`${PRIMARY_BTN} group/btn w-full py-3.5`}
        >
          Start Trading
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </button>

        {/* Min Deposit */}
        <p className="text-center text-[11px] text-muted-foreground">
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
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Page Hero */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="flex-1 w-full">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Investment Plans
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm flex items-center gap-2">
                <ShieldCheck className={`w-4 h-4 shrink-0 ${ACCENT}`} />
                40–100% daily ROI · 14-day plans · daily payouts
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07] hidden md:block" />
            </div>
          </div>

          {/* CHEAP PLAN OFFER */}
          <button
            onClick={() => setIsCheapPlanOpen(true)}
            className={`${PRIMARY_BTN} px-4 rounded-xl py-3 w-full md:w-auto`}
          >
            <Gift className="w-4 h-4" />
            $20 Welcome Bonus Plan
          </button>
        </section>

        {/* Fixed Calculator Button */}
        <button
          onClick={scrollToCalc}
          className="fixed bottom-15 lg:bottom-6 right-1 lg:right-8 z-50 flex items-center justify-center w-12 h-12 rounded-xl border border-emerald-400/40 bg-[#0d3b2e] text-emerald-100 shadow-xl shadow-black/30 hover:bg-[#11503d] hover:scale-110 transition-all duration-300 cursor-pointer"
        >
          <Calculator className="w-5 h-5" />
        </button>

        {/* Plans Grid */}
        <section className="space-y-4">
          <h2 className={CARD_TITLE}>
            <BarChart2 className={`w-4 h-4 ${ACCENT}`} /> Choose your plan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
        <section className="grid grid-cols-2 sm:grid-cols-2 gap-4">
          {[
            { icon: ShieldCheck,  title: "Safe & Protected",  desc: "All investments are insured and secured" },
            { icon: Zap,          title: "Instant Activation",   desc: "Here, Plans activate immediately after deposit" },
            // { icon: CheckCircle2, title: "Daily Withdrawals",    desc: "Withdraw your earnings every 7 days" },
          ].map((t, i) => (
            <div key={i} className={`${CARD} p-5 flex flex-col items-center gap-2 text-center`}>
              <div className={`w-11 h-11 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                <t.icon className={`w-5 h-5 ${ACCENT}`} />
              </div>
              <p className="text-sm font-bold text-foreground">{t.title}</p>
              <p className="text-xs text-muted-foreground">{t.desc}</p>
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