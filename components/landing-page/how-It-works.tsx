"use client";
// components/landing-page/why-platform-section.tsx
import {
  UserPlus,
  Gift,
  PlusCircle,
  TrendingUp,
  Zap,
  CreditCard,
  ShieldCheck,
  Layers,
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type Step = {
  step: string;
  pill: string;
  figure: string;
  unit?: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
};

const steps: Step[] = [
  {
    step: "01",
    pill: "Step 01 · Onboarding",
    figure: "Fast",
    unit: "Setup",
    title: "Create Account",
    desc: "Join SECURE RISE in seconds. Encrypted registration built to protect your identity from day one.",
    icon: <UserPlus className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "02",
    pill: "Step 02 · Welcome Credit",
    figure: "$20",
    unit: "Instant",
    title: "Claim $20 Bonus",
    desc: "New members receive a $20 welcome credit added to their wallet upon registration.",
    icon: <Gift className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "03",
    pill: "Step 03 · Funding",
    figure: "24/7",
    unit: "Gateways",
    title: "Add Capital or Fund Broker",
    desc: "Deposit funds for an investment plan, or link and fund your own broker account for the SR Bot to trade.",
    icon: <PlusCircle className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "04",
    pill: "Step 04 · Execution",
    figure: "AI + Pro",
    unit: "Desk",
    title: "Bot Trades Your Account",
    desc: "The SR Trading Bot executes trades on your funded broker account — currently on Volatility 100.",
    icon: <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "05",
    pill: "Step 05 · Payout Cycle",
    figure: "24",
    unit: "hours",
    title: "Daily Returns",
    desc: "Plan ROI is credited every 24 hours, and bot trading activity is tracked live in your dashboard.",
    icon: <Zap className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "06",
    pill: "Step 06 · Capital Shield",
    figure: "100%",
    unit: "+20%",
    title: "Capital Protection",
    desc: "Trade losses on initial capital are covered 100% plus a 20% withdrawable compensation credit.",
    icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "07",
    pill: "Step 07 · Multi-Plan",
    figure: "Multi",
    unit: "Active",
    title: "Multiple Plans",
    desc: "Activate more than one investment plan simultaneously and track everything from one dashboard.",
    icon: <Layers className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    step: "08",
    pill: "Step 08 · Full Control",
    figure: "Anytime",
    unit: "Direct",
    title: "Easy Withdrawals",
    desc: "Your money stays in your control. Request withdrawals directly to your preferred method.",
    icon: <CreditCard className="h-3.5 w-3.5 text-emerald-400" />,
  },
];

export default function WhyPlatformSection() {
  return (
    <section
      id="why-this-platform"
      className="mx-auto max-w-[1500px] px-4 lg:px-6 py-16 lg:py-10 w-full"
    >
      {/* Header */}
      <div className="mb-5">

        <h2 className="text-2xl md:text-2xl font-black uppercase tracking-tighter mb-1 text-foreground">
          How It Works
        </h2>

        <p className="text-muted-foreground max-w-xl text-base md:text-lg font-light leading-relaxed">
          An 8-step journey — from sign-up and your $20 bonus to funding your
          broker account, automated bot trading, daily payouts, and withdrawals.
        </p>
      </div>

      {/* Desktop / Tablet Grid: 8 cards, 4 per row on lg+ */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((step) => (
          <StepCard key={step.step} step={step} />
        ))}
      </div>

      {/* Mobile Carousel */}
      <div className="md:hidden">
        <Carousel className="w-full">
          <CarouselContent>
            {steps.map((step) => (
              <CarouselItem key={step.step}>
                <StepCard step={step} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-8 flex items-center justify-center gap-6">
            <CarouselPrevious className="static translate-y-0 w-11 h-11 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl" />
            <CarouselNext className="static translate-y-0 w-11 h-11 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl" />
          </div>
        </Carousel>
      </div>

      {/* Footer rule */}
      <div className="mt-12 flex items-center gap-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        <span className="text-[11px] uppercase tracking-widest text-emerald-600/80 dark:text-emerald-400/80 font-semibold whitespace-nowrap">
          Start your journey today
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
      </div>
    </section>
  );
}

// ─── Step Card Sub-component (Reference Image Style) ──────────────────────────

function StepCard({ step }: { step: Step }) {
  return (
    <div className="group relative cursor-pointer flex flex-col justify-between overflow-hidden rounded-4xl border border-emerald-500/25 bg-gradient-to-b from-emerald-950/95 via-emerald-950/85 to-[#04130f] p-5 text-emerald-50 shadow-lg shadow-emerald-950/20 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/55 hover:shadow-xl hover:shadow-emerald-500/10">
      {/* Subtle top-left emerald glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 h-28 w-28 rounded-full bg-emerald-400/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Top Pill Badge matching reference image */}
      {/* <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-900/45 px-3 py-1.5 text-[11px] font-medium text-emerald-200/90">
        {step.icon}
        <span>{step.pill}</span>
      </div> */}

      {/* Big Metric / Step Headline matching reference image */}
      <div className="relative z-10 mb-2 flex items-baseline gap-1.5">
        <span className="text-3xl sm:text-3xl font-bold tracking-tight text-emerald-50">
          {step.figure}
        </span>
        {step.unit && (
          <span className="text-sm font-medium text-emerald-300/75">
            {step.unit}
          </span>
        )}
      </div>

      {/* Title & Concise Description */}
      <div className="relative z-10">
        <h3 className="text-sm font-semibold text-emerald-100">
          {step.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-emerald-200/65">
          {step.desc}
        </p>
      </div>
    </div>
  );
}