"use client";

import { useEffect, useState } from "react";
import { Gift, Clock } from "lucide-react";

// Individual digit component that slides up when the value changes
function AnimatedUnit({ value, label }: { value: number; label: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (value !== displayValue) {
      setAnimate(true);
      const timer = setTimeout(() => {
        setDisplayValue(value);
        setAnimate(false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [value, displayValue]);

  return (
    <span className="inline-flex items-center mx-0.5">
      <span className="inline-block overflow-hidden h-[1.2em] relative w-[2ch] text-center vertical-baseline">
        <span
          className={`absolute inset-0 block transform transition-all duration-150 ease-in-out ${
            animate ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          {displayValue.toString().padStart(2, "0")}
        </span>
      </span>
      <span className="text-[10px] text-emerald-300/85 font-semibold ml-0.5 mr-1 uppercase">
        {label}
      </span>
    </span>
  );
}

export default function GiveAway() {
  const endDate = new Date("2027-06-24T23:59:59");

  const [timeUnits, setTimeUnits] = useState({
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const diff = endDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeUnits((prev) => ({ ...prev, isExpired: true }));
        return;
      }

      const months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));
      const days = Math.floor(
        (diff % (1000 * 60 * 60 * 24 * 30)) / (1000 * 60 * 60 * 24)
      );
      const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeUnits({ months, days, hours, minutes, seconds, isExpired: false });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  const renderCountdown = () => {
    if (timeUnits.isExpired)
      return <span className="text-emerald-300 font-semibold">Expired</span>;
    return (
      <span className="inline-flex items-center font-mono font-bold tracking-tight text-emerald-100 bg-none lg:bg-emerald-950/80 border-0 lg:border lg:border-emerald-400/30 px-0 py-0 lg:px-2 lg:py-0.5 rounded-full text-[10px] lg:text-[11px]">
        <AnimatedUnit value={timeUnits.months} label="m" />
        <AnimatedUnit value={timeUnits.days} label="d" />
        <AnimatedUnit value={timeUnits.hours} label="h" />
        <AnimatedUnit value={timeUnits.minutes} label="m" />
        <AnimatedUnit value={timeUnits.seconds} label="s" />
      </span>
    );
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[50] bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-emerald-50 border-b border-emerald-500/30">
      {/* CSS Styles injection for Marquee */}
      <style jsx global>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee-infinite {
          animation: marquee 22s linear infinite;
        }
      `}</style>

      {/* Desktop Layout */}
      <div className="hidden md:flex items-center justify-between px-6 py-2 text-sm font-semibold">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 shrink-0">
            <Gift size={12} />
          </span>
          <span className="text-emerald-50/95">
            NO CAPITAL TO TRADE? Message{" "}
            <a
              href="https://t.me/SecureRiseOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="font-black text-emerald-300 underline decoration-emerald-400/60 hover:text-emerald-200 transition-colors"
            >
              @SecureRiseOfficial
            </a>{" "}
            and send the text:{" "}
            <strong className="text-emerald-200">&quot;Funding Support&quot;</strong>{" "}
            to qualify for our trader support giveaway.
          </span>
        </div>

        <div className="flex items-center gap-2 whitespace-nowrap ml-6">
          <Clock size={15} className="text-emerald-400 shrink-0" />
          <div className="flex text-sm items-center gap-2 text-emerald-100">
            {renderCountdown()}{" "}
            <span className="text-emerald-300/85 text-xs uppercase tracking-wider font-bold">
              Remaining
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Marquee Layout */}
      <div className="md:hidden overflow-hidden py-2 flex items-center">
        <div className="flex whitespace-nowrap animate-marquee-infinite text-[11px] font-medium tracking-wide text-emerald-50">
          <div className="flex items-center gap-2 px-4">
            <span>
              NO CAPITAL TO TRADE? Message{" "}
              <a
                href="https://t.me/SecureRiseOfficial"
                target="_blank"
                rel="noopener noreferrer"
                className="font-black text-emerald-300 underline hover:text-emerald-200"
              >
                @SecureRiseOfficial
              </a>{" "}
              and send &quot;Funding Support&quot;{" "}
              <span className="text-emerald-400">•</span> Giveaway Active{" "}
              <span className="text-emerald-400">•</span>
            </span>
            <span className="flex items-center gap-1 text-emerald-200">
              {renderCountdown()} Remaining
            </span>
            <span className="ml-2 text-emerald-400">•</span>
          </div>
          <div className="flex items-center gap-2 px-4">
            <span>
              NO CAPITAL TO TRADE? Message{" "}
              <a
                href="https://t.me/SecureRiseOfficial"
                target="_blank"
                rel="noopener noreferrer"
                className="font-black text-emerald-300 underline hover:text-emerald-200"
              >
                @SecureRiseOfficial
              </a>{" "}
              and send &quot;Funding Support&quot;{" "}
              <span className="text-emerald-400">•</span> Giveaway Active{" "}
              <span className="text-emerald-400">•</span>
            </span>
            <span className="flex items-center gap-1 text-emerald-200">
              {renderCountdown()} Remaining
            </span>
            <span className="ml-2 text-emerald-400">•</span>
          </div>
        </div>
      </div>
    </div>
  );
}