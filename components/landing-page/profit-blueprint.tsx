"use client";
import Link from "next/link";

import { Shield, TrendingUp, Laptop, Trophy, Users } from "lucide-react";

export default function InvestmentFeatureGrid() {
  return (
    <section className="mx-auto max-w-[1500px] px-4 lg:px-5 py-10 w-full font-sans">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column: Bonus and Passive Income */}
        <div className="md:col-span-4 flex flex-col gap-6">
          
          {/* Card 1: Bonus */}
          <div className="group rounded-3xl border bg-card/50 border-emerald-500/15 hover:border-emerald-500/35 p-4 lg:p-6 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[0px]">
            {/* Subtle corner emerald tint */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl" />

            <div className="relative z-10">
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-3">
                Instant <span className="text-emerald-600 dark:text-emerald-400">$20</span> Bonus
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-[200px]">
                Register today and receive an instant $20 credit. Unlockable with your first investment payout.
              </p>
            </div>
            
            <div className="relative z-10 mt-4">
              <div className="inline-block rounded-xl px-4 py-3 text-[10px] tracking-widest uppercase font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20">
                Bonus unlock: 1st Payout
              </div>
            </div>

            {/* Gray Image Trophy Replacement */}
            <img 
              src="https://cdn-icons-png.flaticon.com/512/10443/10443422.png" 
              alt="Trophy"
              className="absolute -right-4 top-8 w-28 h-28 opacity-10 grayscale brightness-200 -rotate-12 pointer-events-none"
            />
          </div>

          {/* Card 2: Passive Income */}
          <div className="group rounded-3xl border bg-card/50 border-emerald-500/15 hover:border-emerald-500/35 p-4 lg:p-6 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[0px]">
            {/* Subtle corner emerald tint */}
            <div className="pointer-events-none absolute -right-10 -bottom-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl" />

            <div className="relative z-10">
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-3">
                Daily Passive Income
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                You invest, we trade. Simple daily returns topped up to your account automatically.
              </p>
            </div>

            <div className="relative z-10 mt-4 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="text-[10px] tracking-widest uppercase font-mono text-emerald-700/80 dark:text-emerald-300/80">
                Compounding Daily
              </span>
            </div>

            {/* Gray Image User Replacement */}
            <img 
              src="https://cdn-icons-png.flaticon.com/512/3233/3233483.png" 
              alt="Community"
              className="absolute -right-4 -bottom-4 w-32 h-32 opacity-[0.03] grayscale brightness-200 pointer-events-none"
            />
          </div>
        </div>

        {/* Right Column: Platform/Trading Detail */}
        <div className="md:col-span-8 rounded-3xl border bg-card/50 border-emerald-500/15 hover:border-emerald-500/35 overflow-hidden relative transition-all duration-300 hover:-translate-y-1 min-h-[0px] flex flex-col">
          {/* Subtle ambient emerald glow behind mockup */}
          <div className="pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="p-5 md:p-7 relative z-10 md:max-w-[60%]">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-6 leading-none">
              Expert Trading Platforms
            </h2>
            
            <p className="text-muted-foreground text-base md:text-lg mb-8 leading-relaxed">
              We utilize main-label MT4, MT5, and advanced in-house technology 
              to ensure your capital is managed with industry-leading efficiency and security.
            </p>

            {/* Trading Badges */}
            <div className="flex flex-wrap items-center gap-2 lg:gap-4 mt-10">
              {[
                { label: 'MT4 / MT5', logo: '/BROKER_LOGOS/mt5.png' },
                { label: 'Exness', logo: '/BROKER_LOGOS/exness.png' },
                { label: 'Capital.com', logo: '/BROKER_LOGOS/capital.png' },
                { label: 'Deriv', logo: '/BROKER_LOGOS/deriv.png' },
                { label: 'Pocket Option', logo: '/BROKER_LOGOS/pocketoption.png' },
                { label: 'Quotex', logo: '/BROKER_LOGOS/quotex.png' },
                { label: 'TradingView', logo: '/BROKER_LOGOS/tradingview.png' },
                { label: 'IQ Options', logo: '/BROKER_LOGOS/iqoptions.png' },
                { label: 'Trade Locker', logo: '/BROKER_LOGOS/tradelocker.png' },
              ].map(({ label, logo }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-full border border-emerald-500/25 bg-card py-1 pl-1 pr-3 shadow-sm transition-all duration-300 hover:border-emerald-500/45 hover:shadow-md"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                    <img
                      src={logo}
                      alt={label}
                      className="h-10 w-10 object-contain"
                    />
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-200">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Laptop / Dashboard Image Mockup Area */}
          <div className="absolute right-0 bottom-0 w-full md:w-[40%] h-[400px] md:h-full overflow-hidden pointer-events-none">
            <img 
              src="https://i.postimg.cc/Y0Jy39TC/install-pwa.png"
              alt="Trading Interface" 
              className="absolute bottom-0 right-0 w-full h-auto object-contain opacity-40 md:opacity-100 translate-x-10 translate-y-10 rotate-[-5deg]"
            />
          </div>

          {/* Background Grid Decoration */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none" 
            style={{ backgroundImage: 'linear-gradient(#10b981 1px, transparent 1px), linear-gradient(90deg, #10b981 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
          />
        </div>

      </div>
    </section>
  );
}