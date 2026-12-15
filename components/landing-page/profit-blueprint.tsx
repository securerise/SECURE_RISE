"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { ArrowUpRight, Coins, Cpu, Gift, Layers, Sparkles } from "lucide-react";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const CARD =
  "relative overflow-hidden rounded-[28px] border border-border bg-card " +
  "dark:border-white/[0.09] dark:border-t-emerald-300/25 dark:border-l-emerald-300/20 dark:bg-[#080b0a] " +
  "dark:bg-[radial-gradient(120%_90%_at_0%_0%,rgba(16,185,129,0.11),transparent_55%),linear-gradient(180deg,rgba(255,255,255,0.025),transparent)]";

const ROW =
  "group flex min-h-[76px] items-center gap-3 rounded-[20px] border border-border bg-muted/40 py-2.5 pl-3 pr-3.5 " +
  "dark:border-white/[0.08] dark:bg-white/[0.02] transition-all duration-200 " +
  "hover:-translate-y-0.5 hover:border-emerald-500/45 hover:bg-emerald-500/[0.04] " +
  "dark:hover:border-emerald-300/35 dark:hover:bg-emerald-400/[0.05]";

const TILE =
  "flex h-[50px] w-[50px] items-center justify-center overflow-hidden rounded-xl border-2 border-emerald-400/70 shadow-sm";

const PILL =
  "absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full " +
  "bg-[#7cf0c0] px-2 text-[9.5px] font-extrabold leading-[16px] text-emerald-950 shadow-sm";

const BUTTON =
  "inline-flex h-[38px] min-w-[86px] shrink-0 items-center justify-center gap-1 rounded-full border border-emerald-300/25 px-4 " +
  "bg-[linear-gradient(180deg,#14412f,#0a2a1f)] text-[13px] font-bold text-white " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-emerald-300/60 hover:brightness-125 " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400";

// ─── DATA ─────────────────────────────────────────────────────────────────────
// TODO: replace "#" with your real pages or referral links
type Broker = { label: string; logo: string; tag: string; text: string; href: string };

const BROKERS: Broker[] = [
  { label: "MT4 / MT5", logo: "/BROKER_LOGOS/mt5.png", tag: "Platform", text: "MetaTrader terminals", href: "#" },
  { label: "Exness", logo: "/BROKER_LOGOS/exness.png", tag: "Broker", text: "Forex and CFD broker", href: "#" },
  { label: "Capital.com", logo: "/BROKER_LOGOS/capital.png", tag: "Broker", text: "CFD trading broker", href: "#" },
  { label: "Deriv", logo: "/BROKER_LOGOS/deriv.png", tag: "Broker", text: "Online trading broker", href: "#" },
  { label: "Pocket Option", logo: "/BROKER_LOGOS/pocketoption.png", tag: "Binary", text: "Binary options platform", href: "#" },
  { label: "Quotex", logo: "/BROKER_LOGOS/quotex.png", tag: "Binary", text: "Binary options platform", href: "#" },
  { label: "TradingView", logo: "/BROKER_LOGOS/tradingview.png", tag: "Charts", text: "Charting and market analysis", href: "#" },
  { label: "IQ Option", logo: "/BROKER_LOGOS/iqoptions.png", tag: "Binary", text: "Options trading platform", href: "#" },
  { label: "TradeLocker", logo: "/BROKER_LOGOS/tradelocker.png", tag: "Platform", text: "Web trading platform", href: "#" },
];

const REWARDS = [
  { icon: Gift, tag: "$20", title: "Instant $20 Bonus", text: "Unlocks with your first payout", action: "Claim", href: "#" },
  { icon: Coins, tag: "Daily", title: "Daily Passive Income", text: "Invest once, earn ROI every 24 hours", action: "Start", href: "#" },
  { icon: Cpu, tag: "Bot", title: "SR Trading Bot", text: "Trades your funded broker account automatically", action: "View", href: "#" },
];

type TabId = "overview" | "platforms" | "rewards";
const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "platforms", label: "Platforms" },
  { id: "rewards", label: "Rewards" },
];

const PER_PAGE = 6;
// the last page is pulled back so the grid is always full
const PAGE_STARTS = Array.from({ length: Math.ceil(BROKERS.length / PER_PAGE) }, (_, i) =>
  Math.max(0, Math.min(i * PER_PAGE, BROKERS.length - PER_PAGE))
);

