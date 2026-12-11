"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Montserrat } from "next/font/google";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const AVATARS = [
  "https://github.com/shadcn.png",
  "https://github.com/shadcn.png",
  "https://github.com/shadcn.png",
  "https://github.com/shadcn.png",
];

const BOTTOM_STATS = [
  {
    label: "Stat Overview",
    value: "Scale Rise",
    sub: "New Opportunities",
  },
  { label: "#1 Platform", value: "Top Rated", sub: "Investment Platform" },
  { label: "Trading Plans", value: "250+", sub: "Investment Options" },
  { label: "Avg Daily ROI", value: "10%", sub: "Daily Returns" },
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

export default function HeroSection() {
  const [isMounted, setIsMounted] = useState(false);
  const [userAvatars, setUserAvatars] = useState(AVATARS);

  useEffect(() => {
    setIsMounted(true);
    fetchRandomUsers();
  }, []);

  const fetchRandomUsers = async () => {
    try {
      const response = await fetch("/api/users/random");
      const data = await response.json();
      if (data.success && data.users) {
        const avatarUrls = data.users.map((user: any) => user.profileImage);
        setUserAvatars(avatarUrls);
      }
    } catch (error) {
      console.error("Failed to fetch random users:", error);
    }
  };

  if (!isMounted) return <div className="min-h-screen lg:h-dvh bg-background" />;

  return (
    <section className="relative w-full overflow-hidden bg-background flex flex-col min-h-screen lg:h-dvh lg:min-h-[680px] mb-10">
      {/* Subtle Ambient Emerald Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-emerald-600/10 blur-[140px]"
      />

      {/* MAIN CONTENT GRID */}
      <div className="flex-1 min-h-0 relative z-10 mx-auto w-full max-w-[1500px] px-6 lg:px-10 flex flex-col lg:grid lg:grid-cols-12 gap-0 pt-20 lg:pt-14 items-center lg:items-stretch">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6 xl:space-y-7 lg:text-left z-20 py-13 lg:py-0">
          <div className="space-y-4">
            <h1
              className={`${montserrat.className} text-4xl md:text-5xl xl:text-4xl font-black leading-[1.1] uppercase text-foreground`}
            >
              We connect your funds to skilled traders.
            </h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto lg:mx-0">
              Trade on Bitcoin, Gold, Oil, Apple, Tesla and 6,400+ other
              world-renowned markets. Our institutional-grade platform ensures
              your capital scales with precision.
            </p>
          </div>

          {/* CTA BUTTONS — Rounded-full with emerald palette */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto px-8 py-6 cursor-pointer text-sm font-bold rounded-full border-emerald-500/35 bg-emerald-950/10 text-emerald-700 dark:text-emerald-300 backdrop-blur-md hover:border-emerald-400/70 hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-200 transition-all"
            >
              <Link href="/auth-page/login" className="flex items-center justify-center gap-2">
                SIGN IN NOW
              </Link>
            </Button>

            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto px-8 py-6 cursor-pointer text-sm font-extrabold rounded-full border border-emerald-400/40 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 text-emerald-50 shadow-lg shadow-emerald-950/30 hover:from-emerald-500 hover:via-emerald-600 hover:to-emerald-800 hover:shadow-emerald-500/25 hover:scale-[1.03] active:scale-[0.98] transition-all"
            >
              <Link
                href="/auth-page/register"
                className="flex items-center justify-center gap-2"
              >
                $20 ON SIGNUP
                <ArrowUpRight className="h-4 w-4 text-emerald-200" />
              </Link>
            </Button>
          </div>

          {/* TRUST METRICS */}
          <div className="flex items-center justify-start lg:justify-start gap-4 flex-wrap pt-1">
            <div className="flex flex-col">
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 leading-none mb-1">
                10%
              </span>
              <span className="text-[9px] uppercase tracking-widest font-semibold text-muted-foreground">
                Avg. Daily ROI
              </span>
            </div>
            <div className="h-7 w-px bg-emerald-500/20" />
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground leading-none mb-1">
                256-bit
              </span>
              <span className="text-[9px] uppercase tracking-widest font-semibold text-muted-foreground">
                AES Encryption
              </span>
            </div>
            <div className="h-7 w-px bg-emerald-500/20" />
            <div className="flex items-center gap-2.5">
              <div className="flex -space-x-2.5">
                {userAvatars.map((src, i) => (
                  <div
                    key={i}
                    className="h-11 w-11 cursor-pointer rounded-full border-2 border-emerald-500 dark:border-emerald-400 bg-emerald-950 overflow-hidden"
                  >
                    <img
                      src={src}
                      alt="User"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-foreground leading-none mb-1">
                  10.2K+
                </span>
                <span className="text-[9px] uppercase tracking-widest font-semibold text-muted-foreground">
                  Realtime Users
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN — Full-width on mobile, full-height on desktop */}
        <div className="lg:col-span-4 flex justify-center pt-6 lg:pt-10 items-end w-[calc(100%+3rem)] -mx-6 sm:w-full sm:mx-0 lg:h-full relative overflow-visible">
          <div className="relative w-full lg:w-[115%] lg:h-full flex items-end justify-center">
            <Image
              src="https://i.postimg.cc/QxmVCMZ7/phone-half.png"
              alt="Trading Interface"
              width={600}
              height={1100}
              sizes="(max-width: 1024px) 100vw, 520px"
              className="w-[90%] max-w-[400px] sm:max-w-[500px] h-auto lg:w-auto lg:h-full lg:max-h-full object-contain object-bottom"
            />
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-2 flex flex-col justify-center space-y-8 py-8 lg:py-0 z-20 lg:text-left">
          <div>
            <h2
              className={`${montserrat.className} text-4xl xl:text-4xl font-black text-foreground`}
            >
              <Counter target={10000} />{" "}
              <span className="text-emerald-600 dark:text-emerald-400">+</span>
            </h2>
            <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm tracking-widest uppercase mt-2">
              Global Traders
            </p>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" />
              AI Execution
            </div>
            <h3 className="text-base font-extrabold uppercase leading-tight text-foreground">
              Advanced technology
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed mx-auto lg:mx-0">
              We are bringing the future of AI trading technology to companies
              worldwide.
            </p>
          </div>
        </div>
      </div>

      {/* BOTTOM STATS BAR */}
      <div className="relative z-30 shrink-0 border-t border-emerald-500/20 bg-background w-full">
        <div className="mx-auto max-w-[1440px] px-0 lg:px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-emerald-500/15">
            {BOTTOM_STATS.map((item, i) => (
              <div key={i} className="flex flex-col px-6 py-4 lg:py-5 space-y-1">
                <span className="text-sm font-bold uppercase tracking-tighter text-foreground">
                  {item.label}
                </span>
                <span className="text-sm text-emerald-700/80 dark:text-emerald-300/75 leading-none">
                  {item.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}