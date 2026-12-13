"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Newspaper,
  ArrowUpRight,
  Bitcoin,
  DollarSign,
  RefreshCw,
} from "lucide-react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";
const GREEN_TILE =
  "rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center";
const ACCENT = "text-emerald-500 dark:text-emerald-400";
const TILE =
  "rounded-xl border border-border bg-muted/40 dark:bg-white/[0.03] dark:border-white/[0.06]";

const MAX_ITEMS = 10; // how many rows each card shows

// Every row (calendar, news, skeleton) shares the same base height and grows
// equally, so both cards always fill their full height with evenly sized rows.
const ROW = "grow shrink-0 basis-[60px]";

// List area: fills whatever height the card has; scrolls once it hits the cap
const LIST =
  "flex flex-1 flex-col gap-2 overflow-y-auto pr-1 max-h-[640px] [scrollbar-width:thin] " +
  "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full " +
  "[&::-webkit-scrollbar-thumb]:bg-border dark:[&::-webkit-scrollbar-thumb]:bg-white/10";

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface CalendarItem {
  id: string;
  name: string;
  scheduledAt: string;
  importance: string;
  periodLabel: string | null;
  previous: string | null;
  actual: string | null;
  unit: string | null;
}

interface NewsItem {
  id: string;
  title: string;
  link: string;
  image: string | null;
  source: string;
  publishedAt: string;
  category: "crypto" | "forex";
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

const formatClock = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
};

const impLevel = (imp: string): "high" | "med" | "low" => {
  const v = (imp || "").toLowerCase();
  if (v === "high") return "high";
  if (v === "med" || v === "medium") return "med";
  return "low";
};

const IMP_STYLE = {
  high: { dot: "bg-red-500", badge: "bg-red-500/10 text-red-500 border-red-500/20", label: "High" },
  med: { dot: "bg-amber-500", badge: "bg-amber-500/10 text-amber-500 border-amber-500/20", label: "Med" },
  low: { dot: "bg-muted-foreground/50", badge: "bg-muted text-muted-foreground border-border", label: "Low" },
} as const;

// ─── SMALL UI ─────────────────────────────────────────────────────────────────
function FilterPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-muted/40 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`cursor-pointer rounded-full border px-3 py-1 text-[10px] font-bold transition-all ${
            value === o.id
              ? "border-emerald-400/30 bg-[#0d3b2e] text-emerald-100"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function CardHead({
  icon: Icon,
  title,
  count,
  filter,
}: {
  icon: React.ElementType;
  title: string;
  count: number;
  filter?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className={`${GREEN_TILE} h-9 w-9`}>
          <Icon className={`h-4 w-4 ${ACCENT}`} />
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-foreground">{title}</h2>
          <p className="text-[10px] font-medium text-muted-foreground">
            {count > 0 ? `Showing ${count}` : "Nothing to show"}
          </p>
        </div>
      </div>
      {filter && <div className="hidden lg:block">{filter}</div>}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  text,
  onRetry,
}: {
  icon: React.ElementType;
  text: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
      <div className={`${GREEN_TILE} h-11 w-11 rounded-2xl`}>
        <Icon className={`h-5 w-5 ${ACCENT}`} />
      </div>
      <p className="text-sm text-muted-foreground">{text}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-[11px] font-bold text-foreground hover:border-emerald-400/40 dark:border-white/10 dark:bg-white/[0.04]"
        >
          <RefreshCw className="h-3 w-3" /> Try again
        </button>
      )}
    </div>
  );
}

// ─── CALENDAR ROW ─────────────────────────────────────────────────────────────
function CalendarRow({ item, isNext }: { item: CalendarItem; isNext: boolean }) {
  const lvl = impLevel(item.importance);
  const s = IMP_STYLE[lvl];
  const released = item.actual != null;
  const unit = item.unit ? ` ${item.unit}` : "";

  return (
    <div
      className={`${TILE} ${ROW} flex items-center gap-3 px-2.5 transition-colors hover:border-emerald-500/30 ${
        isNext ? "!border-emerald-400/40 !bg-emerald-500/[0.06]" : ""
      }`}
    >
      {/* date block */}
      <div className="w-[52px] shrink-0 text-center">
        <p className="text-xs font-extrabold tabular-nums leading-none text-foreground">{formatClock(item.scheduledAt)}</p>
        <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
          {formatDay(item.scheduledAt)}
        </p>
      </div>

      <span className={`h-8 w-0.5 shrink-0 rounded-full ${s.dot}`} />

      {/* name */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold leading-tight text-foreground">{item.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] font-medium text-muted-foreground">
          {isNext && (
            <span className="rounded-full bg-emerald-500/15 px-1.5 py-px text-[9px] font-bold uppercase text-emerald-500">
              Next
            </span>
          )}
          {item.periodLabel ?? (released ? "Released" : "Upcoming")}
        </p>
      </div>

      {/* values */}
      <div className="shrink-0 text-right">
        {released ? (
          <p className="text-xs font-extrabold tabular-nums text-emerald-500">
            {item.actual}
            {unit}
          </p>
        ) : item.previous != null ? (
          <p className="text-[11px] font-semibold tabular-nums text-muted-foreground">
            Prev {item.previous}
            {unit}
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground">—</p>
        )}
        <span
          className={`mt-1 inline-block rounded-full border px-1.5 py-px text-[9px] font-bold uppercase ${s.badge}`}
        >
          {s.label}
        </span>
      </div>
    </div>
  );
}

// ─── NEWS ROW (with image fallback) ──────────────────────────────────────────
// real image → if missing or it fails to load → gradient tile with a category icon
function NewsThumb({ item }: { item: NewsItem }) {
  const [failed, setFailed] = useState(false);
  const crypto = item.category === "crypto";
  const FallbackIcon = crypto ? Bitcoin : DollarSign;

  if (!item.image || failed) {
    return (
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border ${
          crypto
            ? "border-emerald-500/20 bg-gradient-to-br from-emerald-500/20 to-emerald-900/20"
            : "border-sky-500/20 bg-gradient-to-br from-sky-500/20 to-sky-900/20"
        }`}
      >
        <FallbackIcon className={`h-5 w-5 ${crypto ? ACCENT : "text-sky-500"}`} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.image}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-11 w-11 shrink-0 rounded-lg bg-muted object-cover"
    />
  );
}

