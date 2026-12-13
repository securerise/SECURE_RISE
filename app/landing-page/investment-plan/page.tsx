"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Montserrat } from "next/font/google";
import {
  Check,
  X,
  Info,
  Bot,
  Wallet,
  ShieldCheck,
  Landmark,
  ArrowUpRight,
  Loader2,
  type LucideIcon,
  LineChart,
} from "lucide-react";
import GiveAway from "@/components/landing-page/GiveAway";
import Header from "@/components/landing-page/Header";
import ThemeAndScroll from "@/components/landing-page/ThemeAndScroll";
import CookieConsent from "@/components/landing-page/CookieConsent";
import Footer from "@/components/landing-page/Footer";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
});

/* ─────────────────────────────────────────────────────────────
   INVESTMENT PLANS: capital in, SR Trading Bot access out.
   Each plan unlocks the bot for a set number of days to trade
   your own live trading account, plus a free demo plan.
───────────────────────────────────────────────────────────── */
type Plan = {
  id: string;
  name: string;
  price: number; // USD
  duration: string;
  roi: number;
  /** Bonus SR Trading Bot days — only for $500+ investments, activated by funding your broker. */
  botDays: number;
  isFree?: boolean;
  popular?: boolean;
  /** SR Trading Bot bonus is only included from $500 up. */
  includesBot?: boolean;
  description: string;
  benefits: string[];
};

const BOT_MIN_INVESTMENT = 500;

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free Demo",
    price: 0,
    duration: "Forever",
    roi: 0,
    botDays: 0,
    isFree: true,
    includesBot: true,
    description:
      "Try the SR Trading Bot on a demo account with virtual funds. Free forever, no expiry, zero risk.",
    benefits: [
      "Full SR Bot access on a demo account",
      "Live Gold market feed with real candles",
      "Set your own risk limits and watch every decision",
      "Free forever, no card required",
    ],
  },
  {
    id: "starter",
    name: "Starter Rise",
    price: 300,
    duration: "14 Days",
    roi: 40,
    botDays: 0,
    includesBot: false,
    description: "A low-cost way to start earning daily returns on your investment.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Secure trade execution",
      "$20 welcome bonus eligible",
      "24/7 support access",
    ],
  },
  {
    id: "basic",
    name: "Basic Growth",
    price: 500,
    duration: "14 Days",
    roi: 50,
    botDays: 30,
    includesBot: true,
    description: "Daily returns plus a free SR Trading Bot bonus when you fund your broker account.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Free SR Bot bonus — 30 days once you fund your broker",
      "Priority trade allocation",
      "Daily earnings tracking",
    ],
  },
  {
    id: "pro",
    name: "Pro Trader",
    price: 800,
    duration: "14 Days",
    roi: 60,
    botDays: 45,
    popular: true,
    includesBot: true,
    description: "Higher daily returns and a longer free bot bonus for serious, consistent growth.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Free SR Bot bonus — 45 days once you fund your broker",
      "Diversified trade pool access",
      "Priority withdrawal processing",
    ],
  },
  {
    id: "advanced",
    name: "Advanced Wealth",
    price: 1000,
    duration: "14 Days",
    roi: 70,
    botDays: 60,
    includesBot: true,
    description: "Bigger returns and an extended free bot bonus for serious, consistent growth.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Free SR Bot bonus — 60 days once you fund your broker",
      "Dedicated account monitoring",
      "Real-time audit access",
    ],
  },
  {
    id: "master",
    name: "Master Trader",
    price: 2000,
    duration: "14 Days",
    roi: 80,
    botDays: 90,
    includesBot: true,
    description: "Institutional-scale returns with a full quarter of free bot access.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Free SR Bot bonus — 90 days once you fund your broker",
      "Custom risk configurations",
      "Priority support line",
    ],
  },
  {
    id: "elite",
    name: "Elite Investor",
    price: 5000,
    duration: "14 Days",
    roi: 90,
    botDays: 120,
    includesBot: true,
    description: "Premium returns with months of free bot access — built for long-term growth.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Free SR Bot bonus — 120 days once you fund your broker",
      "VIP support line",
      "Maximum security protocols",
    ],
  },
  {
    id: "partner",
    name: "Secure Partner",
    price: 10000,
    duration: "14 Days",
    roi: 100,
    botDays: 180,
    includesBot: true,
    description: "Maximum returns and six months of free bot access — built for long-term partners.",
    benefits: [
      "Daily profit topping every 24 hours",
      "Free SR Bot bonus — 180 days once you fund your broker",
      "Direct admin consulting",
      "Maximum security protocols",
    ],
  },
];

