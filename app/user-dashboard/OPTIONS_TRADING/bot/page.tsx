"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Bot,
  FlaskConical,
  Zap,
  Check,
  Wallet,
  Clock,
  ShieldCheck,
  Loader2,
  ArrowRight,
  AlertTriangle,
  CalendarDays,
  Info,
  Crown,
  Layers,
  Gift,
} from "lucide-react";
import StatChangeBadge from "@/components/user-dashboard/StatChangeBadge";

// ─── PLAN CONFIG ─────────────────────────────────────────────────────────────
const LIVE_PLANS = {
  standard: { price: 500, months: 5, name: "Live Trading Bot" },
  pro: { price: 1000, months: 12, name: "Live Trading Bot Pro" },
} as const;

type LivePlanKey = keyof typeof LIVE_PLANS;

const TERMINAL_HREF = "/user-dashboard/OPTIONS_TRADING/terminal";

// ─── GIVEAWAY CONFIG ─────────────────────────────────────────────────────────
// ⚠️ PLACEHOLDER CONTENT — replace with your real prizes and draw date.
// Up to 8 prizes. Image for prize N is /BANNER_IMG/bannerN.jfif
// (prize 1 -> public/BANNER_IMG/banner1.jfif ... prize 8 -> banner8.jfif).
const GIVEAWAY_TITLE = "The Launch Giveaway";
const GIVEAWAY_DRAW_DATE = "Date to be announced";

type Giveaway = {
  title: string;
  description: string;
  items: string[];
};

const GIVEAWAYS: Giveaway[] = [
  {
    title: "Prize 1 title",
    description: "Short description of the first prize.",
    items: ["Prize item one", "Prize item two", "Prize item three", "Prize item four"],
  },
  {
    title: "Prize 2 title",
    description: "Short description of the second prize.",
    items: ["Prize item one", "Prize item two", "Prize item three"],
  },
  {
    title: "Prize 3 title",
    description: "Short description of the third prize.",
    items: ["Prize item one", "Prize item two", "Prize item three"],
  },
  {
    title: "Prize 4 title",
    description: "Short description of the fourth prize.",
    items: ["Prize item one", "Prize item two"],
  },
  {
    title: "Prize 5 title",
    description: "Short description of the fifth prize.",
    items: ["Prize item one", "Prize item two"],
  },
  {
    title: "Prize 6 title",
    description: "Short description of the sixth prize.",
    items: ["Prize item one", "Prize item two"],
  },
  {
    title: "Prize 7 title",
    description: "Short description of the seventh prize.",
    items: ["Prize item one", "Prize item two"],
  },
  {
    title: "Prize 8 title",
    description: "Short description of the eighth prize.",
    items: ["Prize item one", "Prize item two"],
  },
].slice(0, 8);

const PLACE_LABELS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
const bannerFor = (i: number) => `/BANNER_IMG/banner${i + 1}.jfif`;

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

// Amber/gold tokens — used for the free Demo plan
const AMBER_TILE =
  "bg-amber-500/10 border border-amber-500/25 dark:bg-amber-400/10 dark:border-amber-400/25";

const AMBER_ACCENT = "text-amber-600 dark:text-amber-300";

const AMBER_BADGE =
  "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300";

const AMBER_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-amber-300/60 " +
  "bg-amber-300 text-amber-950 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-amber-200 hover:border-amber-200 active:scale-[0.98] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const PRIMARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-emerald-400/30 " +
  "bg-[#0d3b2e] text-emerald-100 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const DISABLED_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted text-muted-foreground " +
  "font-bold text-sm cursor-not-allowed dark:border-white/10 dark:bg-white/[0.04]";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── TYPES ───────────────────────────────────────────────────────────────────
