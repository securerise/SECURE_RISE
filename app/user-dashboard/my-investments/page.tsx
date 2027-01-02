"use client";
import React, { useState, useEffect } from "react";
import {
  BarChart2,
  EllipsisVertical,
  PlusCircle,
  Briefcase,
  History,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  ChevronRight,
  TextAlignJustify,
  ChevronDown,
  ChevronUp,
  Calendar,
  DollarSign,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { InvestmentSlidePanel } from "@/components/user-dashboard/InvestmentSlidePanel";
import StatChangeBadge from "@/components/user-dashboard/StatChangeBadge";

import Link from "next/link";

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

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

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

const DANGER_BTN =
  "flex items-center justify-center gap-2 rounded-full bg-destructive text-white " +
  "font-bold text-sm cursor-pointer transition-all hover:bg-destructive/90 " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const CARD_TITLE =
  "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

const LABEL = "text-xs font-semibold text-muted-foreground";

// ─── Image Constants ───────────────────────────────────────────────────────
// Local banner images — shuffled deterministically per investment so each
// card gets a stable (but non-sequential) banner.
const BANNERS = Array.from({ length: 8 }, (_, i) => `/BANNER_IMG/banner${i + 1}.jfif`);

function bannerFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return BANNERS[h % BANNERS.length];
}