const fmt = (n: number) => n.toLocaleString("en-US");
const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

// Est. total = principal + daily ROI compounded daily over the 14-day plan.
// ROI is a daily rate: profit = price × (roi/100) × 14.
const PLAN_DAYS = 14;
const estTotalEarnings = (p: Plan) => p.price + p.price * (p.roi / 100) * PLAN_DAYS;

const PAYMENT_METHODS = [
  { name: "Mastercard", src: "https://cdn.simpleicons.org/mastercard/EB001B" },
  { name: "Crypto (USDT)", src: "https://cdn.simpleicons.org/tether/26A17B" },
];

type Capacity = {
  botAccess: string;
  accounts: string;
  positions: string;
  lotSize: string;
  strategies: string;
  gridDca: string;
  takeProfit: string;
  risk: string;
  support: string;
};

/* Trading capacity per package. The SR Bot is a bonus for $500+ plans,
   activated when the investor funds their own broker account. */
const CAPACITY: Record<string, Capacity> = {
  free: {
    botAccess: "Demo only",
    accounts: "1 (demo)",
    positions: "1",
    lotSize: "Up to 0.05",
    strategies: "Advanced",
    gridDca: "3",
    takeProfit: "1",
    risk: "Basic",
    support: "Community",
  },
  starter: {
    botAccess: "Not included",
    accounts: "1",
    positions: "—",
    lotSize: "—",
    strategies: "—",
    gridDca: "—",
    takeProfit: "—",
    risk: "—",
    support: "Standard",
  },
  basic: {
    botAccess: "Bonus · 30 days",
    accounts: "1",
    positions: "2",
    lotSize: "Up to 0.50",
    strategies: "Advanced",
    gridDca: "8",
    takeProfit: "3",
    risk: "Standard",
    support: "Standard",
  },
  pro: {
    botAccess: "Bonus · 45 days",
    accounts: "2",
    positions: "3",
    lotSize: "Up to 1.00",
    strategies: "Advanced",
    gridDca: "12",
    takeProfit: "4",
    risk: "Advanced",
    support: "Priority",
  },
  advanced: {
    botAccess: "Bonus · 60 days",
    accounts: "3",
    positions: "4",
    lotSize: "Up to 1.50",
    strategies: "Advanced",
    gridDca: "16",
    takeProfit: "5",
    risk: "Advanced",
    support: "Priority",
  },
  master: {
    botAccess: "Bonus · 90 days",
    accounts: "4",
    positions: "6",
    lotSize: "Up to 3.00",
    strategies: "Advanced",
    gridDca: "20",
    takeProfit: "6",
    risk: "Pro",
    support: "Priority",
  },
  elite: {
    botAccess: "Bonus · 120 days",
    accounts: "6",
    positions: "8",
    lotSize: "Up to 5.00",
    strategies: "Advanced",
    gridDca: "30",
    takeProfit: "8",
    risk: "Pro",
    support: "Priority",
  },
  partner: {
    botAccess: "Bonus · 180 days",
    accounts: "10",
    positions: "10",
    lotSize: "Up to 10.00",
    strategies: "Advanced",
    gridDca: "40",
    takeProfit: "10",
    risk: "Pro",
    support: "Dedicated",
  },
};

const capacityRows: { label: string; key: keyof Capacity }[] = [
  { label: "SR Bot Access", key: "botAccess" },
  { label: "Connected Accounts", key: "accounts" },
  { label: "Open Positions", key: "positions" },
  { label: "Max Lot Size", key: "lotSize" },
  { label: "Trading Strategies", key: "strategies" },
  { label: "Grid / DCA Levels", key: "gridDca" },
  { label: "Take-Profit Targets", key: "takeProfit" },
  { label: "Risk Configurations", key: "risk" },
  { label: "Support Level", key: "support" },
];

