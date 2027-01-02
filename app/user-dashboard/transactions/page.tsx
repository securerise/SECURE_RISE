"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ArrowUpRight,
  Search,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Clock,
  Gift,
  TrendingUp,
  ArrowDownCircle,
  Coins,
  Wallet,
  Receipt,
} from "lucide-react";
import StatChangeBadge from "@/components/user-dashboard/StatChangeBadge";

// ─── DESIGN TOKENS (same family as OPTIONS_TRADING/transactions) ─────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

// Segmented pill (same as Real/Demo switch)
const PILL_WRAP =
  "inline-flex items-center rounded-full border border-border bg-muted/40 p-1 " +
  "dark:border-white/10 dark:bg-white/[0.04]";

const PILL_BTN = (active: boolean) =>
  `cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-all border whitespace-nowrap ${
    active
      ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/30"
      : "text-muted-foreground border-transparent hover:text-foreground"
  }`;

const SK = "bg-muted dark:bg-white/[0.06]";

// ─── Data & Types ─────────────────────────────────────────────────────────────

type TransactionType =
  | "deposit"
  | "withdrawal"
  | "investment"
  | "roi"
  | "gift"
  | "gift_card"
  | "redeem_xp"
  | "other_withdrawal";

type TransactionStatus =
  | "completed"
  | "pending"
  | "failed"
  | "approved"
  | "rejected"
  | "active"
  | "won"
  | "lost";

interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  method: string;
  status: TransactionStatus;
  date: string;
  timestamp: string;
  time: number;
  rawData?: any;
}

type StatusFilter = "all" | "completed" | "pending" | "failed";
type PeriodFilter = "all" | "today" | "yesterday" | "week" | "month";

