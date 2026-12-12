"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowUpRight,
  RefreshCcw,
  Filter,
  Search,
  ChevronRight,
  ChevronLeft,
  Download,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Gift,
  TrendingUp,
  ArrowDownCircle,
  Coins,
} from "lucide-react";

// ─── Design tokens (same as Profile & Settings page) ─────────────────────────
const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

const PRIMARY_BTN =
  "group flex cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const SK = "bg-muted dark:bg-white/[0.06]";

// Small pill used for status / type badges
const BADGE =
  "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border";

// Round icon tile in the table
const ICON_TILE = "w-9 h-9 rounded-full border flex items-center justify-center";

// ─── Data & Types ─────────────────────────────────────────────────────────────

type TransactionType = "deposit" | "withdrawal" | "investment" | "roi" | "gift" | "gift_card" | "redeem_xp" | "other_withdrawal";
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
  rawData?: any;
}

const ITEMS_PER_PAGE = 50;

export default function TransactionsPage() {

  const [filterType, setFilterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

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

        const allTransactions: Transaction[] = [];

        if (depositsResult.success && depositsResult.deposits) {
          depositsResult.deposits.forEach((deposit: any) => {
            allTransactions.push({
              id: deposit.transactionId || deposit._id,
              type: "deposit",
              amount: deposit.amount,
              method: deposit.paymentMethod,
              status: deposit.status,
              date: new Date(deposit.createdAt).toLocaleDateString(),
              timestamp: new Date(deposit.createdAt).toLocaleTimeString(),
              rawData: deposit,
            });
          });
        }

        if (withdrawalsResult.withdrawals) {
          withdrawalsResult.withdrawals.forEach(
            (withdrawal: any, index: number) => {
              const withdrawalId =
                withdrawal.id || `withdrawal-${index}`;
              const method = withdrawal.method || "Unknown";
              const status = withdrawal.status || "unknown";
              const amount = withdrawal.amount || 0;
              const date =
                withdrawal.date || new Date().toLocaleDateString();
              const dateObj = new Date(date);
              const timestamp = dateObj.toLocaleTimeString();

              allTransactions.push({
                id: withdrawalId,
                type: "withdrawal",
                amount,
                method,
                status,
                date,
                timestamp,
                rawData: withdrawal,
              });
            }
          );
        }

        if (investmentsResult.investments) {
          investmentsResult.investments.forEach((investment: any) => {
            allTransactions.push({
              id: investment._id,
              type: "investment",
              amount: investment.investmentAmount,
              method: investment.planName,
              status: investment.status,
              date: new Date(investment.startDate).toLocaleDateString(),
              timestamp: new Date(
                investment.startDate
              ).toLocaleTimeString(),
              rawData: investment,
            });

            if (
              investment.profitHistory &&
              investment.profitHistory.length > 0
            ) {
              investment.profitHistory.forEach((profit: any) => {
                allTransactions.push({
                  id: `ROI-${investment._id}-${profit.timestamp}`,
                  type: "roi",
                  amount: profit.amount,
                  method: `${investment.planName} - ${profit.rate}% ROI`,
                  status: "completed",
                  date: new Date(profit.timestamp).toLocaleDateString(),
                  timestamp: new Date(
                    profit.timestamp
                  ).toLocaleTimeString(),
                  rawData: { ...profit, investment },
                });
              });
            }
          });
        }

        if (giftCardsResult.success && giftCardsResult.giftCards) {
          giftCardsResult.giftCards.forEach((giftCard: any) => {
            allTransactions.push({
              id: giftCard.transactionId || giftCard._id,
              type: "gift_card",
              amount: giftCard.amount,
              method: `${giftCard.cardType} Gift Card (${giftCard.country})`,
              status: giftCard.status === "pending_review" ? "pending" : giftCard.status,
              date: new Date(giftCard.createdAt).toLocaleDateString(),
              timestamp: new Date(giftCard.createdAt).toLocaleTimeString(),
              rawData: giftCard,
            });
          });
        }

        if (giftsResult.success && giftsResult.gifts) {
          giftsResult.gifts.forEach((gift: any) => {
            allTransactions.push({
              id: gift.transactionId || gift._id,
              type: "gift",
              amount: gift.amount,
              method: gift.isSender ? `To: ${gift.receiverName}` : `From: ${gift.senderName}`,
              status: gift.status,
              date: new Date(gift.createdAt).toLocaleDateString(),
              timestamp: new Date(gift.createdAt).toLocaleTimeString(),
              rawData: gift,
            });
          });
        }

        if (redemptionsResult.success && redemptionsResult.redemptions) {
          redemptionsResult.redemptions.forEach((redemption: any) => {
            allTransactions.push({
              id: redemption.transactionId,
              type: "redeem_xp",
              amount: redemption.usdtAmount,
              method: `${redemption.xpType === 'daily' ? 'Daily Streak' : 'Achievement'} XP Redemption`,
              status: redemption.status,
              date: new Date(redemption.createdAt).toLocaleDateString(),
              timestamp: new Date(redemption.createdAt).toLocaleTimeString(),
              rawData: redemption,
            });
          });
        }

        if (otherWithdrawalsResult.success && otherWithdrawalsResult.withdrawals) {
          otherWithdrawalsResult.withdrawals.forEach((otherWithdrawal: any) => {
            allTransactions.push({
              id: otherWithdrawal.withdrawalId || otherWithdrawal._id,
              type: "other_withdrawal" as TransactionType,
              amount: otherWithdrawal.amount,
              method: otherWithdrawal.method || "Other",
              status: otherWithdrawal.status,
              date: new Date(otherWithdrawal.createdAt).toLocaleDateString(),
              timestamp: new Date(otherWithdrawal.createdAt).toLocaleTimeString(),
              rawData: otherWithdrawal,
            });
          });
        }

        allTransactions.sort((a, b) => {
          const dateA = new Date(
            a.rawData?.createdAt || a.rawData?.timestamp || Date.now()
          );
          const dateB = new Date(
            b.rawData?.createdAt || b.rawData?.timestamp || Date.now()
          );
          return dateB.getTime() - dateA.getTime();
        });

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
  const filteredTransactions = transactions.filter((txn) => {
    const matchType = filterType === "all" || txn.type === filterType;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      txn.id.toLowerCase().includes(q) ||
      txn.method.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filterType, searchQuery]);

  // ─── Pagination ─────────────────────────────────────────────────────────────
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  );
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // ─── Helpers ────────────────────────────────────────────────────────────────
  const truncateId = (id: string) => {
    if (!id) return "Unknown";
    return id.length > 10 ? id.substring(0, 10) + "…………" : id;
  };

  const getTypeIcon = (type: TransactionType) => {
    switch (type) {
      case "deposit":
        return (
          <div className={`${ICON_TILE} bg-emerald-500/10 border-emerald-500/20`}>
            <ArrowDownCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-300" />
          </div>
        );
      case "withdrawal":
        return (
          <div className={`${ICON_TILE} bg-red-500/10 border-red-500/20`}>
            <ArrowUpRight className="w-4 h-4 text-red-500" />
          </div>
        );
      case "investment":
        return (
          <div className={`${ICON_TILE} bg-blue-500/10 border-blue-500/20`}>
            <Gift className="w-4 h-4 text-blue-500" />
          </div>
        );
      case "roi":
        return (
          <div className={`${ICON_TILE} bg-purple-500/10 border-purple-500/20`}>
            <TrendingUp className="w-4 h-4 text-purple-500" />
          </div>
        );
      case "gift_card":
        return (
          <div className={`${ICON_TILE} bg-orange-500/10 border-orange-500/20`}>
            <Gift className="w-4 h-4 text-orange-500" />
          </div>
        );
      case "gift":
        return (
          <div className={`${ICON_TILE} bg-pink-500/10 border-pink-500/20`}>
            <Gift className="w-4 h-4 text-pink-500" />
          </div>
        );
      case "redeem_xp":
        return (
          <div className={`${ICON_TILE} bg-yellow-500/10 border-yellow-500/20`}>
            <Coins className="w-4 h-4 text-yellow-500" />
          </div>
        );
      case "other_withdrawal":
        return (
          <div className={`${ICON_TILE} bg-rose-500/10 border-rose-500/20`}>
            <ArrowUpRight className="w-4 h-4 text-rose-500" />
          </div>
        );
    }
  };

  const getStatusBadge = (status: TransactionStatus) => {
    const good = `text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20`;
    const bad = `text-red-500 dark:text-red-400 bg-red-500/10 border-red-500/20`;

    const map: Record<
      TransactionStatus,
      { icon: React.ReactNode; cls: string; label: string }
    > = {
      completed: {
        icon: <CheckCircle2 className="w-3 h-3" />,
        cls: good,
        label: "Completed",
      },
      approved: {
        icon: <CheckCircle2 className="w-3 h-3" />,
        cls: good,
        label: "Approved",
      },
      pending: {
        icon: <Clock className="w-3 h-3" />,
        cls: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
        label: "Pending",
      },
      failed: {
        icon: <XCircle className="w-3 h-3" />,
        cls: bad,
        label: "Failed",
      },
      rejected: {
        icon: <XCircle className="w-3 h-3" />,
        cls: bad,
        label: "Rejected",
      },
      active: {
        icon: <RefreshCcw className="w-3 h-3" />,
        cls: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
        label: "Active",
      },
      won: {
        icon: <CheckCircle2 className="w-3 h-3" />,
        cls: good,
        label: "Won",
      },
      lost: {
        icon: <XCircle className="w-3 h-3" />,
        cls: bad,
        label: "Lost",
      },
    };

    const s = map[status] ?? {
      icon: <Clock className="w-3 h-3" />,
      cls: "text-muted-foreground bg-muted border-border",
      label: status,
    };

    return (
      <span className={`${BADGE} ${s.cls}`}>
        {s.icon}
        {s.label}
      </span>
    );
  };

  const getActionBadge = (type: TransactionType) => {
    const map: Record<TransactionType, { label: string; cls: string }> = {
      deposit: {
        label: "Deposit",
        cls: "text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
      },
      withdrawal: {
        label: "Withdrawal",
        cls: "text-red-500 dark:text-red-400 bg-red-500/10 border-red-500/20",
      },
      investment: {
        label: "Investment",
        cls: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
      },
      roi: {
        label: "ROI",
        cls: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20",
      },
      gift_card: {
        label: "Gift Card",
        cls: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
      },
      gift: {
        label: "Gift",
        cls: "text-pink-600 dark:text-pink-400 bg-pink-500/10 border-pink-500/20",
      },
      redeem_xp: {
        label: "XP Redemption",
        cls: "text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
      },
      other_withdrawal: {
        label: "Other Withdrawal",
        cls: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
      },
    };

    const a = map[type];
    return <span className={`${BADGE} ${a.cls}`}>{a.label}</span>;
  };

  const getAmountColor = (type: TransactionType, rawData?: any) => {
    if (type === "deposit" || type === "roi" || type === "gift_card" || type === "redeem_xp") return "text-emerald-600 dark:text-emerald-300";
    if (type === "withdrawal" || type === "investment" || type === "other_withdrawal") return "text-red-500 dark:text-red-400";
    if (type === "gift") {
      // For gifts, check if user is sender or receiver
      return rawData?.isSender ? "text-red-500 dark:text-red-400" : "text-emerald-600 dark:text-emerald-300";
    }
    return "text-foreground";
  };

  const getAmountPrefix = (type: TransactionType, rawData?: any) => {
    if (type === "deposit" || type === "roi" || type === "gift_card" || type === "redeem_xp") return "+";
    if (type === "withdrawal" || type === "investment" || type === "other_withdrawal") return "-";
    if (type === "gift") {
      // For gifts, check if user is sender or receiver
      return rawData?.isSender ? "-" : "+";
    }
    return "";
  };

  // ─── Skeleton rows ───────────────────────────────────────────────────────────
  const SkeletonRow = () => (
    <tr className="border-b border-border/40 dark:border-white/[0.05]">
      {[...Array(7)].map((_, i) => (
        <td key={i} className="px-5 py-4">
          <div className={`h-4 ${SK} rounded-full w-3/4 animate-pulse`}></div>
        </td>
      ))}
    </tr>
  );

  const th =
    "px-5 py-4 text-xs font-semibold text-muted-foreground whitespace-nowrap";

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
          <button className={`${PRIMARY_BTN} rounded-xl hidden md:flex px-4 py-3`}>
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>

        {/* ── Filter Bar ── */}
        <div className={`${CARD} p-4 flex flex-wrap items-center gap-3`}>
          {/* Search */}
          <div className="flex-1 min-w-[180px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID or method…"
              className={`${INPUT} pl-10 pr-4 py-2.5`}
            />
          </div>

          {/* Type filters */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-wrap">
            {["all", "deposit", "withdrawal", "investment", "roi", "gift", "gift_card", "redeem_xp", "other_withdrawal"].map(
              (type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-2 rounded-full cursor-pointer text-xs font-semibold capitalize transition-all whitespace-nowrap border ${
                    filterType === type
                      ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/40"
                      : "bg-muted/40 text-muted-foreground border-border dark:border-white/15 dark:bg-white/[0.04] hover:text-foreground hover:bg-muted dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {type.replace(/_/g, " ")}
                </button>
              )
            )}
            <button className={`${SECONDARY_BTN} w-10 h-10 shrink-0`}>
              <Calendar className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Table Card ── */}
        <div className={CARD}>
          {/* Table with horizontal scrolling */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border dark:border-white/[0.07] bg-muted/20 dark:bg-white/[0.02]">
                  <th className={th}>Icon</th>
                  <th className={th}>Symbol / Method</th>
                  <th className={th}>Transaction ID</th>
                  <th className={th}>Date</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Amount</th>
                  <th className={`${th} text-center`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(10)].map((_, i) => <SkeletonRow key={i} />)
                ) : paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="py-20 text-center space-y-3">
                        <div className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center ${TILE}`}>
                          <Filter className={`w-6 h-6 ${ACCENT}`} />
                        </div>
                        <p className="text-sm font-semibold text-muted-foreground">
                          No transactions found
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((txn) => (
                    <tr
                      key={txn.id || Math.random()}
                      className="border-b border-border/40 dark:border-white/[0.05] hover:bg-emerald-500/[0.04] transition-colors group"
                    >
                      {/* Icon */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {getTypeIcon(txn.type)}
                      </td>

                      {/* Symbol / Method */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-sm font-bold text-foreground">
                          {txn.method}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize mt-0.5">
                          {txn.type.replace(/_/g, " ")}
                        </p>
                      </td>

                      {/* ID */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-xs font-mono text-muted-foreground">
                          {truncateId(txn.id)}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-xs font-semibold text-foreground">{txn.date}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {txn.timestamp}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {getStatusBadge(txn.status)}
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <span
                          className={`text-sm font-bold ${getAmountColor(txn.type, txn.rawData)}`}
                        >
                          {getAmountPrefix(txn.type, txn.rawData)}$
                          {(txn.amount || 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        {getActionBadge(txn.type)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ── */}
          {!loading && filteredTransactions.length > 0 && (
            <div className="border-t border-border dark:border-white/[0.07] px-5 py-4 flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-muted-foreground">
                Page {currentPage} of {totalPages} &nbsp;·&nbsp;{" "}
                {filteredTransactions.length} results
              </p>

              <div className="flex justify-end items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.max(1, p - 1))
                  }
                  disabled={currentPage === 1}
                  className={`${SECONDARY_BTN} w-9 h-9`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Page number pills */}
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
                            ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/40"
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
                  className={`${SECONDARY_BTN} w-9 h-9`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}