/* How investing works — shown in its own section */
const HOW_IT_WORKS: { icon: LucideIcon; title: string; text: string; tall?: boolean }[] = [
  {
    icon: Wallet,
    title: "Invest your capital",
    text: "Choose a package and earn daily profit returns credited to your account every 24 hours, for the full plan duration.",
  },
  {
    icon: Bot,
    title: "Get the SR Trading Bot",
    tall: true,
    text: "Investments of $500 and above include a free SR Trading Bot bonus. Fund your own broker account and the bot trades it for you — no manual BUY or SELL tickets while you supervise.",
  },
  {
    icon: ShieldCheck,
    title: "You set the risk limits",
    tall: true,
    text: "Stop Loss, Take Profit, daily loss limits and max positions are yours to configure before the bot ever places a trade. Pause or stop automation anytime — the bot cannot go beyond what you approve.",
  },
  {
    icon: LineChart,
    title: "Track everything",
    text: "Every quote, decision, order and fill is recorded in a transparent activity log you can review at any time.",
  },
];

const comparisonData = [
  {
    metric: "Execution Speed",
    manual: "Slow, limited by human reaction",
    automated: "Fast, rule-based algorithmic execution",
  },
  {
    metric: "Strategy",
    manual: "Driven by greed, fear and FOMO",
    automated: "Guided by predefined trading rules",
  },
  {
    metric: "Consistency",
    manual: "Depends on mood and focus",
    automated: "Repeatable execution based on configured rules",
  },
  {
    metric: "Availability",
    manual: "Active only when the trader is available",
    automated: "Trades 24/5 while markets are open",
  },
  {
    metric: "Setup & Ease",
    manual: "Complex analysis and a steep learning curve",
    automated: "Approved bot presets with ready-made setups",
  },
  {
    metric: "Risk Management",
    manual: "Requires constant manual monitoring",
    automated: "Configured stop-loss and position limits",
  },
  {
    metric: "Emotional Control",
    manual: "Fear, greed and revenge trading can interfere",
    automated: "Executes without emotional decision-making",
  },
  {
    metric: "Market Monitoring",
    manual: "Requires watching charts continuously",
    automated: "Automated signal and trade monitoring",
  },
  {
    metric: "Multitasking",
    manual: "Difficult to monitor multiple opportunities",
    automated: "Supervises every decision from one dashboard",
  },
  {
    metric: "Trade Management",
    manual: "Requires manually adjusting and tracking trades",
    automated: "Automatically monitors configured trade parameters",
  },
  {
    metric: "Signal Execution",
    manual: "Requires reading and placing trades manually",
    automated: "Processes supported signals automatically",
  },
  {
    metric: "Human Error",
    manual: "Prone to miscalculations and execution mistakes",
    automated: "Reduces repetitive manual execution errors",
  },
  {
    metric: "Time Commitment",
    manual: "Requires significant screen time",
    automated: "Frees you from constant chart watching",
  },
  {
    metric: "Scalability",
    manual: "Limited by individual attention and capacity",
    automated: "Designed to scale with your account size",
  },
  {
    metric: "Trade Tracking",
    manual: "Requires manual record keeping",
    automated: "Centralized trade history and performance tracking",
  },
  {
    metric: "Rule Enforcement",
    manual: "Discipline can change from trade to trade",
    automated: "Follows configured trading parameters consistently",
  },
  {
    metric: "Decision Fatigue",
    manual: "Repeated decisions can cause mental exhaustion",
    automated: "Automates repetitive execution decisions",
  },
  {
    metric: "Performance Review",
    manual: "Requires manually reviewing trading records",
    automated: "Provides structured trade and profit/loss records",
  },
];

