"use client";

import { Montserrat } from "next/font/google";
import { Check, Monitor, Globe, Smartphone } from "lucide-react";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

/* ─────────────────────────────────────────────
   Video paths — files live in /public.
   Change these two lines if your folder/file names differ
   (paths are case-sensitive on Linux / Vercel).
───────────────────────────────────────────── */
const TERMINAL_VIDEO = "/VIDEOS/MTR.mp4";
const MT5_VIDEO = "/VIDEOS/chart.mp4";

const PLATFORMS = [
  {
    badge: "SR",
    logo: "/BROKER_LOGOS/Securerise.png",
    name: "Secure Rise Terminal",
    desc: "Your broker account, traded by the SR Bot. Automated execution on Volatility 100 with real-time tracking and full activity logs.",
    chips: ["Volatility 100", "Bot Execution", "Activity Log"],
    available: [
      { icon: Monitor, label: "Desktop" },
      { icon: Globe, label: "Web" },
      { icon: Smartphone, label: "iOS & Android" },
    ],
    video: TERMINAL_VIDEO,
  },
  {
    badge: "5",
    logo: "/BROKER_LOGOS/mt5.png",
    name: "MetaTrader 5",
    desc: "The next-generation trading platform with deeper market analysis tools, expanded timeframes, and advanced orders.",
    chips: ["Advanced Charting", "21 Timeframes", "Advanced Orders"],
    available: [
      { icon: Monitor, label: "Desktop" },
      { icon: Globe, label: "Web" },
      { icon: Smartphone, label: "iOS & Android" },
    ],
    video: MT5_VIDEO,
  },
];

export default function TradingPlatforms() {
  return (
    <section
      id="platforms"
      className="relative w-full overflow-hidden bg-background py-10 md:py-10"
    >
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center md:mb-10">
          <h2
            className={`${montserrat.className} text-2xl font-black uppercase leading-tight tracking-tight text-foreground md:text-2xl`}
          >
            Available Trading Platforms
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-base text-muted-foreground md:text-lg">
            Your broker account and investment plans, fully synced with SECURE RISE. Monitor and trade from anywhere, on any device.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 items-start cursor-pointer gap-6 md:grid-cols-2 lg:gap-8">
          {PLATFORMS.map((p) => (
            <article
              key={p.name}
              className="group relative rounded-[1.75rem] border border-emerald-500/20 bg-card p-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/50 md:p-5"
            >
              {/* Video frame */}
              <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950">
                <div className="aspect-[16/10] w-full">
                  <video
                    className="h-full w-full object-cover"
                    src={p.video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={`${p.name} platform preview`}
                  />
                </div>
                {/* soft inner highlight */}
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-emerald-200/15" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-emerald-950/50 to-transparent" />
              </div>

              {/* Title row */}
              <div className="mt-6 flex items-center gap-4 px-1">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-500/30 bg-white p-1.5 shadow-lg shadow-emerald-700/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.logo}
                    alt={`${p.name} logo`}
                    className="h-full w-full object-contain rounded-lg"
                  />
                </div>
                <div>
                  <p
                    className={`${montserrat.className} text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-600 dark:text-emerald-400`}
                  >
                    Platform
                  </p>
                  <h3
                    className={`${montserrat.className} text-xl font-extrabold leading-tight text-foreground md:text-2xl`}
                  >
                    {p.name}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className="mt-4 px-1 text-sm leading-relaxed text-muted-foreground md:text-[15px]">
                {p.desc}
              </p>

              {/* Feature chips */}
              <div className="mt-5 flex flex-wrap gap-2 px-1">
                {p.chips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    <Check
                      size={12}
                      className="text-emerald-600 dark:text-emerald-400"
                    />
                    {chip}
                  </span>
                ))}
              </div>

              {/* Available on */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-1 pt-4">
                <span
                  className={`${montserrat.className} text-[10px] font-bold uppercase tracking-widest text-muted-foreground`}
                >
                  Available on
                </span>
                {p.available.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground"
                  >
                    <Icon
                      size={14}
                      className="text-emerald-600 dark:text-emerald-400"
                    />
                    {label}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}