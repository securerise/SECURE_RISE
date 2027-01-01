"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Montserrat, IBM_Plex_Mono } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

// Files live in /public — folder name is case-sensitive on Vercel.
const HERO_VIDEOS = [
  "/SR_VIDEOS/sr1.mp4",
  // "/SR_VIDEOS/sr2.mp4",
  "/SR_VIDEOS/sr3.mp4",
  "/SR_VIDEOS/sr4.mp4",
];

function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const PILLS = ["SR Trading Bot", "Broker Accounts"];

const BULLETS = [
  "Fund your own broker account and let the SR Trading Bot trade it automatically — currently on Volatility 100, more instruments coming.",
  "Prefer passive income? Invest in a plan and earn daily ROI credited every 24 hours for 14 days.",
];

const Counter = ({ target }: { target: number }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count.toLocaleString()}</>;
};

const FADE_MS = 1200;

export default function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playlist, setPlaylist] = useState(() => shuffled(HERO_VIDEOS));
  const [index, setIndex] = useState(0);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Fade the new clip in once mounted
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  // Some browsers pause autoplay videos — nudge it
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.ended) v.currentTime = 0;
    v.play().catch(() => {});
  }, [playlist, index]);

  const handleEnded = () => {
    setPrevSrc(playlist[index]);
    if (index + 1 < playlist.length) {
      setIndex(index + 1);
    } else {
      setPlaylist(shuffled(HERO_VIDEOS));
      setIndex(0);
    }
    // Unmount the outgoing clip after the crossfade finishes
    window.setTimeout(() => setPrevSrc(null), FADE_MS + 100);
  };

  const fadeClass = (isActive: boolean) =>
    `absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-in-out ${
      mounted && isActive ? "opacity-100" : "opacity-0"
    }`;

  return (
    <section className="relative w-full overflow-x-clip lg:mb-30">
      {/* ───────────── Full-screen video background ───────────── */}
      <div className="relative h-[calc(100svh-2rem)] w-full overflow-hidden bg-emerald-950 lg:min-h-[630px]">
        {prevSrc !== null && prevSrc !== playlist[index] && (
          <video
            key={prevSrc}
            className={fadeClass(false)}
            src={prevSrc}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        )}
        <video
          key={playlist[index]}
          ref={videoRef}
          className={fadeClass(true)}
          src={playlist[index]}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleEnded}
          aria-hidden="true"
        />

        {/* Top-left platform pills */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`${plexMono.className} absolute left-4 top-25 z-10 flex flex-wrap items-center gap-2 md:left-8 lg:top-20`}
        >
          {PILLS.map((p, i) => (
            <span
              key={p}
              className={`rounded-full px-4 py-1.5 text-[11px] font-medium tracking-wide backdrop-blur-md ${
                i === 0
                  ? "border border-emerald-400/40 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 text-emerald-50"
                  : "border border-white/30 bg-white/15 text-white"
              }`}
            >
              {p}
            </span>
          ))}
        </motion.div>

        {/* Bottom-left: global traders + AI execution */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="absolute bottom-5 left-4 z-10 max-w-[260px] rounded-2xl border border-emerald-400/20 bg-emerald-950/50 p-4 text-white backdrop-blur-md md:bottom-8 md:left-8 md:max-w-xs md:p-5"
        >
          <h2
            className={`${montserrat.className} text-3xl font-black md:text-4xl`}
          >
            <Counter target={10000} /> <span className="text-emerald-400">+</span>
          </h2>
          <p className="mt-1 text-xs font-bold uppercase tracking-widest text-emerald-400">
            Global Traders
          </p>

          <div className="mt-4 border-t border-emerald-400/15 pt-3">
            <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              SR Bot Live
            </div>
            <p className="text-xs leading-relaxed text-white/70">
              The SR Trading Bot executes trades on your funded broker account
              around the clock — you set the risk limits, it does the trading.
            </p>
          </div>
        </motion.div> */}
      </div>

      {/* ───────────── Overlapping content box (bottom-right) ───────────── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative z-20 w-full border-l-4 border-emerald-400 bg-gradient-to-br from-emerald-950 via-[#081a15] to-emerald-900 p-6 text-white md:p-12 lg:absolute lg:-bottom-20 lg:right-0 lg:w-[48%] lg:p-10 xl:w-[43%]"
      >
        {/* soft glow */}
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-emerald-500/20 blur-[80px]" />

        <div className="relative max-w-xl">
          {/* Bullets */}
          <ul className="mb-6 space-y-2">
            {BULLETS.map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 text-xs font-medium leading-relaxed text-white/70 md:text-sm"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {/* Headline */}
          <h1
            className={`${montserrat.className} mb-8 text-2xl font-black uppercase leading-[1.30] tracking-tight md:text-[30px]`}
          >
            Your broker account, traded by our SECURE RISE AI bot.
          </h1>

          {/* CTAs */}
          <div className="flex flex-row items-stretch gap-3 sm:items-center sm:gap-4">
            <Link
              href="/auth-page/login"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-all hover:border-white hover:bg-white hover:text-emerald-900 active:scale-95 sm:w-auto"
            >
              Sign in now
            </Link>
            <Link
              href="/auth-page/register"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-emerald-400/40 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 px-7 py-3.5 text-xs font-extrabold uppercase tracking-widest text-emerald-50 transition-all hover:from-emerald-500 hover:via-emerald-600 hover:to-emerald-800 active:scale-95 sm:w-auto"
            >
              $20 on signup
              <ArrowUpRight className="hidden h-4 w-4 text-emerald-200 sm:block lg:block" />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}