/* ───────────────────────── small helpers ───────────────────────── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400 sm:text-sm">
      {children}
    </p>
  );
}

function Row({
  label,
  value,
  accent,
  upgraded,
}: {
  label: string;
  value: React.ReactNode;
  accent?: string;
  upgraded?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={`flex items-center gap-1.5 text-right font-semibold ${
          upgraded ? "text-emerald-600 dark:text-emerald-300" : (accent ?? "text-foreground")
        }`}
      >
        {upgraded && <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-label="Upgraded from previous package" />}
        {value}
      </span>
    </div>
  );
}

/* ───────────────────────── Page ───────────────────────── */
export default function SubscriptionPage() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState("pro");
  const [isRedirecting, setIsRedirecting] = useState(false);

  const index = PLANS.findIndex((p) => p.id === selectedId);
  const plan = PLANS[index];
  const prevPlan = index > 0 ? PLANS[index - 1] : null;

  const botDaysUpgraded =
    !!prevPlan && plan.includesBot && plan.botDays > prevPlan.botDays
      ? `+${plan.botDays - prevPlan.botDays} days vs ${prevPlan.name}`
      : null;

  const handleGetStarted = async (p: Plan) => {
    setIsRedirecting(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const isLoggedIn = res.ok;

      if (p.isFree) {
        router.push(isLoggedIn ? "/UserDashboard/dashboard" : "/auth-page/register");
        return;
      }
      if (isLoggedIn) {
        router.push("/UserDashboard/Subscription/BuyCredits");
        return;
      }
      const params = new URLSearchParams({
        plan: p.id,
        name: p.name,
        amount: String(p.price),
        days: String(p.duration),
        roi: String(p.roi),
      });
      router.push(`/auth-page/login?${params.toString()}`);
    } catch {
      router.push("/auth-page/login");
    } finally {
      setIsRedirecting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col font-sans text-foreground">
      <GiveAway />
      <Header />

      {/* Header */}
      <section className="mx-auto w-full max-w-[1500px] px-4 pb-8 pt-30 sm:pt-40 lg:px-10">
        <h1
          className={`${montserrat.className} max-w-3xl text-2xl font-black uppercase leading-[1.02] tracking-tight text-foreground sm:text-3xl md:text-2xl`}
        >
          Invest and Get Free SR Trading Bot
        </h1>

        <p className="mt-1 max-w-2xl text-sm font-normal leading-relaxed text-muted-foreground md:text-base">
          Two ways to earn: invest and receive daily profit returns every 24 hours, or fund your
          broker account and let the Secure Rise Trading Bot trade it — a free bonus on investments of $500 and above.
        </p>
      </section>

      {/* Selector + details */}
      <section className="mx-auto w-full max-w-[1500px] px-4 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT: plan list + features + CTA */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-emerald-500/20 bg-card p-4 shadow-xl shadow-emerald-600/5 sm:p-5">
              <div className="grid grid-cols-1 gap-5 lg:gap-6 md:grid-cols-5">
                {/* Plan list */}
                <div className="flex flex-col gap-3 md:col-span-2">
                  {PLANS.map((p) => {
                    const active = p.id === selectedId;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setSelectedId(p.id)}
                        aria-pressed={active}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all duration-300
                          ${active
                            ? "border-emerald-500 bg-gradient-to-r from-emerald-500/20 to-transparent shadow-[0_0_24px_-6px] shadow-emerald-500/50"
                            : "border-border bg-muted/30 hover:border-emerald-500/40 hover:bg-emerald-500/5"
                          }`}
                      >
                        <span className="min-w-0">
                          <span className={`${montserrat.className} block truncate text-sm font-extrabold text-foreground`}>
                            {p.name}
                          </span>
                          <span className="block text-xs text-muted-foreground sm:text-sm">
                            {p.isFree
                              ? "Demo · free forever"
                              : p.includesBot
                                ? `+ ${p.botDays}d SR Bot bonus`
                                : `${p.duration} · ${p.roi}% ROI`}
                          </span>
                        </span>
                        <span className="flex items-center gap-2">
                          {p.popular && (
                            <span className="rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              Popular
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <span
                              className={`${montserrat.className} text-lg font-extrabold ${p.isFree ? "text-emerald-500" : active ? "text-emerald-600 dark:text-emerald-300" : "text-foreground"
                                }`}
                            >
                              {p.isFree ? "FREE" : `$${fmt(p.price)}`}
                            </span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Features */}
                <div key={plan.id} className="animate-in fade-in duration-300 md:col-span-3">
                  <SectionLabel>Plan Details</SectionLabel>
                  <div className="divide-y divide-border/60">
                    <Row label="Investment" value={plan.isFree ? "None" : money(plan.price)} />
                    <Row label="Duration" value={plan.isFree ? "Forever (demo)" : plan.duration} />
                    {!plan.isFree && (
                      <>
                        <Row label="ROI" value={`${plan.roi}%`} accent="text-emerald-500" />
                        <Row label="Est. Total Earnings" value={`+${money(estTotalEarnings(plan))}`} accent="text-emerald-500" />
                        <Row label="Payout Cycle" value="Every 24 hours" />
                      </>
                    )}
                    <Row
                      label="SR Bot Bonus"
                      value={
                        plan.isFree
                          ? "Demo bot — free forever"
                          : plan.includesBot
                            ? `${plan.botDays} days — activate by funding your broker`
                            : `Not included — invest $${fmt(BOT_MIN_INVESTMENT)}+`
                      }
                      accent={plan.isFree || plan.includesBot ? "text-emerald-500" : "text-muted-foreground"}
                    />
                  </div>

                  {plan.includesBot || plan.isFree ? (
                    <div className="mt-5">
                      <SectionLabel>Your Earnings + Bot Bonus</SectionLabel>
                      <div className="divide-y divide-border/60">
                        <Row label="Daily returns" value="Credited every 24h" accent="text-emerald-500" />
                        <Row label="SR Bot activation" value="Fund your broker account" />
                        <Row label="Bot trades" value="Your funded broker account" />
                        <Row label="Manual BUY/SELL tickets" value="None needed" />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5">
                      <SectionLabel>Investment Plan</SectionLabel>
                      <div className="divide-y divide-border/60">
                        <Row label="SR Bot Bonus" value={`Unlocks at $${fmt(BOT_MIN_INVESTMENT)}+`} />
                        <Row label="Daily returns" value="Credited every 24h" accent="text-emerald-500" />
                        <Row label="Dashboard tracking" value="Balance & performance" accent="text-emerald-500" />
                        <Row label="Support" value="Standard" />
                      </div>
                    </div>
                  )}

                  {plan.includesBot || plan.isFree ? (
                    <div className="mt-5">
                      <SectionLabel>Your Risk Controls</SectionLabel>
                      <div className="divide-y divide-border/60">
                        <Row label="Stop Loss / Take Profit" value="You set it" accent="text-emerald-500" />
                        <Row label="Daily loss limit" value="You set it" />
                        <Row label="Max positions" value="You set it" />
                        <Row label="Pause / stop bot" value="Anytime" />
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400 sm:text-sm">
                        Key Benefits
                      </p>
                      {botDaysUpgraded && (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                          {botDaysUpgraded}
                        </span>
                      )}
                    </div>
                    <div className="divide-y divide-border/60">
                      {plan.benefits.map((b) => (
                        <Row key={b} label={b} value={<Check className="h-4 w-4 text-emerald-500" />} />
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-sm font-bold text-foreground">Investment</span>
                    <span className="flex items-baseline gap-2.5">
                      <span className={`${montserrat.className} text-5xl font-extrabold text-emerald-700 dark:text-emerald-500`}>
                        {plan.isFree ? "$0" : `$${fmt(plan.price)}`}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={() => handleGetStarted(plan)}
              disabled={isRedirecting}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-3 text-base font-bold text-white shadow-lg shadow-emerald-600/30 transition-all duration-300 hover:from-emerald-500 hover:to-emerald-600 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
            >
              {isRedirecting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : plan.isFree ? (
                "Start Free Demo"
              ) : (
                `Invest ${money(plan.price)}`
              )}
            </button>

            <p className="mt-3 text-sm text-muted-foreground">
              Trading carries risk of loss. Bot access duration starts after payment is verified.
              You can pause or stop the bot at any time from your dashboard.
            </p>
          </div>

          {/* RIGHT: description + payment methods (each card sizes to its own content) */}
          <aside className="flex flex-col gap-4 lg:col-span-4">
            <div
              key={plan.id}
              className="animate-in fade-in rounded-3xl border border-emerald-500/20 bg-card p-6 shadow-xl shadow-emerald-600/5 duration-300"
            >
              <h2 className={`${montserrat.className} text-2xl font-extrabold tracking-tight text-foreground`}>
                {plan.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>

              <p className="mb-3 mt-6 text-sm font-bold text-foreground">Key Benefits:</p>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold leading-snug text-foreground">
                    {plan.isFree
                      ? "Unlimited demo trading, free forever"
                      : plan.includesBot
                        ? `Est. +${money(estTotalEarnings(plan))} earnings + ${plan.botDays}d SR Bot bonus`
                        : `Est. +${money(estTotalEarnings(plan))} earnings over ${plan.duration}`}
                  </span>
                </li>
                {plan.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm leading-snug text-muted-foreground">{b}</span>
                  </li>
                ))}
              </ul>

              {/* Rotating badge */}
              <div className="mt-6 flex items-center gap-3.5 rounded-full border border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 via-card to-transparent px-4 py-2.5 shadow-[0_4px_20px_rgba(16,185,129,0.15)]">
                <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center">
                  <svg
                    viewBox="0 0 120 120"
                    className="absolute inset-0 h-full w-full animate-[spin_12s_linear_infinite]"
                  >
                    <defs>
                      <path
                        id="badgeCircularPath"
                        d="M 60,60 m -48,0 a 48,48 0 1,1 96,0 a 48,48 0 1,1 -96,0"
                      />
                    </defs>
                    <text
                      fill="currentColor"
                      fontSize="15"
                      fontWeight="900"
                      letterSpacing="2.5"
                      className="text-emerald-400"
                    >
                      <textPath href="#badgeCircularPath">
                        SR BOT • LIVE TRADING • SR BOT • LIVE TRADING
                      </textPath>
                    </text>
                  </svg>
                  <div className="relative h-[50px] w-[50px] overflow-hidden rounded-full border border-emerald-500/50 bg-card shadow-[0_0_12px_rgba(16,185,129,0.35)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/favicon.ico"
                      alt="SR Trading Bot"
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1 pr-2">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-muted-foreground sm:text-[10px]">
                    {plan.isFree
                      ? "Demo Accounts Only"
                      : plan.popular
                        ? "Trader's Top Choice"
                        : "Investment Package"}
                  </span>
                  <span className={`${montserrat.className} block truncate text-lg font-extrabold text-emerald-600 dark:text-emerald-300`}>
                    {plan.isFree
                      ? "Free Forever"
                      : plan.popular
                        ? `${plan.name} Package`
                        : plan.includesBot
                          ? `+${plan.botDays}d Bot Bonus`
                          : `${plan.roi}% ROI`}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 p-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {plan.isFree
                    ? "The Free plan runs on a demo account only, so you can test the bot's execution with virtual funds for as long as you like."
                    : plan.includesBot
                      ? `You earn daily returns every 24 hours, and as a bonus you get ${plan.botDays} days of the SR Trading Bot — activate it anytime by funding your own broker account.`
                      : `You earn daily returns every 24 hours on this ${plan.duration.toLowerCase()} plan. Invest $${fmt(BOT_MIN_INVESTMENT)}+ to also unlock the SR Trading Bot bonus.`}
                </p>
              </div>
            </div>

            {/* Payment methods */}
            <div className="rounded-3xl border border-emerald-500/20 bg-card p-5 shadow-xl shadow-emerald-600/5">
              <h3
                className={`${montserrat.className} text-lg font-extrabold tracking-tight text-foreground`}
              >
                Payment Methods
              </h3>
              <p className="mt-0 text-sm leading-relaxed text-muted-foreground">
                We accept crypto, bank transfer, bank cards and more.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                {PAYMENT_METHODS.map((m) => (
                  <div
                    key={m.name}
                    className="flex cursor-not-allowed flex-col items-center gap-2 rounded-xl border border-border bg-muted/40 px-1 py-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.src}
                      alt={m.name}
                      loading="lazy"
                      className="h-6 w-auto"
                    />
                    <span className="text-center text-[10px] font-semibold leading-tight text-muted-foreground">
                      {m.name}
                    </span>
                  </div>
                ))}

                <div className="flex cursor-not-allowed flex-col items-center gap-2 rounded-xl border border-border bg-muted/40 px-1 py-3">
                  <Landmark className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-center text-[10px] font-semibold leading-tight text-muted-foreground">
                    Bank Transfer
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* How investing works */}
      <section className="mx-auto mt-20 w-full max-w-[1500px] px-4 lg:px-10">
        <div className="mx-auto max-w-3xl pb-5 text-center">
          <h2 className={`${montserrat.className} text-2xl font-black uppercase tracking-tight text-foreground sm:text-2xl`}>
            How It Works
          </h2>
          <p className="mx-auto text-sm font-normal leading-relaxed text-muted-foreground md:text-base">
            Invest, unlock the bot, and let it trade your account under rules you control.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map(({ icon: Icon, title, text, tall }) => (
            <div
              key={title}
              className={`rounded-2xl border border-emerald-500/20 bg-card p-5 shadow-xl shadow-emerald-600/5 transition-colors hover:border-emerald-500/50 ${tall ? "sm:min-h-[210px] lg:min-h-[230px]" : ""}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className={`${montserrat.className} mt-4 text-base font-extrabold tracking-tight text-foreground`}>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trading Capacity by Package */}
      <section className="mx-auto mt-20 w-full max-w-[1500px] px-4 lg:px-10">
        <div className="mx-auto max-w-3xl pb-5 text-center">
          <h2 className={`${montserrat.className} text-2xl font-black uppercase tracking-tight text-foreground sm:text-2xl`}>
            Trading Capacity by Package
          </h2>
          <p className="mx-auto text-sm font-normal leading-relaxed text-muted-foreground md:text-base">
            Every plan earns daily returns. Higher investments unlock more trading capacity —
            and the SR Bot bonus only comes with $500 and above.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-emerald-500/20 bg-card shadow-xl shadow-emerald-600/5">
          <div className="min-w-[1600px]">
            <div className="grid grid-cols-[1.4fr_repeat(8,1fr)] border-b border-border bg-muted p-5 text-sm font-bold uppercase tracking-wider">
              <div className="text-foreground">Capacity</div>
              {PLANS.map((p) => (
                <div key={p.id} className="text-center">
                  <span className={p.popular ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}>{p.name}</span>
                  <span className="block text-[10px] font-semibold normal-case tracking-normal text-muted-foreground">
                    {p.isFree ? "Demo" : `$${fmt(p.price)}`}
                  </span>
                </div>
              ))}
            </div>

            <div className="divide-y divide-border">
              {capacityRows.map(({ label, key }) => (
                <div
                  key={key}
                  className="grid grid-cols-[1.4fr_repeat(8,1fr)] items-center gap-2 p-4 transition-colors hover:bg-emerald-500/5"
                >
                  <div className="text-sm font-semibold text-foreground">{label}</div>
                  {PLANS.map((p) => (
                    <div
                      key={p.id}
                      className={`text-center text-sm font-semibold ${p.popular ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}`}
                    >
                      {CAPACITY[p.id][key]}
                    </div>
                  ))}
                </div>
              ))}

              {/* Bot bonus row */}
              <div className="grid grid-cols-[1.4fr_repeat(8,1fr)] items-center gap-2 bg-muted/30 p-4">
                <div className="text-sm font-semibold text-foreground">SR Bot Bonus</div>
                {PLANS.map((p) => (
                  <div key={p.id} className="text-center text-sm font-semibold text-muted-foreground">
                    {p.isFree ? "Demo only" : p.includesBot ? `+${p.botDays} days` : "Not included"}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bot vs Manual */}
      <section className="mx-auto mt-20 w-full max-w-[1500px] px-4 lg:px-10 pb-20">
        <div className="mx-auto max-w-3xl pb-5 text-center">
          <h2 className={`${montserrat.className} text-2xl font-black uppercase tracking-tight text-foreground sm:text-2xl`}>
            SR Trading Bot vs Manual Trading
          </h2>
          <p className="mx-auto text-sm font-normal leading-relaxed text-muted-foreground md:text-base">
            Choose a plan, activate the bot, and let automated execution work for you —
            while you stay in control of every risk limit.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-card shadow-xl shadow-emerald-600/5">
          <div className="hidden grid-cols-3 border-b border-border bg-muted p-5 text-sm font-bold uppercase tracking-wider md:grid">
            <div className="text-foreground">Metric</div>
            <div className="text-rose-500">Manual Trading</div>
            <div className="text-emerald-500">SR Trading Bot</div>
          </div>

          <div className="divide-y divide-border">
            {comparisonData.map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-1 items-center gap-3 p-5 transition-colors hover:bg-emerald-500/5 md:grid-cols-3 md:gap-4"
              >
                <div className="text-base font-semibold text-foreground">{row.metric}</div>

                <div className="flex items-start gap-2.5 md:pr-4">
                  <span className="mb-1 block text-xs font-semibold text-rose-500 md:hidden">Manual:</span>
                  <div className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-rose-500" />
                    <span className="text-sm font-normal leading-relaxed text-muted-foreground md:text-base">{row.manual}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="mb-1 block text-xs font-semibold text-emerald-500 md:hidden">SR Bot:</span>
                  <div className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-emerald-500" />
                    <span className="text-sm font-medium leading-relaxed text-foreground md:text-base">{row.automated}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ThemeAndScroll />
      <CookieConsent />
      <Footer />
    </main>
  );
}
