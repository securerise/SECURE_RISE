"use client";

import Image from "next/image";
import { Montserrat } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const LEFT_FEATURES = [
  {
    title: "Comprehensive Portfolio",
    desc: "Access detailed analytics that empower you to make informed decisions — whether you invest or run the bot.",
  },
  {
    title: "Live Volatility Feeds",
    desc: "Monitor Volatility 100 and upcoming instruments in real time, with every bot decision logged transparently.",
  },
  {
    title: "Automated Bot Execution",
    desc: "The SR Trading Bot places and manages trades on your funded broker account — no manual orders needed.",
  },
];

const RIGHT_FEATURES = [
  {
    title: "Speed",
    desc: "Our lightweight architecture makes SECURE RISE one of the fastest platforms for processing trades and payouts.",
  },
  {
    title: "Privacy",
    desc: "SECURE RISE will never share your data without your explicit permission. Your security is our priority.",
  },
  {
    title: "Two Ways to Earn",
    desc: "Trade automatically via the SR Bot on your broker account, or invest in plans for daily ROI every 24 hours.",
  },
];

function FeatureItem({
  title,
  desc,
  align,
  index,
  visible,
}: {
  title: string;
  desc: string;
  align: "left" | "right";
  index: number;
  visible: boolean;
}) {
  const isLeft = align === "left";

  return (
    <div
      className="group flex items-start gap-4"
      style={{
        flexDirection: isLeft ? "row-reverse" : "row",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${index * 0.12}s, transform 0.6s ease ${index * 0.12}s`,
      }}
    >
      {/* Dot */}
      <div className="shrink-0 mt-1 h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center transition-all duration-300 group-hover:border-emerald-400/70 group-hover:bg-emerald-500/20 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.25)]">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 block" />
      </div>

      {/* Text */}
      <div className={isLeft ? "text-right" : "text-left"}>
        <h3
          className={`${montserrat.className} text-foreground font-extrabold text-base xl:text-lg mb-1.5 leading-tight transition-colors duration-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400`}
        >
          {title}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
          {desc}
        </p>
      </div>
    </div>
  );
}

export default function FeaturesSection() {
  const visible = true;

  return (
    <section className="relative w-full overflow-hidden bg-background py-5 md:py-17">
      {/* Subtle grid texture */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Subtle emerald glow behind phone */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px] z-0 lg:hidden" />

      {/* ── SECTION HEADER ── */}
      <div
        className="relative z-10 text-center mb-5 px-4"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.6s ease, transform 0.6s ease",
        }}
      >
        <h2
          className={`${montserrat.className} text-2xl mb-1 md:text-2xl xl:text-2xl font-black uppercase tracking-tight text-foreground`}
        >
          Core Capabilities
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Connect your broker account or pick an investment plan — our automated
          infrastructure handles execution, deep market data, and dedicated 24/7 technical expertise
        </p>
      </div>

      {/* ── MOBILE LAYOUT (< lg) ── */}
      <div className="lg:hidden relative z-10 px-5 flex flex-col items-center gap-10">
        <div
          className="relative flex justify-center"
          style={{
            opacity: visible ? 1 : 0,
            transition: "opacity 0.7s ease 0.2s",
          }}
        >
          {/* <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-100 h-16 bg-emerald-500/20 blur-3xl rounded-full" /> */}
          <Image
            src="/exchange.webp"
            alt="Secure Rise exchange"
            width={512}
            height={384}
            className="relative z-10 object-contain drop-shadow-2xl w-[100vw] max-w-[300px]"
            style={{
              filter:
                "hue-rotate(135deg) saturate(1.15) brightness(1.05) drop-shadow(0 0 18px rgba(16,185,129,0.35))",
            }}
            priority
          />
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-8">
          {[...LEFT_FEATURES, ...RIGHT_FEATURES].map((f, i) => (
            <FeatureItem
              key={i}
              title={f.title}
              desc={f.desc}
              align="right"
              index={i}
              visible={visible}
            />
          ))}
        </div>
      </div>

      {/* ── DESKTOP LAYOUT (lg+) ── */}
      <div
        className="hidden lg:grid relative z-10 mx-auto max-w-[1440px] px-8 xl:px-12"
        style={{
          gridTemplateColumns: "1fr 400px 1fr",
          gap: "0 2rem",
          alignItems: "center",
        }}
      >
        {/* LEFT FEATURES */}
        <div className="flex flex-col gap-5 xl:gap-25">
          {LEFT_FEATURES.map((f, i) => (
            <FeatureItem
              key={i}
              title={f.title}
              desc={f.desc}
              align="left"
              index={i}
              visible={visible}
            />
          ))}
        </div>

        {/* CENTER PHONE (Enlarged) */}
        <div
          className="relative flex justify-center items-center py-4"
          style={{
            opacity: visible ? 1 : 0,
            transition: "opacity 0.8s ease 0.1s",
          }}
        >
          <Image
            src="/exchange.webp"
            alt="Secure Rise exchange"
            width={512}
            height={384}
            className="relative z-10 object-contain w-[360px] xl:w-[400px]"
            style={{
              filter:
                "hue-rotate(135deg) saturate(1.15) brightness(1.05) drop-shadow(0 0 18px rgba(16,185,129,0.35))",
            }}
            priority
          />
        </div>

        {/* RIGHT FEATURES */}
        <div className="flex flex-col gap-5 xl:gap-25">
          {RIGHT_FEATURES.map((f, i) => (
            <FeatureItem
              key={i}
              title={f.title}
              desc={f.desc}
              align="right"
              index={i}
              visible={visible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}