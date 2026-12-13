"use client";

import { useEffect, useRef, useState } from "react";
import { Montserrat } from "next/font/google";
import { Coins, LineChart } from "lucide-react";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const WIDGET_SRC =
  "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

/* Supported brokers shown floating on the chart.
   Logos live in /public/BROKER_LOGOS — add exness.png and mt5.png there
   (until then, a letter badge is shown automatically). */
const BROKERS = [
  { name: "Deriv", logo: "/BROKER_LOGOS/deriv.png" },
  { name: "Capital.com", logo: "/BROKER_LOGOS/capital.png" },
  { name: "Quotex", logo: "/BROKER_LOGOS/quotex.png" },
  { name: "Pocket Option", logo: "/BROKER_LOGOS/pocketoption.png" },
  { name: "Exness", logo: "/BROKER_LOGOS/exness.png" },
  { name: "MT5", logo: "/BROKER_LOGOS/mt5.png" },
  { name: "Trading View", logo: "/BROKER_LOGOS/tradingview.png" },
];

function BrokerChip({ name, logo }: { name: string; logo: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/55 py-1 pl-1 pr-3 shadow-lg shadow-black/30 backdrop-blur-md">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/90">
        {failed ? (
          <span className="text-[10px] font-black text-violet-700">
            {name.charAt(0)}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt={name}
            onError={() => setFailed(true)}
            className="h-10 w-10 object-contain"
          />
        )}
      </span>
      <span className="whitespace-nowrap text-[10px] font-extrabold uppercase tracking-wider text-white sm:text-[11px]">
        {name}
      </span>
    </div>
  );
}

export default function TradingView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: "OANDA:XAUUSD",
      interval: "15",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "3", // area chart
      locale: "en",
      enable_publishing: false,
      allow_symbol_change: false,
      hide_side_toolbar: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    });

    script.onload = () => setStatus("ready");
    script.onerror = () => setStatus("error");

    container.appendChild(script);

    return () => {
      // Remove the widget + script so remounting never stacks duplicate charts
      container.innerHTML = "";
    };
  }, []);

  return (
    <section
      id="live-chart"
      className="relative mx-auto max-w-[1500px] w-full overflow-hidden bg-none px-4 py-10 lg:px-8 lg:pb-24 lg:pt-0"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2
            className={`${montserrat.className} mt-3 text-3xl font-black uppercase leading-tight tracking-tight text-foreground md:text-4xl`}
          >
            Gold /{" "}
            <span className="bg-gradient-to-r from-violet-600 to-purple-500 bg-clip-text text-transparent dark:from-violet-400 dark:to-purple-400">
              XAUUSD
            </span>
          </h2>
          <p className="mt-1 max-w-xl text-base text-muted-foreground md:text-lg">
            Gold vs US Dollar — track the XAU/USD spot market in real time on
            any timeframe.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <LineChart size={12} />
          Area · 15m default
        </span>
      </div>

      {/* Chart card */}
      <div className="relative overflow-hidden rounded-[3rem] border lg:border-4 border-violet-500 bg-card shadow-xl shadow-violet-600/5">
        <div className="flex items-center justify-between border-b border-violet-500/15 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Coins className="h-4 w-4" />
            </span>
            <div>
              <p className={`${montserrat.className} text-sm font-extrabold tracking-tight text-foreground`}>
                XAU/USD <span className="text-muted-foreground">· Gold vs US Dollar</span>
              </p>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                OANDA:XAUUSD · Powered by TradingView
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
              status === "ready"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : status === "error"
                  ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "bg-violet-500/10 text-violet-600 dark:text-violet-400"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                status === "ready"
                  ? "bg-emerald-500"
                  : status === "error"
                    ? "bg-rose-500"
                    : "animate-pulse bg-violet-500"
              }`}
            />
            {status === "ready" ? "Live" : status === "error" ? "Unavailable" : "Loading"}
          </span>
        </div>

        {/* Widget */}
        <div className="relative h-[420px] w-full sm:h-[520px] lg:h-[600px]">
          <div
            ref={containerRef}
            className="tradingview-widget-container h-full w-full"
          >
            <div className="tradingview-widget-container__widget h-full w-full" />
          </div>

          {/* Floating brokers — bottom-left corner, above the chart.
              Offset clears TradingView's left toolbar and bottom time-range bar. */}
          {status !== "error" && (
            <div className="pointer-events-none absolute bottom-12 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-1.5 sm:bottom-14 sm:left-16 sm:max-w-[70%] sm:gap-2">
              {BROKERS.map((b) => (
                <BrokerChip key={b.name} name={b.name} logo={b.logo} />
              ))}
            </div>
          )}

          {/* Loading skeleton */}
          {status === "loading" && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-card">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500/30 border-t-violet-500" />
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Loading chart…
              </p>
            </div>
          )}

          {/* Error fallback */}
          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card px-6 text-center">
              <p className="text-sm font-semibold text-foreground">
                Chart unavailable
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                We couldn&apos;t load the TradingView widget. Check your
                connection and try refreshing the page.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs italic text-muted-foreground">
        Charts are provided by TradingView. Market data availability and
        licensing are subject to TradingView&apos;s terms.
      </p>
    </section>
  );
}