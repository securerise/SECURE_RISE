"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { CandlestickChart, ArrowRight } from "lucide-react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

// ─── LIVE MARKET CONFIG ──────────────────────────────────────────────────────
const POLL_MS = 5000;
const MAX_STORED = 600;
const MAX_POINTS = 120;
// Fallback Deriv endpoint — ws.derivws.com returns HTTP 520 from some networks.
const DERIV_WS = "wss://api-core.deriv.com/options/v1/ws/public";

type Market = {
  symbol: string;
  name: string;
  badge: string;
  pending: boolean;
};

type MarketSnapshot = {
  price: number;
  change: number;
  windowMin: number;
  points: number[];
};

function fetchJson(url: string) {
  return fetch(url).then((r) => r.json());
}

// ─── LIVE DATA HOOK (polls our delayed market feed) ──────────────────────────
function useDerivMarkets() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [data, setData] = useState<Record<string, MarketSnapshot>>({});
  const [connected, setConnected] = useState(false);
  const store = useRef<Record<string, { t: number[]; p: number[] }>>({});
  const lastEpoch = useRef<Record<string, number>>({});

  // Load the instrument catalogue once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const j = await fetchJson("/api/market/instruments");
        if (cancelled || !j.success || !Array.isArray(j.instruments)) return;
        const list: Market[] = j.instruments.map((i: Record<string, unknown>) => {
          const name = (i.displayName as string) ?? (i.symbol as string);
          const digits = name.match(/\d+/);
          return {
            symbol: i.symbol as string,
            name,
            badge: digits ? digits[0] : "",
            pending: i.pending === true || i.inactive === true,
          };
        });
        setMarkets(list);
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Poll delayed ticks for every market.
  useEffect(() => {
    if (markets.length === 0) return;
    let cancelled = false;
    let failures = 0;

    const poll = async () => {
      const results = await Promise.all(
        markets.map(async (m) => {
          if (m.pending) return null;
          try {
            const since = lastEpoch.current[m.symbol] || 0;
            const url = since > 0
              ? `/api/market/ticks?symbol=${encodeURIComponent(m.symbol)}&since=${since}&limit=200`
              : `/api/market/ticks?symbol=${encodeURIComponent(m.symbol)}&limit=300`;
            const j = await fetchJson(url);
            if (!j.success || !Array.isArray(j.ticks)) return null;
            return { symbol: m.symbol, ticks: j.ticks as Array<Record<string, unknown>> };
          } catch {
            return null;
          }
        })
      );
      if (cancelled) return;

      let gotAny = false;
      for (const res of results) {
        if (!res) continue;
        gotAny = true;
        const entry = store.current[res.symbol] || { t: [], p: [] };
        for (const tick of res.ticks) {
          const epochMs = (tick.sourceEpochMs as number) ?? 0;
          const price = tick.price as number;
          if (!epochMs || typeof price !== "number") continue;
          if (entry.t.length && epochMs <= entry.t[entry.t.length - 1]) continue;
          entry.t.push(epochMs);
          entry.p.push(price);
          lastEpoch.current[res.symbol] = epochMs;
        }
        while (entry.t.length > MAX_STORED) {
          entry.t.shift();
          entry.p.shift();
        }
        store.current[res.symbol] = entry;
      }

      failures = gotAny ? 0 : failures + 1;
      setConnected(failures === 0);
    };

    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [markets]);

  // Pending markets aren't in our collected feed — stream them straight from
  // Deriv's public websocket so their tiles still show live charts.
  useEffect(() => {
    const pending = markets.filter((m) => m.pending);
    if (pending.length === 0) return;

    let ws: WebSocket | null = null;
    let closed = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const pushTick = (symbol: string, epochSec: number, price: number) => {
      const epochMs = Math.round(epochSec * 1000);
      const entry = store.current[symbol] || { t: [], p: [] };
      if (entry.t.length && epochMs <= entry.t[entry.t.length - 1]) return;
      entry.t.push(epochMs);
      entry.p.push(price);
      while (entry.t.length > MAX_STORED) {
        entry.t.shift();
        entry.p.shift();
      }
      store.current[symbol] = entry;
    };

    const connect = () => {
      ws = new WebSocket(DERIV_WS);

      ws.onopen = () => {
        pending.forEach((m) => {
          ws?.send(
            JSON.stringify({
              ticks_history: m.symbol,
              start: 1,
              end: "latest",
              count: 500,
              style: "ticks",
              subscribe: 1,
            })
          );
        });
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.history && msg.echo_req?.ticks_history) {
            const sym = msg.echo_req.ticks_history as string;
            const times = (msg.history.times || []) as number[];
            const prices = (msg.history.prices || []) as number[];
            const entry = store.current[sym] || { t: [], p: [] };
            entry.t = times.map((s) => Math.round(s * 1000));
            entry.p = prices.slice();
            store.current[sym] = entry;
          } else if (msg.tick) {
            const { symbol, epoch, quote } = msg.tick;
            if (typeof epoch === "number" && typeof quote === "number") {
              pushTick(symbol, epoch, quote);
            }
          }
        } catch {}
      };

      ws.onclose = () => {
        if (!closed) retryTimer = setTimeout(connect, 3000);
      };
      ws.onerror = () => ws?.close();
    };

    connect();
    return () => {
      closed = true;
      if (retryTimer) clearTimeout(retryTimer);
      ws?.close();
    };
  }, [markets]);

  // Rebuild snapshots whenever the store changes (API poll or WS ticks).
  useEffect(() => {
    const timer = setInterval(() => {
      const snap: Record<string, MarketSnapshot> = {};
      markets.forEach((m) => {
        const entry = store.current[m.symbol];
        if (!entry || entry.p.length < 2) return;
        const first = entry.p[0];
        const last = entry.p[entry.p.length - 1];
        const step = Math.max(1, Math.floor(entry.p.length / MAX_POINTS));
        const points = entry.p.filter((_, i) => i % step === 0);
        points.push(last);
        const spanMin = Math.max(
          1,
          Math.round((entry.t[entry.t.length - 1] - entry.t[0]) / 60000)
        );
        snap[m.symbol] = {
          price: last,
          change: first ? ((last - first) / first) * 100 : 0,
          windowMin: spanMin,
          points,
        };
      });
      setData(snap);
    }, 1000);
    return () => clearInterval(timer);
  }, [markets]);

  return { markets, data, connected };
}

