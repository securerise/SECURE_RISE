"use client";

import { Montserrat } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

type Payout = {
  name: string;
  /** ISO 3166-1 alpha-2 code, lowercase: "ng", "gb", "in", "za"... */
  country: string;
};

/**
 * ⚠️ PLACEHOLDER DATA — replace names and countries with the real details
 * from each payout proof. Order matches the images:
 * index 0 -> /PAYOUTS_IMG/pay1.png ... index 19 -> /PAYOUTS_IMG/pay20.png
 * Row 1 uses indexes 0-9 (scrolls left), row 2 uses 10-19 (scrolls right).
 */
const PAYOUTS: Payout[] = [
  { name: "Chinedu Okafor", country: "ng" },
  { name: "James Whitfield", country: "gb" },
  { name: "Marcus Delgado", country: "us" },
  { name: "Arjun Mehta", country: "in" },
  { name: "Sipho Nkosi", country: "za" },
  { name: "Kwame Mensah", country: "gh" },
  { name: "Wanjiru Kamau", country: "ke" },
  { name: "Omar Al-Farsi", country: "ae" },
  { name: "Liam O'Connor", country: "ca" },
  { name: "Adaeze Nwosu", country: "ng" },
  { name: "Jonas Weber", country: "de" },
  { name: "Camille Rousseau", country: "fr" },
  { name: "Darius Cole", country: "us" },
  { name: "Priya Sharma", country: "in" },
  { name: "Oliver Bennett", country: "gb" },
  { name: "Thabo Mokoena", country: "za" },
  { name: "Emeka Obi", country: "ng" },
  { name: "Sofia Laurent", country: "ca" },
  { name: "Khalid Rahman", country: "ae" },
  { name: "Aisha Diallo", country: "ke" },
];

const ROW_ONE = Array.from({ length: 10 }, (_, i) => i); // 0-9
const ROW_TWO = Array.from({ length: 10 }, (_, i) => i + 10); // 10-19

/** Seconds for one full loop. Higher = slower. */
const LOOP_SECONDS = 70;

const imgFor = (i: number) => `/PAYOUTS_IMG/pay${i + 1}.png`;

function Flag({ code }: { code: string }) {
  // Plain <img> so no next.config image domain is needed.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt=""
      width={26}
      height={18}
      loading="lazy"
      className="h-[18px] w-[26px] rounded-[3px] object-cover ring-1 ring-border"
    />
  );
}

function PayoutCard({ idx }: { idx: number }) {
  const item = PAYOUTS[idx];
  return (
    <figure className="group mr-6 w-[132px] shrink-0 sm:w-[168px] lg:w-[208px] xl:w-[228px]">
      {/* Images are 1080x1040 (27:26) — the card matches that ratio exactly
          so the image always fills the frame with no empty space. */}
      <div className="relative aspect-[27/26] overflow-hidden rounded-3xl border border-emerald-500/20 bg-card ring-1 ring-emerald-500/10 shadow-lg shadow-emerald-950/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgFor(idx)}
          alt={`${item.name} payout proof`}
          draggable={false}
          loading="eager"
          className="absolute inset-0 h-full w-full cursor-pointer object-cover"
        />
      </div>

      <figcaption className="mt-3.5 flex items-center gap-2 px-1">
        <span className="h-3 w-3 shrink-0 rounded-[4px] bg-emerald-500/40" aria-hidden="true" />
        <span className={`${montserrat.className} truncate text-base font-bold text-foreground sm:text-lg`}>{item.name}</span>
        <Flag code={item.country} />
      </figcaption>
    </figure>
  );
}

function MarqueeRow({ indexes, direction }: { indexes: number[]; direction: "left" | "right" }) {
  return (
    <div
      className="sr-marquee w-full overflow-hidden py-3"
      style={{
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
        maskImage: "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
      }}
    >
      {/* The set is rendered twice; the track slides exactly half its width, then loops seamlessly. */}
      <div
        className={`flex w-max ${direction === "left" ? "sr-marquee-left" : "sr-marquee-right"}`}
        style={{ animationDuration: `${LOOP_SECONDS}s` }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex" aria-hidden={copy === 1}>
            {indexes.map((idx) => (
              <PayoutCard key={`${copy}-${idx}`} idx={idx} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PayoutsPage() {
  return (
    <main className="relative overflow-hidden bg-background">
      {/* Marquee animation */}
      <style>{`
        @keyframes sr-scroll-left {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes sr-scroll-right {
          from { transform: translate3d(-50%, 0, 0); }
          to   { transform: translate3d(0, 0, 0); }
        }
        .sr-marquee-left,
        .sr-marquee-right {
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        .sr-marquee-left  { animation-name: sr-scroll-left; }
        .sr-marquee-right { animation-name: sr-scroll-right; }
        /* Pause on hover only for devices with a real hover pointer —
           on touch screens :hover sticks after the first tap and would
           freeze the marquee permanently. */
        @media (hover: hover) and (pointer: fine) {
          .sr-marquee:hover .sr-marquee-left,
          .sr-marquee:hover .sr-marquee-right {
            animation-play-state: paused;
          }
        }
        .sr-marquee:focus-within .sr-marquee-left,
        .sr-marquee:focus-within .sr-marquee-right {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .sr-marquee-left,
          .sr-marquee-right { animation: none; }
          .sr-marquee { overflow-x: auto; }
        }
      `}</style>

      <section className="relative z-10 w-full py-10 md:pt-15 md:pb-10">
        {/* Header */}
        <header className="mx-auto mb-5 flex max-w-[1700px] flex-col gap-6 px-4 md:mb-5 md:flex-row md:items-end md:justify-between lg:px-10">
          <div className="max-w-2xl">
            <h1
              className={`${montserrat.className} text-2xl font-black uppercase leading-[1.1] tracking-tight text-foreground md:text-2xl`}
            >
              Real payouts, paid to real Traders.
            </h1>
            <p className="text-base text-muted-foreground md:text-lg">
              Every card is a payout from a completed SECURE RISE trading cycle.
            </p>
          </div>
        </header>

        {/* Full-width rows */}
        <div className="flex flex-col gap-5 md:gap-5">
          <MarqueeRow indexes={ROW_ONE} direction="left" />
          <MarqueeRow indexes={ROW_TWO} direction="right" />
        </div>
      </section>
    </main>
  );
}
