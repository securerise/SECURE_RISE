"use client";

import { ArrowRight, Gift } from "lucide-react";
import Link from "next/link";

export default function PromoSection() {
  return (
    <section className="mx-auto max-w-[1500px] px-4 lg:px-8 py-10 w-full">
      <div className="relative overflow-hidden rounded-[1.5rem] bg-primary px-5 py-6 md:px-6 md:py-8">

        {/* Background Image - Positioned at right end corner */}
        <img
          src="https://i.postimg.cc/fL5VfmqY/tg.png"
          alt=""
          className="absolute bottom-0 right-0 w-[200px] md:w-[280px] h-auto object-contain opacity-60 md:opacity-100 pointer-events-none translate-x-10 translate-y-10 lg:translate-x-0 lg:translate-y-5 [filter:grayscale(1)_sepia(1)_hue-rotate(95deg)_saturate(2.5)]"
        />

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