function NewsRow({ item }: { item: NewsItem }) {
  const crypto = item.category === "crypto";
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`${TILE} ${ROW} group flex items-center gap-3 px-2.5 transition-all hover:border-emerald-500/40`}
    >
      <NewsThumb item={item} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] font-bold leading-snug text-foreground transition-colors group-hover:text-emerald-500">
          {item.title.length > 60
            ? `${item.title.slice(0, 60)}…`
            : item.title}
        </p>
        <div className="mt-1 flex items-center gap-1.5">
          <span
            className={`rounded-full border px-1.5 py-px text-[9px] font-bold uppercase ${
              crypto
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                : "border-sky-500/20 bg-sky-500/10 text-sky-500"
            }`}
          >
            {item.category}
          </span>
          <span className="truncate text-[10px] font-medium text-muted-foreground">
            {item.source} · {timeAgo(item.publishedAt)}
          </span>
        </div>
      </div>
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-emerald-500" />
    </a>
  );
}

// ─── SKELETON ─────────────────────────────────────────────────────────────────
function RowSkeleton() {
  return (
    <div className={`${TILE} ${ROW} flex animate-pulse items-center gap-3 px-2.5 py-2`}>
      <div className="h-11 w-11 shrink-0 rounded-lg bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-3/4 rounded bg-muted" />
        <div className="h-2.5 w-1/3 rounded bg-muted" />
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function MarketIntel() {
  const [calendar, setCalendar] = useState<CalendarItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [calFilter, setCalFilter] = useState<"all" | "high">("all");
  const [newsFilter, setNewsFilter] = useState<"all" | "crypto" | "forex">("all");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [calRes, newsRes] = await Promise.all([
        fetch("/api/user-dashboard/calendar"),
        fetch("/api/user-dashboard/news"),
      ]);
      const [calJson, newsJson] = await Promise.all([calRes.json(), newsRes.json()]);
      if (calJson.success) setCalendar(calJson.items);
      if (newsJson.success) setNews(newsJson.items);
      if (!calJson.success && !newsJson.success) setError(true);
    } catch (err) {
      console.error("Error fetching market intel:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const calItems = useMemo(
    () =>
      calendar
        .filter((c) => calFilter === "all" || impLevel(c.importance) === "high")
        .slice(0, MAX_ITEMS),
    [calendar, calFilter]
  );

  const newsItems = useMemo(
    () => news.filter((n) => newsFilter === "all" || n.category === newsFilter).slice(0, MAX_ITEMS),
    [news, newsFilter]
  );

  // the first event that hasn't happened yet gets a "Next" tag
  const nextId = useMemo(() => {
    const now = Date.now();
    return calItems.find((c) => new Date(c.scheduledAt).getTime() > now && c.actual == null)?.id;
  }, [calItems]);

  return (
    <section className="grid items-stretch gap-6 lg:grid-cols-2">
      {/* ── Trading Calendar ── */}
      <div className={`${CARD} flex flex-col p-4`}>
        <CardHead
          icon={CalendarDays}
          title="Trading Calendar"
          count={calItems.length}
          filter={
            <FilterPills
              value={calFilter}
              onChange={setCalFilter}
              options={[
                { id: "all", label: "All events" },
                { id: "high", label: "High impact" },
              ]}
            />
          }
        />

        <div className={LIST}>
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
          ) : error && !calendar.length ? (
            <EmptyState icon={CalendarDays} text="Couldn't load the calendar." onRetry={fetchData} />
          ) : calItems.length ? (
            calItems.map((item) => <CalendarRow key={item.id} item={item} isNext={item.id === nextId} />)
          ) : (
            <EmptyState
              icon={CalendarDays}
              text={calFilter === "high" ? "No high-impact events right now." : "No upcoming events right now."}
            />
          )}
        </div>
      </div>

      {/* ── News ── */}
      <div className={`${CARD} flex flex-col p-4`}>
        <CardHead
          icon={Newspaper}
          title="Market News"
          count={newsItems.length}
          filter={
            <FilterPills
              value={newsFilter}
              onChange={setNewsFilter}
              options={[
                { id: "all", label: "All" },
                { id: "crypto", label: "Crypto" },
                { id: "forex", label: "Forex" },
              ]}
            />
          }
        />

        <div className={LIST}>
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
          ) : error && !news.length ? (
            <EmptyState icon={Newspaper} text="Couldn't load the news." onRetry={fetchData} />
          ) : newsItems.length ? (
            newsItems.map((item) => <NewsRow key={item.id} item={item} />)
          ) : (
            <EmptyState
              icon={Newspaper}
              text={
                newsFilter === "all"
                  ? "No crypto or forex news is available right now."
                  : `No ${newsFilter} news right now.`
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}