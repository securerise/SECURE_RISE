"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Lock, Gauge, X } from "lucide-react";

export default function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [consent, setConsent] = useState<"accepted" | "declined" | null>(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("cookieConsent") as
      | "accepted"
      | "declined"
      | null;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const [closed, setClosed] = useState(false);

  const handleClose = () => {
    setClosed(true);
    // Optional: re-show after 5 minutes
    setTimeout(() => setClosed(false), 5 * 60 * 1000);
  };

  const handleConsent = (value: "accepted" | "declined") => {
    localStorage.setItem("cookieConsent", value);
    setConsent(value);
  };

  return (
    <AnimatePresence>
      {mounted && consent === null && !closed && (
        <>
          {/* 1. THE BLUR OVERLAY */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-emerald-950/20 backdrop-blur-md"
          />

          {/* 2. THE CENTERED CARD */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
            {/* Gradient border wrapper */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="relative w-full max-w-[420px] rounded-[1.75rem] bg-gradient-to-br from-emerald-400/70 via-emerald-600/30 to-teal-500/60 p-[1.5px] shadow-2xl shadow-emerald-900/30"
            >
              <div className="relative overflow-hidden rounded-[1.7rem] bg-card p-6 lg:p-7">

                {/* Close Button */}
                <button
                  onClick={handleClose}
                  aria-label="Close"
                  className="absolute right-4 top-4 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-emerald-500/25 text-muted-foreground transition-all hover:border-emerald-400/60 hover:bg-emerald-500/10 hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>

                {/* Shield icon badge (replaces the cookie image) */}
                <div className="relative z-10 mb-5 mt-2 flex justify-center">
                  <div className="relative">
                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20 [animation-duration:3s]" />
                    <span className="absolute -inset-3 rounded-full bg-emerald-500/10 blur-xl" />
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/40 bg-gradient-to-br from-emerald-500 via-emerald-700 to-emerald-900 text-emerald-50 shadow-lg shadow-emerald-700/40">
                      <ShieldCheck className="h-9 w-9" strokeWidth={1.75} />
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="relative z-10 text-center">

                  <h3 className="mb-3 bg-gradient-to-b from-foreground to-foreground/40 bg-clip-text text-xl font-bold text-transparent">
                    Data and Security Practices
                  </h3>
                  <p className="mb-6 leading-relaxed text-muted-foreground">
                    We use essential cookies to secure your session, protect your
                    wallet connections, and optimize your trading dashboard
                    performance. By continuing, you agree to our security
                    protocols.
                  </p>

                  {/* Feature chips */}
                  <div className="mb-7 flex flex-wrap items-center justify-center gap-2">
                    {[
                      { icon: Lock, label: "Secure session" },
                      { icon: ShieldCheck, label: "Wallet protection" },
                      { icon: Gauge, label: "Faster dashboard" },
                    ].map(({ icon: Icon, label }) => (
                      <span
                        key={label}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground"
                      >
                        <Icon className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        {label}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleConsent("accepted")}
                      className="group w-full cursor-pointer rounded-full border border-emerald-400/40 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 py-3 text-sm font-extrabold text-emerald-50 shadow-lg shadow-emerald-950/30 transition-all hover:scale-[1.03] hover:from-emerald-500 hover:via-emerald-600 hover:to-emerald-800 hover:shadow-emerald-500/30 active:scale-[0.97]"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleConsent("declined")}
                      className="w-full cursor-pointer rounded-full border border-emerald-500/30 bg-emerald-950/10 py-3 text-sm font-semibold text-emerald-700 backdrop-blur-md transition-all hover:border-emerald-400/70 hover:bg-emerald-500/15 hover:text-emerald-600 active:scale-[0.97] dark:text-emerald-300 dark:hover:text-emerald-200"
                    >
                      No thanks
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}