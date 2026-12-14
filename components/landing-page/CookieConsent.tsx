"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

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
          {/* Dimmed page behind the popup */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm"
          />

          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
            {/* Split card: image left, content right */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cookie-title"
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              transition={{ type: "spring", damping: 24, stiffness: 300 }}
              className="relative grid max-h-[calc(100dvh-2rem)] w-full max-w-[400px] grid-cols-1 overflow-y-auto rounded-3xl border border-border bg-card p-2 shadow-2xl dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[#070908] dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)] md:max-w-[780px] md:grid-cols-[47%_1fr]"
            >
              <button
                onClick={handleClose}
                aria-label="Close"
                className="absolute right-4 top-4 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground backdrop-blur transition-colors hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-300"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Left: image from public/popup.png */}
              <div className="relative h-44 overflow-hidden rounded-xl bg-muted sm:h-56 md:h-auto md:min-h-[460px]">
                <Image
                  src="/popup.png"
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 768px) 370px, 400px"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-card px-3 py-1 text-[11px] font-bold text-foreground">
                  Secure Rise
                </span>
              </div>

              {/* Right: content */}
              <div className="flex flex-col justify-center px-3 py-6 md:px-7 md:py-10">
                <h3
                  id="cookie-title"
                  className="mb-3 text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl"
                >
                  Data and Security Practices
                </h3>
                <p className="mb-6 text-sm font-medium leading-relaxed text-foreground">
                  We use essential cookies to secure your session, protect your
                  wallet connections, and optimize your trading dashboard
                  performance.
                </p>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => handleConsent("accepted")}
                    className="w-full cursor-pointer rounded-full border border-emerald-400/30 bg-[#0d3b2e] py-3.5 text-sm font-bold text-emerald-100 transition-all hover:border-emerald-400/50 hover:bg-[#11503d] active:scale-[0.98]"
                  >
                    Accept and Continue
                  </button>
                  <button
                    onClick={() => handleConsent("declined")}
                    className="w-full cursor-pointer rounded-full border border-border bg-muted/40 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-emerald-400/30 hover:bg-emerald-500/10 active:scale-[0.98]"
                  >
                    No thanks
                  </button>
                </div>

                <p className="mt-5 text-[11px] leading-relaxed text-muted-foreground">
                  By choosing Accept and Continue, you agree to our security
                  protocols. Your choice is saved on this device.
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}