// hero logo cluster, positioned inside a 420 x 158 box
const FLOATERS = [
  // back row (faded)
  { i: 4, x: 22, y: 54, size: 34, back: true },
  { i: 8, x: 80, y: 31, size: 30, back: true },
  { i: 3, x: 186, y: 14, size: 28, back: true },
  { i: 5, x: 340, y: 27, size: 30, back: true },
  // front row
  { i: 2, x: 32, y: 80, size: 44, back: false },
  { i: 0, x: 108, y: 98, size: 48, back: false },
  { i: 1, x: 214, y: 101, size: 50, back: false },
  { i: 6, x: 316, y: 88, size: 48, back: false },
  { i: 7, x: 372, y: 58, size: 42, back: false },
];

// ─── SMALL PIECES ─────────────────────────────────────────────────────────────
const initialsOf = (label: string) => {
  const words = label.replace(/[^a-zA-Z0-9 ]/g, "").split(" ").filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return words[0].slice(0, 2).toUpperCase();
};

// Logo image that falls back to initials if the file is missing
function Logo({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="flex h-full w-full items-center justify-center rounded-xl text-[13px] font-extrabold text-emerald-900">
        {initialsOf(label)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={label}
      // also catches images that failed before React hydrated
      ref={(img) => {
        if (img && img.complete && img.naturalWidth === 0) setFailed(true);
      }}
      onError={() => setFailed(true)}
      className="h-full w-full rounded-xl object-contain"
    />
  );
}

function Row({
  media,
  tag,
  title,
  text,
  action,
  href,
}: {
  media: React.ReactNode;
  tag: string;
  title: string;
  text: string;
  action: string;
  href: string;
}) {
  return (
    <div className={ROW}>
      <div className="relative shrink-0">
        {media}
        <span className={PILL}>{tag}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14.5px] font-bold leading-tight text-foreground">{title}</p>
        <p className="mt-0.5 truncate text-[12.5px] leading-tight text-muted-foreground">{text}</p>
      </div>
      <Link href={href} className={BUTTON} aria-label={`${action}: ${title}`}>
        <span>{action}</span>
        <ArrowUpRight className="h-3.5 w-3.5 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </div>
  );
}

const BrokerRow = ({ b }: { b: Broker }) => (
  <Row
    media={
      <div className={`${TILE} bg-white p-1`}>
        <Logo src={b.logo} label={b.label} />
      </div>
    }
    tag={b.tag}
    title={b.label}
    text={b.text}
    action="View"
    href={b.href}
  />
);

const RewardRow = ({ r }: { r: (typeof REWARDS)[number] }) => (
  <Row
    media={
      <div className={`${TILE} bg-[#06140f]`}>
        <r.icon className="h-6 w-6 text-emerald-300" />
      </div>
    }
    tag={r.tag}
    title={r.title}
    text={r.text}
    action={r.action}
    href={r.href}
  />
);

