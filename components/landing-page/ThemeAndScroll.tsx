"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Moon, Sun } from "lucide-react";
import { useTheme } from "../custom-theme-provider";
import { useMounted } from "@/hooks/useMounted";

interface ThemeAndScrollProps {
  children?: React.ReactNode;
}

export default function ThemeAndScroll({ children }: ThemeAndScrollProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const mounted = useMounted();
  const { setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => {
      const scrollTop =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      setShowScrollTop(scrollTop > 200);
      setScrollProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - scrollProgress);

  const isDark = resolvedTheme === "dark";
  const nextTheme = isDark ? "light" : "dark";

  return (
    <>
      {children}

      {/* Floating Scroll to Top Button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll to top"
        title="Back to top"
        className={`
          group fixed bottom-24 left-2 lg:left-5 sm:bottom-20 z-[50]
          h-12 w-12 rounded-full
          bg-white/90 dark:bg-emerald-950/80 backdrop-blur-md
          text-emerald-700 dark:text-emerald-200
          border border-emerald-300/60 dark:border-emerald-500/30
          flex items-center justify-center
          shadow-lg shadow-emerald-600/10 dark:shadow-black/30
          hover:bg-gradient-to-br hover:from-emerald-600 hover:to-green-600 hover:text-white
          hover:border-transparent hover:scale-110 hover:shadow-emerald-600/40
          active:scale-95
          transition-all duration-300 cursor-pointer
          ${
            showScrollTop
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-4 opacity-0 pointer-events-none"
          }
        `}
      >
        {/* Scroll progress ring */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 48 48"
        >
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="rgba(16, 185, 129, 0.18)"
            strokeWidth="2.5"
          />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="#34d399"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>

        <ArrowUp className="relative h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
      </button>

      {/* Floating Theme Toggle Button */}
      {mounted && (
        <button
          type="button"
          onClick={() => setTheme(nextTheme)}
          className="fixed bottom-6 left-2 lg:left-5 z-50 flex items-center justify-center w-12 h-12 rounded-xl
          bg-gradient-to-tr from-emerald-800 via-emerald-600 to-green-500 text-white
          shadow-lg shadow-emerald-600/30 transition-all duration-300
          hover:shadow-xl hover:shadow-emerald-600/50 hover:scale-110 active:scale-95
          cursor-pointer focus:outline-none ring-1 ring-white/20"
          aria-label={`Switch to ${nextTheme} mode`}
          title={`Switch to ${nextTheme} mode`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      )}
    </>
  );
}
