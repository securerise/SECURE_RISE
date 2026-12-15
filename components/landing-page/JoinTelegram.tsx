"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const SOCIAL_GIFS = [
  "/ANIMATED_SOCIALS/tg.gif",
  "/ANIMATED_SOCIALS/facebook.gif",
  "/ANIMATED_SOCIALS/ig.gif",
  "/ANIMATED_SOCIALS/linkedin.gif",
  "/ANIMATED_SOCIALS/tiktok.gif",
  "/ANIMATED_SOCIALS/x.gif",
  "/ANIMATED_SOCIALS/youtube.gif",
];

const ROTATE_MS = 2500;

export default function PromoSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setActive((i) => (i + 1) % SOCIAL_GIFS.length),
      ROTATE_MS
    );
    return () => clearInterval(t);
  }, []);

  return (
    <section className="mx-auto max-w-[1500px] px-4 lg:px-8 py-10 w-full">
      <div className="relative overflow-hidden rounded-[1.5rem] bg-primary px-5 py-6 md:px-6 md:py-8">

        {/* Looping social gifs - positioned at right end corner */}
        <div className="absolute bottom-5 right-0 w-[200px] md:w-[200px] h-auto pointer-events-none translate-x-10 translate-y-10 lg:translate-x-0 lg:translate-y-5">
          {SOCIAL_GIFS.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              className={`h-auto w-full object-contain transition-opacity duration-700 ${
                i === active ? "opacity-100" : "opacity-0"
              } ${i === 0 ? "" : "absolute inset-0"}`}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-2xl">

          <h2 className="text-2xl md:text-2xl font-black uppercase tracking-tighter leading-none mb-4 text-primary-foreground">
            Join Our Community
          </h2>

          <p className="text-primary-foreground/90 text-sm md:text-base max-w-2xl mb-5 leading-relaxed">
            Become part of our thriving Telegram community with over 1,000 active members and growing every day. Get live bot signals, Volatility 100 market updates, platform news and instant notifications about new features and promotions.
          </p>

          <Link
            href="https://t.me/secure_rise_broker"
            target="_blank"
            rel="noopener noreferrer"
          >
            <button className="w-full lg:w-auto justify-center items-center cursor-pointer border border-emerald-400/40 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 px-8 py-4 rounded-full font-black uppercase tracking-widest text-xs text-emerald-50 transition-all flex gap-3 shadow-lg shadow-emerald-950/30 hover:scale-105 hover:from-emerald-500 hover:via-emerald-600 hover:to-emerald-800 active:scale-95">
              Join Telegram Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