// ─── SPARKLINE ───────────────────────────────────────────────────────────────
function Sparkline({ points, up }: { points: number[]; up: boolean }) {
  const W = 100;
  const H = 32;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * W;
      const y = H - ((p - min) / range) * (H - 4) - 2;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="h-8 w-full"
    >
      <path
        d={d}
        fill="none"
        stroke={up ? "#6ee7b7" : "#f43f5e"}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// ─── MARKET TILE ─────────────────────────────────────────────────────────────
function MarketTile({
  market,
  snap,
}: {
  market: Market;
  snap?: MarketSnapshot;
}) {
  const up = (snap?.change ?? 0) >= 0;

  return (
    <div className={`${TILE} p-4 transition-colors hover:border-emerald-400/30`}>
      {/* Icon + badges */}
      <div className="relative mb-3 inline-flex">
        <div className={`flex h-9 w-9 items-center justify-center rounded-full ${GREEN_TILE}`}>
          <CandlestickChart className={`h-4 w-4 ${ACCENT}`} />
        </div>
        {market.badge && (
          <span className="absolute -left-1 -top-1 rounded-[4px] border border-border bg-background px-1 text-[8px] font-bold text-foreground dark:border-white/15">
            {market.badge}
          </span>
        )}
      </div>

      <p className="text-xs text-muted-foreground">{market.name}</p>

      {snap ? (
        <>
          <p className="mt-3 text-xl font-extrabold tracking-tight text-foreground tabular-nums">
            {snap.price.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1">
              <Sparkline points={snap.points} up={up} />
            </div>
            <span
              className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                up ? "text-emerald-600 dark:text-emerald-300" : "text-rose-500"
              }`}
            >
              {up ? "+" : ""}
              {snap.change.toFixed(2)}%{" "}
              <span className="text-muted-foreground font-normal">({snap.windowMin}m)</span>
            </span>
          </div>
        </>
      ) : market.pending ? (
        <p className="mt-3 text-xs font-semibold text-muted-foreground">Coming soon</p>
      ) : (
        <div className="animate-pulse">
          <div className="mt-3 h-6 w-24 rounded bg-muted dark:bg-white/[0.06]" />
          <div className="mt-4 h-8 w-full rounded bg-muted dark:bg-white/[0.06]" />
        </div>
      )}
    </div>
  );
}

// ─── SECTION ──────────────────────────────────────────────────────────────────
export default function MostTradedMarkets() {
  const { markets, data, connected } = useDerivMarkets();

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold tracking-tight text-foreground">
          Most traded markets
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              connected ? "bg-emerald-400 animate-pulse" : "bg-amber-500"
            }`}
          />
          {connected ? "Live" : "Reconnecting…"}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {markets.map((m) => (
          <MarketTile key={m.symbol} market={m} snap={data[m.symbol]} />
        ))}

        {/* View all */}
        <Link
          href="/user-dashboard/OPTIONS_TRADING/terminal"
          className={`${TILE} flex flex-col items-center justify-center gap-2 p-4 text-foreground transition-colors hover:border-emerald-400/30`}
        >
          <ArrowRight className={`h-5 w-5 ${ACCENT}`} />
          <span className="text-xs font-semibold">View all</span>
        </Link>
      </div>
    </section>
  );
}
