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
      className={`flex flex-col items-center justify-center gap-4 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <span className="absolute text-[10px] font-black uppercase tracking-widest text-foreground">
          SR
        </span>
      </div>
      {label && (
        <p className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </p>
      )}
    </div>
  );
}