const ITEMS_PER_PAGE = 50;
const TYPE_FILTERS: (TransactionType | "all")[] = [
  "all",
  "deposit",
  "withdrawal",
  "investment",
  "roi",
  "gift",
  "gift_card",
  "redeem_xp",
  "other_withdrawal",
];
const STATUS_FILTERS: StatusFilter[] = ["all", "completed", "pending", "failed"];
const PERIOD_FILTERS: [PeriodFilter, string][] = [
  ["all", "All time"],
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["week", "This week"],
  // ["month", "This month"],
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n: number, d = 2) =>
  (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function inPeriod(time: number, p: PeriodFilter): boolean {
  if (p === "all" || !time) return true;
  const now = new Date();
  const todayStart = startOfDay(now);
  const dayMs = 86400000;
  if (p === "today") return time >= todayStart;
  if (p === "yesterday") return time >= todayStart - dayMs && time < todayStart;
  if (p === "week") return time >= todayStart - 6 * dayMs;
  if (p === "month") {
    const mStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return time >= mStart;
  }
  return true;
}

const statusGroup = (s: TransactionStatus): StatusFilter =>
  s === "completed" || s === "approved" || s === "active" || s === "won"
    ? "completed"
    : s === "pending"
    ? "pending"
    : "failed";

const TYPE_LABEL: Record<TransactionType, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  investment: "Investment",
  roi: "ROI",
  gift: "Gift",
  gift_card: "Gift Card",
  redeem_xp: "XP Redemption",
  other_withdrawal: "Other Withdrawal",
};

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────
function StatusPill({ status }: { status: TransactionStatus }) {
  const good =
    status === "completed" || status === "approved" || status === "active" || status === "won";
  const pending = status === "pending";
  const styles = good
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20"
    : pending
    ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
    : "bg-red-500/10 text-red-500 border-red-500/20";
  const dot = good ? "bg-emerald-400" : pending ? "bg-amber-500" : "bg-red-500";
  const label = status.replace(/_/g, " ");
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

function TypeBadge({ type }: { type: TransactionType }) {
  const colors: Record<TransactionType, string> = {
    deposit: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    withdrawal: "border-red-500/20 bg-red-500/10 text-red-500",
    investment: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    roi: "border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400",
    gift: "border-pink-500/20 bg-pink-500/10 text-pink-600 dark:text-pink-400",
    gift_card: "border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    redeem_xp: "border-yellow-500/20 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    other_withdrawal: "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${colors[type]}`}
    >
      {TYPE_LABEL[type]}
    </span>
  );
}

function StatCard({
  icon: Icon,
  value,
  label,
  changePercent,
}: {
  icon: React.ElementType;
  value: string;
  label: string;
  changePercent?: number;
}) {
  return (
    <div className={`${CARD} group px-5 py-3 transition-colors hover:border-emerald-400/40`}>
      {/* TOP: Label + Icon */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className={`${GREEN_TILE} w-8 h-8 rounded-full flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${ACCENT}`} />
        </div>
      </div>

      {/* CENTER: Value */}
      <div className="mb-2">
        <p className="text-xl font-extrabold tracking-tight text-foreground">{value}</p>
      </div>

      {/* BOTTOM: Percentage Indicator */}
      <StatChangeBadge changePercent={changePercent} />
    </div>
  );
}

function getTypeIcon(type: TransactionType) {
  const cls = "w-4 h-4";
  switch (type) {
    case "deposit":
      return (
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-500/10 border border-emerald-500/20">
          <ArrowDownCircle className={`${cls} text-emerald-500 dark:text-emerald-300`} />
        </div>
      );
    case "withdrawal":
    case "other_withdrawal":
      return (
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-red-500/10 border border-red-500/20">
          <ArrowUpRight className={`${cls} text-red-500`} />
        </div>
      );
    case "investment":
      return (
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-blue-500/10 border border-blue-500/20">
          <Wallet className={`${cls} text-blue-500`} />
        </div>
      );
    case "roi":
      return (
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-purple-500/10 border border-purple-500/20">
          <TrendingUp className={`${cls} text-purple-500`} />
        </div>
      );
    case "gift_card":
    case "gift":
      return (
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-pink-500/10 border border-pink-500/20">
          <Gift className={`${cls} text-pink-500`} />
        </div>
      );
    case "redeem_xp":
      return (
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-yellow-500/10 border border-yellow-500/20">
          <Coins className={`${cls} text-yellow-500`} />
        </div>
      );
  }
}

// Signed amount: deposits/roi/gift-in are +, withdrawals/investment/gift-out are −
function signedAmount(txn: Transaction): number {
  const { type, rawData } = txn;
  if (type === "gift") return rawData?.isSender ? -txn.amount : txn.amount;
  if (
    type === "deposit" ||
    type === "roi" ||
    type === "gift_card" ||
    type === "redeem_xp"
  )
    return txn.amount;
  return -txn.amount;
}

function amountColor(txn: Transaction): string {
  const v = signedAmount(txn);
  if (v > 0) return ACCENT;
  if (v < 0) return "text-red-500";
  return "text-foreground";
}

const fmtDateTime = (time: number) => {
  if (!time) return "—";
  const d = new Date(time);
  if (isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
};

function TxRow({ txn }: { txn: Transaction }) {
  const signed = signedAmount(txn);
  return (
    <tr className="transition-colors hover:bg-emerald-500/[0.04]">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3 min-w-0">
          {getTypeIcon(txn.type)}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {txn.method}
            </p>
            <p className="text-xs text-muted-foreground">{TYPE_LABEL[txn.type]}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <p className="text-xs font-mono text-muted-foreground">
          {txn.id ? txn.id.slice(0, 12) : "—"}
        </p>
      </td>
      <td className="px-6 py-4">
        <p className="text-xs font-semibold text-foreground">{fmtDateTime(txn.time)}</p>
      </td>
      <td className="px-6 py-4 text-center">
        <StatusPill status={txn.status} />
      </td>
      <td className="px-6 py-4 text-right">
        <span className={`text-sm font-black tabular-nums ${amountColor(txn)}`}>
          {signed >= 0 ? "+" : "−"}${fmt(Math.abs(signed))}
        </span>
      </td>
    </tr>
  );
}

function TxCard({ txn }: { txn: Transaction }) {
  const signed = signedAmount(txn);
  return (
    <div className={`${CARD} p-4`}>
      <div className="flex items-center gap-3">
        {getTypeIcon(txn.type)}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground truncate">{txn.method}</p>
          <p className="text-xs text-muted-foreground truncate">
            {TYPE_LABEL[txn.type]} · {fmtDateTime(txn.time)}
          </p>
        </div>
        <span className={`text-base font-black tabular-nums ${amountColor(txn)}`}>
          {signed >= 0 ? "+" : "−"}${fmt(Math.abs(signed))}
        </span>
      </div>
      <div className="mt-3 pt-3 border-t border-border dark:border-white/[0.07] flex items-center justify-between gap-2">
        <TypeBadge type={txn.type} />
        <StatusPill status={txn.status} />
      </div>
    </div>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function TransactionsPage() {
  const [filterType, setFilterType] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [changes, setChanges] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userResponse = await fetch("/api/user/info");
        const userResult = await userResponse.json();

        const depositsResponse = await fetch(
          `/api/user-dashboard/deposit?userId=${userResult.user.id}`
        );
        const depositsResult = await depositsResponse.json();

        const withdrawalsResponse = await fetch(
          `/api/withdraw?userId=${userResult.user.id}`
        );
        const withdrawalsResult = await withdrawalsResponse.json();

        const investmentsResponse = await fetch("/api/investments");
        const investmentsResult = await investmentsResponse.json();

        const giftsResponse = await fetch("/api/user-dashboard/gift/history");
        const giftsResult = await giftsResponse.json();

        const giftCardsResponse = await fetch(
          `/api/user-dashboard/gift-card?userId=${userResult.user.id}`
        );
        const giftCardsResult = await giftCardsResponse.json();

        const redemptionsResponse = await fetch("/api/user-dashboard/redeem-xp/history");
        const redemptionsResult = await redemptionsResponse.json();

        const otherWithdrawalsResponse = await fetch(
          `/api/user-dashboard/other-withdrawals?userId=${userResult.user.id}`
        );
        const otherWithdrawalsResult = await otherWithdrawalsResponse.json();

        const periodResponse = await fetch("/api/user-dashboard/period-change");
        const periodResult = await periodResponse.json();
        if (periodResult.success) {
          setChanges(periodResult.changes || {});
        }

        const allTransactions: Transaction[] = [];
        const toTime = (raw: any): number => {
          const v =
            raw?.createdAt ||
            raw?.timestamp ||
            raw?.date ||
            raw?.startDate ||
            raw?.profit?.timestamp;
          const t = v ? new Date(v).getTime() : NaN;
          return isNaN(t) ? 0 : t;
        };
        const push = (t: Omit<Transaction, "time" | "rawData"> & { time?: number }, raw: any) => {
          allTransactions.push({ ...t, time: t.time ?? toTime(raw), rawData: raw });
        };

        if (depositsResult.success && depositsResult.deposits) {
          depositsResult.deposits.forEach((deposit: any) => {
            const d = new Date(deposit.createdAt);
            push(
              {
                id: deposit.transactionId || deposit._id,
                type: "deposit",
                amount: deposit.amount,
                method: deposit.paymentMethod,
                status: deposit.status,
                date: d.toLocaleDateString(),
                timestamp: d.toLocaleTimeString(),
              },
              deposit
            );
          });
        }

        if (withdrawalsResult.withdrawals) {
          withdrawalsResult.withdrawals.forEach(
            (withdrawal: any, index: number) => {
              const dateObj = new Date(withdrawal.date || Date.now());
              push(
                {
                  id: withdrawal.id || `withdrawal-${index}`,
                  type: "withdrawal",
                  amount: withdrawal.amount || 0,
                  method: withdrawal.method || "Unknown",
                  status: withdrawal.status || "unknown",
                  date: dateObj.toLocaleDateString(),
                  timestamp: dateObj.toLocaleTimeString(),
                },
                withdrawal
              );
            }
          );
        }

        if (investmentsResult.investments) {
          investmentsResult.investments.forEach((investment: any) => {
            const d = new Date(investment.startDate);
            push(
              {
                id: investment._id,
                type: "investment",
                amount: investment.investmentAmount,
                method: investment.planName,
                status: investment.status,
                date: d.toLocaleDateString(),
                timestamp: d.toLocaleTimeString(),
              },
              investment
            );

            if (
              investment.profitHistory &&
              investment.profitHistory.length > 0
            ) {
              investment.profitHistory.forEach((profit: any) => {
                const pd = new Date(profit.timestamp);
                push(
                  {
                    id: `ROI-${investment._id}-${profit.timestamp}`,
                    type: "roi",
                    amount: profit.amount,
                    method: `${investment.planName} - ${profit.rate}% ROI`,
                    status: "completed",
                    date: pd.toLocaleDateString(),
                    timestamp: pd.toLocaleTimeString(),
                  },
                  { ...profit, createdAt: profit.timestamp }
                );
              });
            }
          });
        }

        if (giftCardsResult.success && giftCardsResult.giftCards) {
          giftCardsResult.giftCards.forEach((giftCard: any) => {
            const d = new Date(giftCard.createdAt);
            push(
              {
                id: giftCard.transactionId || giftCard._id,
                type: "gift_card",
                amount: giftCard.amount,
                method: `${giftCard.cardType} Gift Card (${giftCard.country})`,
                status:
                  giftCard.status === "pending_review"
                    ? "pending"
                    : giftCard.status,
                date: d.toLocaleDateString(),
                timestamp: d.toLocaleTimeString(),
              },
              giftCard
            );
          });
        }

        if (giftsResult.success && giftsResult.gifts) {
          giftsResult.gifts.forEach((gift: any) => {
            const d = new Date(gift.createdAt);
            push(
              {
                id: gift.transactionId || gift._id,
                type: "gift",
                amount: gift.amount,
                method: gift.isSender
                  ? `To: ${gift.receiverName}`
                  : `From: ${gift.senderName}`,
                status: gift.status,
                date: d.toLocaleDateString(),
                timestamp: d.toLocaleTimeString(),
              },
              gift
            );
          });
        }

        if (redemptionsResult.success && redemptionsResult.redemptions) {
          redemptionsResult.redemptions.forEach((redemption: any) => {
            const d = new Date(redemption.createdAt);
            push(
              {
                id: redemption.transactionId,
                type: "redeem_xp",
                amount: redemption.usdtAmount,
                method: `${
                  ({ daily: "Daily Streak", achievement: "Achievement", prediction: "Prediction", referral: "Referral" } as Record<string, string>)[redemption.xpType] ?? redemption.xpType
                } XP Redemption`,
                status: redemption.status,
                date: d.toLocaleDateString(),
                timestamp: d.toLocaleTimeString(),
              },
              redemption
            );
          });
        }

        if (
          otherWithdrawalsResult.success &&
          otherWithdrawalsResult.withdrawals
        ) {
          otherWithdrawalsResult.withdrawals.forEach(
            (otherWithdrawal: any) => {
              const d = new Date(otherWithdrawal.createdAt);
              push(
                {
                  id: otherWithdrawal.withdrawalId || otherWithdrawal._id,
                  type: "other_withdrawal",
                  amount: otherWithdrawal.amount,
                  method: otherWithdrawal.method || "Other",
                  status: otherWithdrawal.status,
                  date: d.toLocaleDateString(),
                  timestamp: d.toLocaleTimeString(),
                },
                otherWithdrawal
              );
            }
          );
        }

        allTransactions.sort((a, b) => b.time - a.time);
        setTransactions(allTransactions);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ─── Filtering ──────────────────────────────────────────────────────────────
  const filteredTransactions = useMemo(
    () =>
      transactions.filter((txn) => {
        const matchType = filterType === "all" || txn.type === filterType;
        const matchStatus =
          statusFilter === "all" || statusGroup(txn.status) === statusFilter;
        const matchPeriod = inPeriod(txn.time, periodFilter);
        const q = searchQuery.toLowerCase();
        const matchSearch =
          !q ||
          txn.id.toLowerCase().includes(q) ||
          txn.method.toLowerCase().includes(q);
        return matchType && matchStatus && matchPeriod && matchSearch;
      }),
    [transactions, filterType, statusFilter, periodFilter, searchQuery]
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterType, statusFilter, periodFilter, searchQuery]);

  // ─── Stats ──────────────────────────────────────────────────────────────────
  const totalIn = transactions
    .filter((t) => signedAmount(t) > 0)
    .reduce((s, t) => s + signedAmount(t), 0);
  const totalOut = transactions
    .filter((t) => signedAmount(t) < 0)
    .reduce((s, t) => s + Math.abs(signedAmount(t)), 0);
  const pendingCount = transactions.filter(
    (t) => t.status === "pending"
  ).length;
  const completedCount = transactions.filter(
    (t) => statusGroup(t.status) === "completed"
  ).length;

  const stats = [
    { label: "Total Transactions", value: String(transactions.length), icon: Receipt, changePercent: changes.transactionsCount ?? 0 },
    { label: "Money In", value: `+${fmt(totalIn)}`, icon: ArrowDownCircle, changePercent: changes.totalDeposit ?? 0 },
    { label: "Money Out", value: `-${fmt(totalOut)}`, icon: ArrowUpRight, changePercent: changes.totalWithdrawal ?? 0 },
    { label: "Pending", value: String(pendingCount), icon: Clock, changePercent: 0 },
    { label: "Completed", value: String(completedCount), icon: CheckCircle2, changePercent: 0 },
  ];

  // ─── Pagination ─────────────────────────────────────────────────────────────
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  );
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // ─── Skeleton rows ───────────────────────────────────────────────────────────
  const SkeletonRow = () => (
    <tr>
      {[...Array(5)].map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className={`h-4 ${SK} rounded-full w-3/4 animate-pulse`}></div>
        </td>
      ))}
    </tr>
  );

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ── Page Title ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Transaction History
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm whitespace-nowrap">
                {loading
                  ? "Loading transactions…"
                  : `${filteredTransactions.length} transaction${filteredTransactions.length !== 1 ? "s" : ""}`}
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {stats.map((s, i) => (
            <StatCard key={i} icon={s.icon} value={s.value} label={s.label} changePercent={s.changePercent} />
          ))}
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-col gap-3">
          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID or method…"
              className="w-full rounded-full border border-border bg-muted/40 text-foreground text-sm outline-none transition-all pl-10 pr-4 py-2.5 dark:border-white/10 dark:bg-white/[0.04] placeholder:text-muted-foreground/60 focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10"
            />
          </div>

          {/* Type pills (scrollable on mobile) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {TYPE_FILTERS.map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={PILL_BTN(filterType === type)}
              >
                {type === "all" ? "All" : TYPE_LABEL[type]}
              </button>
            ))}
          </div>

          {/* Status + period pills */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className={PILL_WRAP}>
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={PILL_BTN(statusFilter === s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className={PILL_WRAP}>
              {PERIOD_FILTERS.map(([p, label]) => (
                <button
                  key={p}
                  onClick={() => setPeriodFilter(p)}
                  className={PILL_BTN(periodFilter === p)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Table (desktop) ── */}
        <div className={`${CARD} hidden md:block overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border dark:border-white/[0.07]">
                  {["Type / Method", "ID", "Date", "Status", "Amount"].map(
                    (h, i) => (
                      <th
                        key={h}
                        className={`px-6 py-3.5 text-xs font-semibold text-muted-foreground ${
                          i === 4 ? "text-right" : i === 3 ? "text-center" : "text-left"
                        }`}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-white/[0.06]">
                {loading ? (
                  [...Array(8)].map((_, i) => <SkeletonRow key={i} />)
                ) : paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center">
                      <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-border dark:border-white/10 bg-muted dark:bg-white/[0.06] flex items-center justify-center">
                        <Receipt className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-foreground font-semibold mb-1">
                        No transactions found
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Try changing your filters
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((txn) => (
                    <TxRow key={txn.id || Math.random()} txn={txn} />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ── */}
          {!loading && filteredTransactions.length > 0 && (
            <div className="border-t border-border dark:border-white/[0.07] px-6 py-4 flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-muted-foreground">
                Page {currentPage} of {totalPages} &nbsp;·&nbsp;{" "}
                {filteredTransactions.length} results
              </p>

              <div className="flex justify-end items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`${PILL_WRAP} w-9 h-9 cursor-pointer disabled:opacity-50`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - currentPage) <= 1
                  )
                  .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - (arr[idx - 1] as number) > 1)
                      acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    p === "…" ? (
                      <span
                        key={`ellipsis-${i}`}
                        className="text-xs text-muted-foreground px-1"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p as number)}
                        className={`w-9 h-9 rounded-full cursor-pointer border text-xs font-bold transition-all ${
                          currentPage === p
                            ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/30"
                            : "border-border bg-muted/40 text-foreground dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08]"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`${PILL_WRAP} w-9 h-9 cursor-pointer disabled:opacity-50`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Cards (mobile) ── */}
        <div className="md:hidden space-y-3">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className={`${CARD} p-4 animate-pulse`}>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-muted dark:bg-white/[0.06]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-32 bg-muted dark:bg-white/[0.06] rounded" />
                    <div className="h-3 w-44 bg-muted dark:bg-white/[0.06] rounded" />
                  </div>
                </div>
              </div>
            ))
          ) : paginatedTransactions.length === 0 ? (
            <div className={`${CARD} p-12 text-center`}>
              <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-border dark:border-white/10 bg-muted dark:bg-white/[0.06] flex items-center justify-center">
                <Receipt className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-foreground font-semibold mb-1">
                No transactions found
              </p>
              <p className="text-sm text-muted-foreground">
                Try changing your filters
              </p>
            </div>
          ) : (
            paginatedTransactions.map((txn) => (
              <TxCard key={txn.id || Math.random()} txn={txn} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