type LiveBot = { activatedAt: string; expiresAt: string; plan?: LivePlanKey } | null;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtCompact = (n: number) => {
  const abs = Math.abs(n);
  const trim = (v: number) => String(parseFloat(v.toFixed(2)));
  if (abs >= 1e9) return `${trim(n / 1e9)}B`;
  if (abs >= 1e6) return `${trim(n / 1e6)}M`;
  if (abs >= 1e3) return `${trim(n / 1e3)}K`;
  return trim(n);
};

const addMonths = (date: Date, months: number) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// ─── PLAN CARD ───────────────────────────────────────────────────────────────
function PlanCard({
  icon: Icon,
  name,
  tagline,
  price,
  priceNote,
  features,
  badge,
  highlight,
  tone = "emerald",
  children,
}: {
  icon: React.ElementType;
  name: string;
  tagline: string;
  price: string;
  priceNote: string;
  features: string[];
  badge?: string;
  highlight?: boolean;
  tone?: "emerald" | "amber";
  children: React.ReactNode;
}) {
  const isAmber = tone === "amber";
  const tile = isAmber ? AMBER_TILE : GREEN_TILE;
  const accent = isAmber ? AMBER_ACCENT : ACCENT;

  return (
    <div
      className={`${CARD} flex flex-col p-5 ${
        highlight
          ? isAmber
            ? "ring-1 ring-amber-400/40 dark:border-t-amber-400/50 dark:bg-[linear-gradient(180deg,rgba(245,158,11,0.10)_0%,rgba(245,158,11,0.02)_35%,rgba(0,0,0,0)_60%)]"
            : "ring-1 ring-emerald-400/30 dark:border-t-emerald-400/50"
          : ""
      }`}
    >
      {/* Header: icon + name + badge */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tile}`}
          >
            <Icon className={`h-5 w-5 ${accent}`} />
          </div>
          <h3 className="truncate text-base font-bold tracking-tight text-foreground">{name}</h3>
        </div>
        {badge && (
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
              isAmber
                ? AMBER_BADGE
                : "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      <p className="mt-3 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">{tagline}</p>

      {/* Price block */}
      <div className={`${TILE} mt-4 px-4 py-3`}>
        <p className={`text-3xl font-extrabold leading-none tracking-tight ${isAmber ? accent : "text-foreground"}`}>
          {price}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">{priceNote}</p>
      </div>

      {/* Features */}
      <ul className="mt-5 flex-1 space-y-2.5">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-[13px] leading-snug text-foreground/90">
            <span
              className={`mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${tile}`}
            >
              <Check className={`h-2.5 w-2.5 ${accent}`} strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <div className={`mt-5 border-t pt-5 ${DIVIDER}`}>{children}</div>
    </div>
  );
}

// ─── GIVEAWAY SECTION ────────────────────────────────────────────────────────
function GiveawaySection() {
  if (GIVEAWAYS.length === 0) return null;

  return (
    <section className={`${CARD} p-5 sm:p-6`} aria-labelledby="giveaway-heading">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${GREEN_TILE}`}>
            <Gift className={`h-[18px] w-[18px] ${ACCENT}`} />
          </div>
          <h2 id="giveaway-heading" className="text-base font-bold tracking-tight text-foreground">
            {GIVEAWAY_TITLE}
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">Drawn on {GIVEAWAY_DRAW_DATE}</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {GIVEAWAYS.map((g, i) => (
          <article key={i} className="group min-w-0">
            <div
              className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl border bg-muted/40 dark:bg-[#0b0d0c] ${DIVIDER}`}
            >
              {/* Plain <img>: .jfif is a standard JPEG, no next/image config needed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bannerFor(i)}
                alt={`${g.title} prize`}
                loading="lazy"
                draggable={false}
                className="h-full w-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-emerald-400/10" />
            </div>

            <p className="mt-3 text-[11px] font-medium text-muted-foreground">{PLACE_LABELS[i]} place</p>
            <h3 className="mt-0.5 text-sm font-bold leading-snug text-foreground">{g.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{g.description}</p>

            <ul className="mt-3 space-y-1.5">
              {g.items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs leading-snug text-foreground/85">
                  <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-emerald-500/70" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function TradingBotsPage() {
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const [demoActivated, setDemoActivated] = useState(false);
  const [demoBotStatus, setDemoBotStatus] = useState<string>("stopped");
  const [liveBot, setLiveBot] = useState<LiveBot>(null);
  const [nowTs, setNowTs] = useState(0);

  const [activatingDemo, setActivatingDemo] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [purchasePlan, setPurchasePlan] = useState<LivePlanKey>("standard");
  const [purchasing, setPurchasing] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [changes, setChanges] = useState<Record<string, number>>({});

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/user-dashboard/bot/status");
      const data = await res.json();
      if (data.success && data.data) {
        const d = data.data;
        setBalance(d.balances?.account ?? 0);
        setDemoActivated(!!d.demoActivated);
        setDemoBotStatus(d.config?.status ?? "stopped");
        setLiveBot(d.liveBot ?? null);
        setNowTs(Date.now());
      } else {
        toast.error(data.error || "Failed to load bot data");
      }
    } catch (e) {
      console.error("Error fetching bot data:", e);
      toast.error("Failed to load bot data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
    fetchState();
    fetch("/api/user-dashboard/period-change")
      .then((r) => r.json())
      .then((d) => { if (d.success) setChanges(d.changes || {}); })
      .catch(() => {});
  }, [fetchState]);

  // ── Derived ──
  const now = nowTs;
  const liveActive = nowTs > 0 && !!liveBot && new Date(liveBot.expiresAt).getTime() > now;
  const daysLeft = liveActive
    ? Math.max(1, Math.ceil((new Date(liveBot!.expiresAt).getTime() - now) / 86400000))
    : 0;
  const progressLeft = liveActive
    ? Math.min(
        100,
        Math.max(
          0,
          ((new Date(liveBot!.expiresAt).getTime() - now) /
            (new Date(liveBot!.expiresAt).getTime() - new Date(liveBot!.activatedAt).getTime())) *
            100
        )
      )
    : 0;

  const selectedPlan = LIVE_PLANS[purchasePlan];
  const canAfford = balance >= selectedPlan.price;
  const balanceAfter = balance - selectedPlan.price;
  const previewExpiry = addMonths(new Date(), selectedPlan.months);

  // ── Actions ──
  const activateDemo = async () => {
    setActivatingDemo(true);
    try {
      const res = await fetch("/api/user-dashboard/bot/activate-demo", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setDemoActivated(true);
        toast.success("Demo bot activated");
      } else {
        toast.error(data.error || "Failed to activate demo bot");
      }
    } catch (e) {
      console.error("Error activating demo bot:", e);
      toast.error("Failed to activate demo bot");
    } finally {
      setActivatingDemo(false);
    }
  };

  const confirmPurchase = async () => {
    if (!canAfford || purchasing) return;
    setPurchasing(true);
    try {
      const res = await fetch("/api/user-dashboard/bot/purchase-live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: purchasePlan }),
      });
      const data = await res.json();
      if (data.success) {
        setBalance(typeof data.balance === "number" ? data.balance : balance - selectedPlan.price);
        setLiveBot(data.liveBot ?? null);
        setConfirmOpen(false);
        setSuccessOpen(true);
      } else {
        toast.error(data.error || "Purchase failed");
      }
    } catch (e) {
      console.error("Error purchasing live bot:", e);
      toast.error("Purchase failed. Please try again.");
    } finally {
      setPurchasing(false);
    }
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="w-full pt-4 md:pt-8 mb-8">
        <div className="mx-auto max-w-5xl space-y-6 animate-pulse">
          <div className="h-8 w-56 rounded bg-muted dark:bg-white/[0.06]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`${CARD} h-24`} />
            ))}
          </div>
          <div className={`${CARD} h-36`} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className={`${CARD} h-96`} />
            <div className={`${CARD} h-96`} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @keyframes popIn { from { opacity:0; transform:scale(0.9); } to { opacity:1; transform:scale(1); } }
      `}</style>

      <div className="w-full pt-4 md:pt-8 mb-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3.5">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${GREEN_TILE}`}>
                <Bot className={`h-5 w-5 ${ACCENT}`} />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">Trading Bots</h1>
                <p className="text-xs font-medium text-muted-foreground">
                  Let the bot trade for you. Start free with the demo, go live when you are ready.
                </p>
              </div>
            </div>
            <div className="h-[1px] bg-border dark:bg-white/[0.07]" />
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Available Balance",
                value: `$${fmtCompact(balance)}`,
                icon: Wallet,
                changePercent: changes.accountBalance ?? 0,
              },
              {
                label: "Active Bot",
                value: liveActive ? "Live bot" : demoActivated ? "Demo bot" : "None",
                icon: Bot,
                changePercent: 0,
              },
              {
                label: "Time Remaining",
                value: liveActive ? `${daysLeft} days` : "Unlimited",
                icon: Clock,
                changePercent: 0,
              },
              {
                label: "Plans Available",
                value: "3",
                icon: Layers,
                changePercent: 0,
              },
            ].map((stat, i) => (
              <div
                key={i}
                className={`${CARD} px-5 py-3 transition-colors hover:border-emerald-400/40`}
              >
                {/* TOP: Label + Icon */}
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <div className={`${GREEN_TILE} w-8 h-8 rounded-full flex items-center justify-center`}>
                    <stat.icon className={`w-4 h-4 ${ACCENT}`} />
                  </div>
                </div>

                {/* CENTER: Value */}
                <div className="mb-2">
                  <p className="text-xl font-extrabold tracking-tight text-foreground">
                    {stat.value}
                  </p>
                </div>

                {/* BOTTOM: Percentage Indicator */}
                <StatChangeBadge changePercent={stat.changePercent} />
              </div>
            ))}
          </div>

          {/* Active bot */}
          <div className={`${CARD} p-5 sm:p-6`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-bold tracking-tight text-foreground">
                      {liveActive
                        ? liveBot?.plan === "pro"
                          ? LIVE_PLANS.pro.name
                          : LIVE_PLANS.standard.name
                        : "Demo Bot"}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        liveActive || demoActivated
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                          : "border-amber-500/20 bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          liveActive || demoActivated ? "animate-pulse bg-emerald-400" : "bg-amber-500"
                        }`}
                      />
                      {liveActive || demoActivated ? "Active" : "Not activated"}
                    </span>
                    {demoActivated && !liveActive && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        Demo bot: {demoBotStatus}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {liveActive
                      ? `Trading with your real balance. Expires ${fmtDate(liveBot!.expiresAt)}.`
                      : demoActivated
                      ? `Practising on virtual funds — no risk to your balance. Manage it from the terminal (status: ${demoBotStatus}).`
                      : "Your default bot. Activate it to start practising for free."}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 sm:shrink-0">
                {liveActive || demoActivated ? (
                  <Link href={TERMINAL_HREF} className={`${PRIMARY_BTN} w-full px-6 py-3 sm:w-auto`}>
                    Open terminal <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button onClick={activateDemo} disabled={activatingDemo} className={`${PRIMARY_BTN} w-full px-6 py-3 sm:w-auto`}>
                    {activatingDemo ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Activating…
                      </>
                    ) : (
                      "Activate Demo Bot"
                    )}
                  </button>
                )}
              </div>
            </div>

            {liveActive && (
              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Plan time left</span>
                  <span className={`font-semibold tabular-nums ${ACCENT}`}>{daysLeft} days</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${progressLeft}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Live execution notice — hidden once a live plan is active */}
          {!liveActive && (
            <div className={`${TILE} flex gap-3 border-amber-500/20 p-4`}>
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Live bot execution is not yet enabled.</span>{" "}
                Live subscriptions can be purchased now, but real-money trading is not active yet. The free Demo
                Bot trades on virtual demo funds only.
              </p>
            </div>
          )}

          {/* Plans */}
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
            {/* Demo */}
            <PlanCard
              icon={FlaskConical}
              name="Demo Bot"
              tagline="Try the bot with virtual funds. No deposit needed."
              price="Free"
              priceNote="forever"
              badge="100% free"
              highlight
              tone="amber"
              features={[
                "Practise on virtual funds, zero risk",
                "Trades the 2-second Volatility Indices",
                "Full terminal, transactions and reports",
                "Start, pause and resume from the terminal",
                "No time limit, free forever",
              ]}
            >
              {liveActive ? (
                <button disabled className={`${DISABLED_BTN} w-full py-3`}>
                  Live bot is active
                </button>
              ) : demoActivated ? (
                <Link href={TERMINAL_HREF} className={`${SECONDARY_BTN} w-full py-3`}>
                  <Check className="h-4 w-4" /> Activated · Open terminal
                </Link>
              ) : (
                <button onClick={activateDemo} disabled={activatingDemo} className={`${AMBER_BTN} w-full py-3`}>
                  {activatingDemo ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Activating…
                    </>
                  ) : (
                    "Activate Demo Bot"
                  )}
                </button>
              )}
            </PlanCard>

            {/* Live — Standard */}
            <PlanCard
              icon={Zap}
              name={LIVE_PLANS.standard.name}
              tagline="The bot trades automatically with your real balance."
              price={`$${LIVE_PLANS.standard.price}`}
              priceNote={`for ${LIVE_PLANS.standard.months} months · about $${LIVE_PLANS.standard.price / LIVE_PLANS.standard.months}/month`}
              badge="Full access"
              features={[
                "Trades automatically with your real balance",
                "Runs 24/7 across all 2-second Volatility Indices",
                "Live terminal with real-time transactions and journal",
                "Detailed reports with CSV download",
                `${LIVE_PLANS.standard.months} months of access from activation`,
              ]}
            >
              {liveActive ? (
                <button disabled className={`${DISABLED_BTN} w-full py-3`}>
                  <Check className="h-4 w-4" /> Active · {daysLeft} days left
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPurchasePlan("standard");
                    setConfirmOpen(true);
                  }}
                  className={`${SECONDARY_BTN} w-full py-3`}
                >
                  {liveBot ? "Purchase again" : "Purchase Live Bot"} <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </PlanCard>

            {/* Live — Pro (full-time strategy) */}
            <PlanCard
              icon={Crown}
              name={LIVE_PLANS.pro.name}
              tagline="Full-time strategy. The bot trades around the clock with your real balance."
              price={`$${LIVE_PLANS.pro.price}`}
              priceNote={`for ${LIVE_PLANS.pro.months} months · about $${Math.round(LIVE_PLANS.pro.price / LIVE_PLANS.pro.months)}/month`}
              badge="Best value"
              highlight
              features={[
                "Everything in the standard live bot",
                "Full-time strategy — trades 24/7, every session",
                "Priority market scanning across all Volatility Indices",
                "Live terminal with real-time transactions and journal",
                "Detailed reports with CSV download",
                `${LIVE_PLANS.pro.months} months of access from activation`,
              ]}
            >
              {liveActive ? (
                <button disabled className={`${DISABLED_BTN} w-full py-3`}>
                  <Check className="h-4 w-4" /> Active · {daysLeft} days left
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPurchasePlan("pro");
                    setConfirmOpen(true);
                  }}
                  className={`${PRIMARY_BTN} w-full py-3`}
                >
                  {liveBot ? "Purchase again" : "Purchase Pro Bot"} <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </PlanCard>
          </div>

          {/* Giveaway */}
          <GiveawaySection />

          {/* Risk note */}
          <div className={`${TILE} flex gap-3 p-4`}>
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Trading involves risk and you can lose money. Demo results do not guarantee live results. Only trade
              with funds you can afford to lose.
            </p>
          </div>
        </div>
      </div>

      {/* ── Confirm purchase modal ── */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => !purchasing && setConfirmOpen(false)}
        >
          <div
            className={`${CARD} w-full max-w-md p-6 sm:p-8`}
            style={{ animation: "popIn 0.25s ease" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${GREEN_TILE}`}>
                <Zap className={`h-6 w-6 ${ACCENT}`} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-tight text-foreground">Activate Live Bot</h3>
                <p className="text-sm text-muted-foreground">Please confirm your purchase</p>
              </div>
            </div>

            <div className={`${TILE} mt-6 space-y-3 p-4 text-sm`}>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-semibold text-foreground">{selectedPlan.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-semibold text-foreground">{selectedPlan.months} months</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Expires</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                  {fmtDate(previewExpiry)}
                </span>
              </div>
              <div className={`border-t pt-3 ${DIVIDER}`}>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Price</span>
                  <span className={`text-lg font-black tabular-nums ${ACCENT}`}>${fmt(selectedPlan.price)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Current balance</span>
                <span className="font-semibold tabular-nums text-foreground">${fmt(balance)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Balance after</span>
                <span
                  className={`font-semibold tabular-nums ${canAfford ? "text-foreground" : "text-rose-500"}`}
                >
                  {canAfford ? `$${fmt(balanceAfter)}` : "Insufficient"}
                </span>
              </div>
            </div>

            {canAfford ? (
              <div className={`mt-4 flex gap-2 rounded-2xl border p-3 ${DIVIDER} bg-emerald-500/10`}>
                <ShieldCheck className={`mt-0.5 h-4 w-4 shrink-0 ${ACCENT}`} />
                <p className="text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-200">
                  <span className="font-bold">${fmt(selectedPlan.price)} will be deducted</span> from your account balance as
                  soon as you confirm. This purchase is not refundable.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <p className="text-[11px] leading-relaxed text-rose-600 dark:text-rose-300">
                  <span className="font-bold">Insufficient balance.</span> You need ${fmt(selectedPlan.price - balance)} more
                  to activate the live bot. Deposit funds and try again.
                </p>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                disabled={purchasing}
                className={`${SECONDARY_BTN} flex-1 py-3`}
              >
                Cancel
              </button>
              {canAfford ? (
                <button onClick={confirmPurchase} disabled={purchasing} className={`${PRIMARY_BTN} flex-[1.5] py-3`}>
                  {purchasing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Processing…
                    </>
                  ) : (
                    `Confirm · $${fmt(selectedPlan.price)}`
                  )}
                </button>
              ) : (
                <Link href="/user-dashboard/FUND_ACCOUNT/deposit" className={`${PRIMARY_BTN} flex-[1.5] py-3`}>
                  Deposit funds
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Success modal ── */}
      {successOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div
            className={`${CARD} w-full max-w-sm p-8 text-center`}
            style={{ animation: "popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}
          >
            <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${GREEN_TILE}`}>
              <Check className={`h-9 w-9 ${ACCENT}`} strokeWidth={2.5} />
            </div>
            <h3 className="mb-1 text-2xl font-extrabold tracking-tight text-foreground">Live Bot Activated! 🚀</h3>
            <p className="mb-6 text-sm text-muted-foreground">
              ${fmt(selectedPlan.price)} was deducted from your balance. Your bot is now trading.
            </p>
            <div className={`${TILE} mb-6 space-y-2 p-4 text-left text-sm`}>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">New balance</span>
                <span className="font-semibold tabular-nums text-foreground">${fmt(balance)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Expires</span>
                <span className="font-semibold text-foreground">{liveBot ? fmtDate(liveBot.expiresAt) : "—"}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSuccessOpen(false)} className={`${SECONDARY_BTN} flex-1 py-3`}>
                Close
              </button>
              <Link href={TERMINAL_HREF} className={`${PRIMARY_BTN} flex-1 py-3`}>
                Open terminal
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}