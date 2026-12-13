"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { Coins, Cpu, Gift } from "lucide-react";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const CARD =
  "relative overflow-hidden rounded-[28px] border border-border bg-card " +
  "dark:border-white/[0.09] dark:border-t-emerald-300/25 dark:border-l-emerald-300/20 dark:bg-[#080b0a] " +
  "dark:bg-[radial-gradient(120%_90%_at_0%_0%,rgba(16,185,129,0.10),transparent_55%),linear-gradient(180deg,rgba(255,255,255,0.025),transparent)]";

const ROW =
  "flex min-h-[75px] items-center gap-2.5 rounded-[20px] border border-border bg-muted/40 py-2 pl-2.5 pr-3 " +
  "dark:border-white/[0.08] dark:bg-white/[0.02] transition-colors duration-300 " +
  "hover:border-emerald-500/40 dark:hover:border-emerald-300/30 dark:hover:bg-emerald-400/[0.05]";

const TILE =
  "flex h-[50px] w-[50px] items-center justify-center overflow-hidden rounded-xl border-2 border-emerald-400/70";

const PILL =
  "absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full " +
  "bg-[#7cf0c0] px-[7px] text-[9.5px] font-extrabold leading-[16px] text-emerald-950";

const BUTTON =
  "inline-flex h-[38px] min-w-[85px] shrink-0 items-center justify-center rounded-full border border-emerald-300/25 px-4 " +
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
        {action}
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
  const [paused, setPaused] = useState(false);

  const overview = tab === "overview";
  const start = PAGE_STARTS[page];
  const visible = overview ? BROKERS.slice(start, start + PER_PAGE) : BROKERS;

  // auto-advance the platform list on the overview tab
  useEffect(() => {
    if (!overview || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setPage((p) => (p + 1) % PAGE_STARTS.length), 6000);
    return () => clearTimeout(t);
  }, [overview, paused, page]);

  return (
    <section className="w-full font-sans">
      <style>{`
        @keyframes igFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        .ig-float { animation: igFloat 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ig-float { animation: none; } }
      `}</style>

      <div className="mx-auto w-full max-w-[1500px] px-4 py-10 lg:px-5">
        {/* ───────── Tabs ───────── */}
        <div className="mb-[18px] inline-flex max-w-full items-center overflow-x-auto rounded-full border border-border bg-muted/40 p-px dark:border-white/10 dark:bg-white/[0.03]">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`h-[34px] cursor-pointer whitespace-nowrap rounded-full border px-2.5 text-[12px] font-bold transition-colors sm:px-4 sm:text-[13px] ${
                tab === t.id
                  ? "border-emerald-300/20 bg-[linear-gradient(180deg,#0f4a34,#0a2c20)] text-white"
                  : "border-transparent text-foreground/80 hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
          <span className="flex cursor-not-allowed items-center gap-1 whitespace-nowrap px-2 text-[12px] font-semibold text-muted-foreground/60 sm:gap-1.5 sm:px-4 sm:text-[13px]">
            Analytics
            <span className="rounded-full border border-border bg-muted px-1.5 text-[10px] font-bold leading-[16px] dark:border-white/10 dark:bg-white/[0.07]">
              Soon
            </span>
          </span>
        </div>

        {/* ───────── Hero banner ───────── */}
        <div className={`${CARD} mb-[18px] flex min-h-[160px] items-center`}>
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "repeating-linear-gradient(90deg, #6ee7b7 0 1px, transparent 1px 77px)",
              maskImage: "linear-gradient(90deg, transparent 40%, black 85%)",
              WebkitMaskImage: "linear-gradient(90deg, transparent 40%, black 85%)",
            }}
          />
          <h2
            className={`${display.className} relative z-10 flex-1 px-5 py-7 text-center text-[28px] font-medium leading-[1.15] tracking-[-0.015em] text-foreground sm:text-[34px] xl:text-[35px] lg:text-left`}
          >
            Trade With Our <em className="text-emerald-600 dark:text-white">Expert</em>
            <br className="hidden sm:block" /> Trading Platforms
          </h2>
          <HeroCluster />
        </div>

        {/* ───────── Lower cards ───────── */}
        <div className={`grid grid-cols-1 gap-[13px] ${overview ? "xl:grid-cols-[minmax(0,2.02fr)_minmax(0,1fr)]" : ""}`}>
          {tab !== "rewards" && (
            <div
              className={`${CARD} p-[21px]`}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <div className="mb-4 flex min-h-[26px] items-center justify-between gap-4">
                <h3 className={`${display.className} text-[19px] font-semibold text-foreground`}>
                  Supported Trading Platforms
                </h3>
                {overview && (
                  <div className="flex shrink-0 items-center gap-[5px]">
                    {PAGE_STARTS.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Page ${i + 1}`}
                        aria-current={i === page}
                        onClick={() => setPage(i)}
                        className="cursor-pointer py-2"
                      >
                        <span
                          className={`block h-[3px] w-7 rounded-full transition-colors ${
                            i === page ? "bg-foreground" : "bg-muted-foreground/30"
                          }`}
                        />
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
            <div className={`${CARD} p-[21px]`}>
              <div className="mb-4 flex min-h-[26px] items-center">
                <h3 className={`${display.className} text-[19px] font-semibold text-foreground`}>Rewards &amp; Income</h3>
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