function HeroCluster() {
  return (
    <div className="pointer-events-none relative mr-[30px] hidden h-[158px] w-[420px] shrink-0 lg:block" aria-hidden="true">
      <div className="absolute left-[104px] top-[58px] h-[46px] w-[226px] rounded-[50%] border border-emerald-300/25" />
      <div className="absolute left-[50px] top-[44px] h-[74px] w-[334px] rounded-[50%] border border-emerald-300/10" />
      <div className="absolute left-[150px] top-[14px] h-32 w-32 rounded-full bg-emerald-400/30 blur-2xl" />

      {FLOATERS.map((f, n) => {
        const b = BROKERS[f.i];
        return (
          <div
            key={b.label}
            className={`ig-float absolute flex items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-0.5 ${
              f.back
                ? "border-white/10 opacity-25"
                : "z-20 border-emerald-300/70 shadow-[0_8px_20px_rgba(0,0,0,0.45),0_0_14px_rgba(52,211,153,0.3)]"
            }`}
            style={{ left: f.x, top: f.y, width: f.size, height: f.size, animationDelay: `${-n * 0.7}s` }}
          >
            <Logo src={b.logo} label={b.label} />
          </div>
        );
      })}

      {/* centre logo */}
      <div className="ig-float absolute left-[174px] top-[30px] z-10 flex h-[90px] w-[86px] items-center justify-center overflow-hidden rounded-xl border border-emerald-200/40 bg-[linear-gradient(145deg,rgba(110,231,183,0.45),rgba(13,59,46,0.9))] shadow-[0_0_40px_rgba(52,211,153,0.45)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/favicon.ico"
          alt="Secure Rise"
          className="h-14 w-14 rounded-xl object-contain"
        />
      </div>
    </div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function InvestmentFeatureGrid() {
  const [tab, setTab] = useState<TabId>("overview");
  const [page, setPage] = useState(0);
  const [category, setCategory] = useState<string>("All");

  const overview = tab === "overview";
  const start = PAGE_STARTS[page];

  const categories = useMemo(() => {
    const unique = Array.from(new Set(BROKERS.map((b) => b.tag)));
    return ["All", ...unique];
  }, []);

  const visible = useMemo(() => {
    if (overview) {
      return BROKERS.slice(start, start + PER_PAGE);
    }
    if (category === "All") return BROKERS;
    return BROKERS.filter((b) => b.tag === category);
  }, [overview, start, category]);

  // auto-advance the platform list on the overview tab
  useEffect(() => {
    if (!overview) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setPage((p) => (p + 1) % PAGE_STARTS.length), 6000);
    return () => clearTimeout(t);
  }, [overview, page]);

  return (
    <section className="w-full font-sans">
      <style>{`
        @keyframes igFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        .ig-float { animation: igFloat 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ig-float { animation: none; } }
      `}</style>

      <div className="mx-auto w-full max-w-[1500px] px-4 py-10 lg:px-5">
        {/* ───────── Top Navigation & Status Bar ───────── */}
        <div className="mb-[18px] flex flex-wrap items-center justify-center gap-3 sm:justify-between">
          <div className="inline-flex max-w-full items-center overflow-x-auto rounded-full border border-border bg-muted/40 p-1 dark:border-white/10 dark:bg-white/[0.03]">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`h-[34px] cursor-pointer whitespace-nowrap rounded-full border px-3.5 text-[12px] font-bold transition-colors sm:px-4 sm:text-[13px] ${
                  tab === t.id
                    ? "border-emerald-300/20 bg-[linear-gradient(180deg,#0f4a34,#0a2c20)] text-white shadow-sm"
                    : "border-transparent text-foreground/80 hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/30 px-3 py-1.5 dark:border-white/10 dark:bg-white/[0.02]">
              <Layers className="h-3.5 w-3.5 text-emerald-400" />
              <strong className="font-semibold text-foreground">{BROKERS.length}</strong> Platforms
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/30 px-3 py-1.5 dark:border-white/10 dark:bg-white/[0.02]">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <strong className="font-semibold text-foreground">{REWARDS.length}</strong> Rewards
            </span>
          </div>
        </div>

        {/* ───────── Hero banner ───────── */}
        <div className={`${CARD} mb-[18px] flex min-h-[168px] items-center justify-between`}>
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "repeating-linear-gradient(90deg, #6ee7b7 0 1px, transparent 1px 77px)",
              maskImage: "linear-gradient(90deg, transparent 40%, black 85%)",
              WebkitMaskImage: "linear-gradient(90deg, transparent 40%, black 85%)",
            }}
          />
          <div className="relative z-10 flex-1 px-6 py-7 text-center lg:pl-8 lg:text-left">
            <h2
              className={`${display.className} text-[28px] font-medium leading-[1.15] tracking-[-0.015em] text-foreground sm:text-[34px] xl:text-[36px]`}
            >
              Trade With Our <em className="not-italic text-emerald-600 dark:text-emerald-300">Expert</em>
              <br className="hidden sm:block" /> Trading Platforms
            </h2>
          </div>
          <HeroCluster />
        </div>

        {/* ───────── Lower cards ───────── */}
        <div className={`grid grid-cols-1 gap-[14px] ${overview ? "xl:grid-cols-[minmax(0,2.02fr)_minmax(0,1fr)]" : ""}`}>
          {tab !== "rewards" && (
            <div className={`${CARD} p-5 sm:p-[22px]`}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className={`${display.className} text-[19px] font-semibold text-foreground`}>
                  Supported Trading Platforms
                </h3>

                {!overview && (
                  <div className="flex w-full flex-wrap items-center justify-center gap-1.5 lg:w-auto lg:justify-end">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          category === cat
                            ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-400/40"
                            : "bg-muted/40 text-muted-foreground hover:text-foreground border border-transparent dark:bg-white/[0.03]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className={`grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${overview ? "" : "lg:grid-cols-3"}`}>
                {visible.map((b) => (
                  <BrokerRow key={b.label} b={b} />
                ))}
              </div>
            </div>
          )}

          {tab !== "platforms" && (
            <div className={`${CARD} p-5 sm:p-[22px]`}>
              <div className="mb-4 flex min-h-[28px] items-center justify-between gap-2">
                <h3 className={`${display.className} text-[19px] font-semibold text-foreground`}>
                  Rewards &amp; Income
                </h3>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                  Member Perks
                </span>
              </div>
              <div className={`grid grid-cols-1 gap-3.5 ${overview ? "" : "lg:grid-cols-3"}`}>
                {REWARDS.map((r) => (
                  <RewardRow key={r.title} r={r} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}