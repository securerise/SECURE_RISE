"use client";

import { ArrowRight, Gift } from "lucide-react";
import Link from "next/link";

export default function PromoSection() {
  return (
    <section className="mx-auto max-w-[1500px] px-4 lg:px-8 py-10 w-full">
      <div className="relative overflow-hidden rounded-[1.5rem] bg-primary px-5 py-5 md:px-6 md:py-5">
        
        {/* Background Image - Positioned at right end corner */}
        <img 
          src="https://i.postimg.cc/Y0Jy39TC/install-pwa.png" 
          alt="" 
          className="absolute bottom-0 right-0 w-[200px] md:w-[280px] h-auto object-contain opacity-60 md:opacity-100 pointer-events-none translate-x-10 translate-y-10 lg:translate-x-0 lg:translate-y-5"
        />

        {/* Decorative Blur */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          
          <h2 className="text-3xl md:text-3xl font-black uppercase tracking-tighter leading-none mb-4 text-primary-foreground">
            Claim $20 Bonus
          </h2>
          
          <p className="text-primary-foreground/90 text-sm md:text-base max-w-md mb-8 leading-relaxed">
            Register today and receive an instant $20 credit. 
            Bonus becomes withdrawable alongside your first investment payout.
          </p>

          <Link href="/auth-page/register">
            <button className="w-full lg:w-auto justify-center items-center bg-white text-primary cursor-pointer dark:bg-black dark:text-white px-8 py-4 rounded-full font-black uppercase tracking-widest text-xs transition-all flex gap-3 shadow-lg hover:scale-105 active:scale-95">
              Get Started Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}