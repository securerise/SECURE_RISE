"use client";

import { Loader2 } from "lucide-react";

interface SR_LoaderProps {
  className?: string;
  label?: string;
}

export default function SR_Loader({
  className = "",
  label = "Loading",
}: SR_LoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-30 w-30 items-center justify-center">
        <Loader2
          className="h-15 w-15 animate-spin text-emerald-500"
          strokeWidth={1}
        />
        <span className="absolute text-sm font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          SR
        </span>
      </div>
      {label && (
        <p className="text-sm font-black uppercase tracking-[0.1em] text-muted-foreground">
          {label}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Please wait while the page loads, Give us a sec.
      </p>
    </div>
  );
}
