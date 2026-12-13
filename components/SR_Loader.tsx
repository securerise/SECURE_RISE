"use client";

import { useEffect, useState } from "react";

interface SR_LoaderProps {
  className?: string;
  label?: string;
}

const MESSAGES = [
  "Please wait while we load the page",
  "Preparing your experience",
  "Getting everything ready",
  "Almost there",
];

export default function SR_Loader({ className = "", label }: SR_LoaderProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (label !== undefined) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % MESSAGES.length), 2200);
    return () => clearInterval(timer);
  }, [label]);

  // A label passed in is shown as-is; otherwise the messages rotate.
  const text = label ?? MESSAGES[step];

  return (
    <div
      className={`flex flex-col items-center justify-center gap-6 p-6 text-center ${className}`}
      role="status"
    >
      <span className="sr-only">{label || "Loading, please wait"}</span>

      <div aria-hidden className="relative flex h-28 w-28 items-center justify-center">
        {/* Soft glow */}
        <div className="absolute inset-2 rounded-full bg-emerald-500/30 blur-2xl motion-safe:animate-pulse" />

        {/* Outer comet ring */}
        <div
          className="absolute inset-0 rounded-full motion-safe:animate-spin [animation-duration:1.4s]"
          style={{
            background: "conic-gradient(from 0deg, transparent 20%, #10b981 75%, #a7f3d0 100%)",
            WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))",
          }}
        />

        {/* Inner ring, spinning the other way */}
        <div className="absolute inset-3 rounded-full border-2 border-dashed border-emerald-500/40 motion-safe:animate-spin [animation-direction:reverse] [animation-duration:6s]" />

        {/* SR badge */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-gradient-to-br from-emerald-600 via-emerald-800 to-emerald-950 shadow-lg shadow-emerald-500/30">
          <span className="text-lg font-black tracking-tighter text-emerald-50">SR</span>
        </div>
      </div>

      {text && (
        <div aria-hidden className="flex flex-col items-center gap-3">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-600 dark:text-emerald-400">
            Secure Rise
          </p>
          <p key={text} className="sr-fade text-sm font-medium text-muted-foreground">
            {text}
          </p>

          {/* Sliding progress bar */}
          <div className="h-1 w-48 overflow-hidden rounded-full bg-emerald-500/15">
            <div className="sr-slide h-full w-1/3 rounded-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-emerald-700" />
          </div>
        </div>
      )}

      <style>{`
        @keyframes sr-slide { from { transform: translateX(-100%); } to { transform: translateX(300%); } }
        @keyframes sr-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: no-preference) {
          .sr-slide { animation: sr-slide 1.4s ease-in-out infinite; }
          .sr-fade { animation: sr-fade .4s ease-out; }
        }
      `}</style>
    </div>
  );
}