// ─── Helper Functions ───────────────────────────────────────────────────────
function formatCompactNumber(num: number): string {
  if (num < 1000) return num.toString();
  if (num < 1000000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  if (num < 1000000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
}

// ─── Types ───────────────────────────────────────────────────────────
type InvestmentStatus = "active" | "completed" | "expired";

interface ProfitHistory {
  date: string;
  rate: number;
  amount: number;
}

interface Investment {
  id: string;
  planName: string;
  roiRate: number;
  investmentAmount: number;
  durationDays: number;
  daysPassed: number;
  profitEarned: number;
  completionPercentage: number;
  status: InvestmentStatus;
  profitHistory: ProfitHistory[];
  endDate: string | Date;
  lastProfitDate?: string | Date;
}

// ─── Refined Investment Card ──────────────────────────────────────────
function InvestmentCard({ inv, onDelete, onRefresh }: { inv: Investment; onDelete: (id: string) => void; onRefresh: () => void }) {
  const [showDetails, setShowDetails] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isResuming, setIsResuming] = useState(false);

  // Check if investment is outdated (stopped adding ROI before completion)
  const isOutdated = () => {
    const now = new Date();
    const endDate = new Date(inv.endDate);
    const lastProfitDate = inv.lastProfitDate ? new Date(inv.lastProfitDate) : null;

    // Investment is outdated if:
    // 1. Status is active (not completed)
    // 2. Current date is past the end date OR
    // 3. Days passed is less than duration days AND last profit was more than 2 days ago
    const isPastEndDate = now > endDate;
    const hasMissingDays = inv.daysPassed < inv.durationDays;
    const lastProfitOld = lastProfitDate ? (now.getTime() - lastProfitDate.getTime()) > (2 * 24 * 60 * 60 * 1000) : false;

    return inv.status === 'active' && (isPastEndDate || (hasMissingDays && lastProfitOld));
  };

  const statusColors = {
    active: "bg-emerald-400",
    completed: "bg-blue-500",
    expired: "bg-red-500",
  };

  const backgroundImage = bannerFor(inv.id);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/investments/${inv.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Investment deleted successfully');
        onDelete(inv.id);
        setShowDeleteModal(false);
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to delete investment');
      }
    } catch (error) {
      console.error('Error deleting investment:', error);
      toast.error('An error occurred while deleting the investment');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResume = async () => {
    setIsResuming(true);
    try {
      const response = await fetch(`/api/investments/${inv.id}/resume`, {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.message || 'Investment resumed successfully');
        setShowDeleteModal(false);
        // Refresh the investments to show updated data
        onRefresh();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to resume investment');
      }
    } catch (error) {
      console.error('Error resuming investment:', error);
      toast.error('An error occurred while resuming the investment');
    } finally {
      setIsResuming(false);
    }
  };

  return (
    <div className={`${CARD} flex flex-col hover:border-emerald-400/30 transition-all duration-500 group`}>
      {/* Header */}
      <div
        className="px-4 py-10 lg:px-5 lg:py-5 text-background flex justify-between items-center relative overflow-hidden"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Dark overlay for better text visibility, fading into the card */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/45 to-black/65" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${statusColors[inv.status]}`}
            />
            <p className="text-xs font-semibold text-white/80 capitalize">
              {inv.status}
            </p>
          </div>
          <h3 className="text-lg md:text-xl font-extrabold text-white tracking-tight leading-none">
            {inv.planName}
          </h3>
        </div>
        <div className="text-right relative z-10">
          <p className="text-[11px] font-medium text-white/70 mb-1">
            Yield Rate
          </p>
          <div className="bg-[#0d3b2e] border border-emerald-400/40 text-emerald-100 px-3 py-1 rounded-full text-xs font-bold">
            {inv.roiRate}% ROI
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-5">
        {/* Core Stats Grid */}
        <div className={`grid grid-cols-3 gap-4 ${TILE} p-4`}>
          <div className="space-y-1">
            <span className={`${LABEL} block`}>
              Principal
            </span>
            <p className="text-lg font-bold tracking-tight text-foreground">
              ${inv.investmentAmount.toLocaleString()}
            </p>
          </div>
          <div className="space-y-1 border-x border-border dark:border-white/[0.07] px-4">
            <span className={`${LABEL} block`}>
              Profit
            </span>
            <p className={`text-lg font-bold tracking-tight ${ACCENT}`}>
              ${inv.profitEarned.toLocaleString()}
            </p>
          </div>
          <div className="space-y-1 text-right">
            <span className={`${LABEL} block`}>
              Timeline
            </span>
            <p className="text-lg font-bold tracking-tight text-foreground">
              {inv.daysPassed}/{inv.durationDays}d
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className={LABEL}>
              Maturity Progress
            </span>
            <span className={`text-xs font-bold ${ACCENT}`}>
              {Math.round(inv.completionPercentage)}%
            </span>
          </div>
          <div className="h-2 w-full bg-muted dark:bg-white/[0.06] rounded-full overflow-hidden border border-border dark:border-white/[0.07]">
            <div
              className="h-full bg-gradient-to-r from-emerald-600 to-emerald-300 rounded-full transition-all duration-1000"
              style={{ width: `${inv.completionPercentage}%` }}
            />
          </div>
        </div>


        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowDetailsModal(true)}
            className={`${SECONDARY_BTN} flex-1 py-2.5`}
          >
            View ROI History
          </button>
          <Link
            href="/user-dashboard/invest"
            className={`${PRIMARY_BTN} h-10 w-10 sm:h-auto sm:w-auto sm:px-5 py-2.5`}
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">
              Reinvest
            </span>
          </Link>
          <button
            onClick={() => setShowDeleteModal(true)}
            className={`${SECONDARY_BTN} w-10 h-10 sm:h-auto sm:w-auto sm:px-3 py-2.5 hover:text-destructive`}
            title="Delete investment"
          >
            <EllipsisVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Profit Distribution Log Modal */}
      {showDetailsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-500 p-4">
          <div className={`${CARD} p-6 max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`hidden lg:flex w-10 h-10 rounded-full items-center justify-center ${GREEN_TILE}`}>
                  <History className={`w-4 h-4 ${ACCENT}`} />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  Profit Distribution Log
                </h3>
              </div>
              {/* <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-muted rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button> */}
            </div>

            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{inv.planName}</span> - ${inv.investmentAmount.toLocaleString()}
              </p>
            </div>

            <div className={`${TILE} overflow-hidden`}>
              <table className="w-full text-left border-collapse">
                <thead className="bg-muted/40 dark:bg-white/[0.03] border-b border-border dark:border-white/[0.07]">
                  <tr>
                    <th className="p-3 text-xs font-semibold text-muted-foreground">
                      Date
                    </th>
                    <th className="p-3 text-xs font-semibold text-muted-foreground">
                      Rate
                    </th>
                    <th className="p-3 text-xs font-semibold text-muted-foreground text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 dark:divide-white/[0.05]">
                  {inv.profitHistory.length > 0 ? (
                    inv.profitHistory.map((log, idx) => (
                      <tr
                        key={`${inv.id}-log-${idx}`}
                        className="hover:bg-emerald-500/[0.04] transition-colors"
                      >
                        <td className="p-3 text-xs font-medium text-foreground">
                          {log.date}
                        </td>
                        <td className={`p-3 text-xs font-bold ${ACCENT}`}>
                          +{log.rate}%
                        </td>
                        <td className={`p-3 text-xs font-bold text-right ${ACCENT}`}>
                          +${log.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="p-8 text-center text-sm font-medium text-muted-foreground"
                      >
                        No transactions recorded yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowDetailsModal(false)}
                className={`${PRIMARY_BTN} px-8 py-2`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-500 p-4">
          <div className={`${CARD} p-6 max-w-md w-full shadow-2xl`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <Trash2 className="w-4 h-4 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  Delete Investment
                </h3>
                <p className="text-sm text-muted-foreground">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to delete this investment? This action cannot be undone and will permanently remove all investment data including profit history.
            </p>

            {inv.status === "active" ? (
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className={`${SECONDARY_BTN} flex-1 py-2`}
                >
                  Cancel
                </button>
                {isOutdated() && (
                  <button
                    onClick={handleResume}
                    disabled={isResuming || isDeleting}
                    className={`${PRIMARY_BTN} flex-1 py-2`}
                  >
                    {isResuming ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Resuming...
                      </>
                    ) : (
                      'Resume'
                    )}
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className={`${DANGER_BTN} flex-1 py-2`}
                >
                  {isDeleting ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      Confirm
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className={`${SECONDARY_BTN} flex-1 py-3`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className={`${DANGER_BTN} flex-1 py-3`}
                >
                  {isDeleting ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      {/* <Trash2 className="w-3.5 h-3.5" /> */}
                      Confirm
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MyInvestmentsPage() {

  const [activeTab, setActiveTab] = useState<InvestmentStatus | "all">("all");
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSlidePanel, setShowSlidePanel] = useState(false);
  const [changes, setChanges] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchInvestments();
    fetch("/api/user-dashboard/period-change")
      .then((r) => r.json())
      .then((d) => { if (d.success) setChanges(d.changes || {}); })
      .catch(() => {});
  }, []);

  const fetchInvestments = async () => {
    try {
      const response = await fetch("/api/investments");
      if (response.ok) {
        const data = await response.json();
        setInvestments(data.investments || []);
      } else {
        toast.error("Failed to fetch investments");
      }
    } catch (error) {
      console.error("Error fetching investments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteInvestment = (investmentId: string) => {
    setInvestments((prev) => prev.filter((inv) => inv.id !== investmentId));
  };

  const filteredInvestments =
    activeTab === "all"
      ? [...investments].sort((a, b) => {
        // Active investments first, then completed, then expired
        const statusOrder = { active: 0, completed: 1, expired: 2 };
        return statusOrder[a.status] - statusOrder[b.status];
      })
      : investments.filter((inv) => inv.status === activeTab);

  const stats = [
    {
      label: "Total Invested",
      value: `$${formatCompactNumber(investments.reduce((sum, inv) => sum + inv.investmentAmount, 0))}`,
      icon: Briefcase,
      changePercent: changes.investedTotal ?? 0,
    },
    {
      label: "Cumulative ROI",
      value: `$${formatCompactNumber(investments.reduce((sum, inv) => sum + inv.profitEarned, 0))}`,
      icon: TrendingUp,
      changePercent: changes.totalProfits ?? 0,
    },
    {
      label: "Active Nodes",
      value: investments.filter((i) => i.status === "active").length.toString(),
      icon: ShieldCheck,
      changePercent: 0,
    },
    {
      label: "Completed",
      value: investments
        .filter((i) => i.status === "completed")
        .length.toString(),
      icon: ArrowUpRight,
      changePercent: 0,
    },
  ];

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Live Investments
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm whitespace-nowrap">
                Manage your high-yield assets
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Tab Switcher */}
            <div className="inline-flex flex-1 sm:flex-none rounded-full border border-border bg-muted/40 p-1 dark:border-white/15 dark:bg-white/[0.04]">
              {["all", "active", "completed"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`cursor-pointer flex-1 sm:flex-none px-3 sm:px-5 py-2 rounded-full text-xs font-semibold capitalize transition-all text-center border ${
                    activeTab === tab
                      ? "bg-[#0d3b2e] text-emerald-100 border-emerald-400/40"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Toggle Button */}
            <button
              onClick={() => setShowSlidePanel(true)}
              className={`${SECONDARY_BTN} h-10 w-10 shrink-0`}
            >
              <TextAlignJustify className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`${CARD} px-5 py-3 cursor-pointer hover:border-emerald-400/40 transition-colors group`}
            >
              {/* TOP: Label + Icon */}
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <div className={`${GREEN_TILE} w-8 h-8 rounded-full flex items-center justify-center transition-colors group-hover:border-emerald-400/50`}>
                  <stat.icon className={`w-4 h-4 ${ACCENT}`} />
                </div>
              </div>

              {/* CENTER: Value */}
              <div className="mb-2">
                <p className="text-xl font-extrabold tracking-tight text-foreground">
                  {stat.value}
                </p>
              </div>

              {/* BOTTOM: Percentage Indicator */}
              <StatChangeBadge changePercent={stat.changePercent} />
            </div>
          ))}
        </div>

        {/* <TradingView /> */}


        {/* Main Display */}
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`${CARD} p-6 animate-pulse`}
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-2">
                    <div className="h-6 bg-muted dark:bg-white/[0.06] rounded-full w-32" />
                    <div className="h-4 bg-muted dark:bg-white/[0.06] rounded-full w-24" />
                  </div>
                  <div className="w-2 h-2 bg-muted dark:bg-white/[0.06] rounded-full" />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <div className="h-3 bg-muted dark:bg-white/[0.06] rounded-full w-16" />
                    <div className="h-8 bg-muted dark:bg-white/[0.06] rounded-2xl w-20" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted dark:bg-white/[0.06] rounded-full w-16" />
                    <div className="h-8 bg-muted dark:bg-white/[0.06] rounded-2xl w-20" />
                  </div>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="h-3 bg-muted dark:bg-white/[0.06] rounded-full w-24" />
                  <div className="h-2 bg-muted dark:bg-white/[0.06] rounded-full w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredInvestments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredInvestments.map((inv) => (
              <InvestmentCard key={inv.id} inv={inv} onDelete={handleDeleteInvestment} onRefresh={fetchInvestments} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-border dark:border-white/15 rounded-3xl">
            <div className={`w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center ${TILE}`}>
              <BarChart2 className={`w-6 h-6 ${ACCENT}`} />
            </div>
            <p className="text-sm font-semibold text-muted-foreground">
              Empty Portfolio Segment
            </p>
          </div>
        )}
      </div>


      {/* Investment Slide Panel */}
      <InvestmentSlidePanel
        isOpen={showSlidePanel}
        onClose={() => setShowSlidePanel(false)}
        investments={investments}
      />
    </div>
  );

}