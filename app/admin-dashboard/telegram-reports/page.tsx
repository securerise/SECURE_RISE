"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Send,
  Search,
  RefreshCw,
  Check,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import AdminHeader from "@/components/admin-dashboard/AdminHeader";
import AdminSidebar from "@/components/admin-dashboard/AdminSidebar";
import AdminNav from "@/components/admin-dashboard/AdminNav";

interface ReportDoc {
  _id: string;
  reportKey: string;
  reportType: "launch" | "completion";
  userId: string;
  userEmail?: string;
  accountMode: string;
  botRunId: string;
  status: string;
  approvalStatus: string;
  completionReason?: string | null;
  sessionStartedAt?: string | null;
  sessionCompletedAt?: string | null;
  startingBalance?: number | null;
  endingBalance?: number | null;
  stakeAmount?: number | null;
  takeProfit?: number | null;
  stopLoss?: number | null;
  martingaleEnabled?: boolean;
  strategyVersion?: string | null;
  markets?: string[];
  totalTrades?: number;
  winningTrades?: number;
  losingTrades?: number;
  pendingTrades?: number;
  winRate?: number;
  grossProfit?: number;
  grossLoss?: number;
  netProfitLoss?: number;
  payload?: {
    results?: Record<string, number | null | undefined>;
    config?: Record<string, unknown>;
    approvedBy?: unknown;
    [key: string]: unknown;
  };
  caption?: string | null;
  image?: { mimeType?: string; fileId?: string | null; size?: number | null; status?: string };
  generationError?: string | null;
  imageGenerationStatus?: string;
  telegramChatId?: string | null;
  telegramMessageId?: number | null;
  telegramSentAt?: string | null;
  telegramDeliveryStatus?: string;
  telegramDeliveryError?: string | null;
  telegramAttempts?: number;
  publicationError?: string | null;
  approvalHistory?: { action: string; by: string; at: string; note?: string; reason?: string }[];
  createdAt: string;
  updatedAt: string;
}

interface Stats {
  total: number;
  launch: number;
  completion: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  published: number;
  failed: number;
}

const STATUS_STYLES: Record<string, string> = {
  pending_generation: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  generating: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  waiting_for_settlement: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  ready_for_review: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  publish_pending: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  publishing: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  published: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  rejected: "bg-red-500/15 text-red-400 border-red-500/30",
  failed: "bg-red-500/15 text-red-400 border-red-500/30",
};

const DELIVERY_STYLES: Record<string, string> = {
  not_sent: "text-muted-foreground",
  published: "text-emerald-400",
  failed: "text-red-400",
  uncertain: "text-amber-400",
  disabled: "text-muted-foreground",
  retry_scheduled: "text-amber-400",
};

function Badge({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-widest ${className ?? "bg-secondary text-muted-foreground border-border"}`}>
      {text.replace(/_/g, " ")}
    </span>
  );
}

function fmtMoney(v?: number | null, signed = false) {
  if (v === null || v === undefined) return "—";
  const s = Math.abs(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (signed) return `${v > 0 ? "+" : v < 0 ? "-" : ""}$${s}`;
  return `$${s}`;
}

function fmtDate(v?: string | null) {
  if (!v) return "—";
  try {
    return new Date(v).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return v;
  }
}

export default function TelegramReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [settings, setSettings] = useState<{
    reportsEnabled?: boolean;
    publishEnabled?: boolean;
    workerId?: string;
    updatedAt?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [deliveryFilter, setDeliveryFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [selected, setSelected] = useState<ReportDoc | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const fetchReports = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(p));
      params.set("pageSize", String(pageSize));
      if (q) params.set("q", q);
      if (typeFilter) params.set("type", typeFilter);
      if (modeFilter) params.set("accountMode", modeFilter);
      if (deliveryFilter) params.set("delivery", deliveryFilter);
      if (approvalFilter) params.set("approval", approvalFilter);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      const res = await fetch(`/api/admin/telegram-reports?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to load reports");
        return;
      }
      setReports(data.reports || []);
      setTotal(data.total || 0);
      setStats(data.stats || null);
      setSettings(data.settings || null);
      setPage(p);
    } catch {
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [q, typeFilter, modeFilter, deliveryFilter, approvalFilter, fromDate, toDate, pageSize]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchReports(1);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const openDetail = async (report: ReportDoc) => {
    setSelected(report);
    setDetailLoading(true);
    setShowRejectInput(false);
    setRejectReason("");
    try {
      const res = await fetch(`/api/admin/telegram-reports/${report._id}`);
      const data = await res.json();
      if (data.success && data.report) setSelected(data.report);
    } catch {
      // keep list-level data
    } finally {
      setDetailLoading(false);
    }
  };

  const [demoLoading, setDemoLoading] = useState(false);

  const generateDemo = async () => {
    setDemoLoading(true);
    try {
      const res = await fetch("/api/admin/telegram-reports/demo", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to create demo reports");
        return;
      }
      toast.success("Demo reports queued — images generate within a few seconds");
      // Worker needs a moment to render; refresh a few times.
      setTimeout(() => fetchReports(1), 4000);
      setTimeout(() => fetchReports(1), 10000);
    } catch {
      toast.error("Failed to create demo reports");
    } finally {
      setDemoLoading(false);
    }
  };

  const runAction = async (id: string, action: "approve" | "reject" | "publish" | "retry", body?: object) => {
    setActionLoading(`${id}:${action}`);
    try {
      const res = await fetch(`/api/admin/telegram-reports/${id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || `Failed to ${action} report`);
        return;
      }
      toast.success(`Report ${action === "publish" || action === "retry" ? "queued for publication" : action + "d"}`);
      if (selected?._id === id) {
        const refreshed = await fetch(`/api/admin/telegram-reports/${id}`);
        const d = await refreshed.json();
        if (d.success) setSelected(d.report);
      }
      fetchReports(page);
    } catch {
      toast.error(`Failed to ${action} report`);
    } finally {
      setActionLoading(null);
    }
  };

  const statCards = useMemo(
    () => [
      { label: "Total Reports", value: stats?.total ?? 0, sub: `${stats?.launch ?? 0} launch • ${stats?.completion ?? 0} completion` },
      { label: "Awaiting Review", value: stats?.pendingReview ?? 0, sub: "ready for review" },
      { label: "Published", value: stats?.published ?? 0, sub: "sent to Telegram" },
      { label: "Failed", value: stats?.failed ?? 0, sub: "delivery failures" },
    ],
    [stats]
  );

  const publishEnabled = settings?.publishEnabled === true;

  const selectCls =
    "bg-muted/30 border-2 border-border rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wider focus:outline-none focus:border-foreground/50";

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-25">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none flex items-center gap-4">
                Telegram Reports
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 mt-1">
                <Send className="w-3 h-3 text-primary" />
                Manage, preview and publish automated trading announcements and performance reports
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={generateDemo}
                disabled={demoLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground text-[10px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors disabled:opacity-50"
              >
                {demoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageOff className="w-3.5 h-3.5" />}
                Generate Demo
              </button>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
              <Badge
                text={settings ? (settings.reportsEnabled ? "Worker: reports ON" : "Worker: reports OFF") : "Worker: unknown"}
                className={settings?.reportsEnabled ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-red-500/15 text-red-400 border-red-500/30"}
              />
              <Badge
                text={publishEnabled ? "Telegram publish ON" : "Telegram publish OFF (preview only)"}
                className={publishEnabled ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-amber-500/15 text-amber-400 border-amber-500/30"}
              />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((s) => (
              <div key={s.label} className="bg-card border border-border rounded-2xl p-5 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{s.label}</p>
                <p className="text-3xl font-black mt-2">{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">{s.sub}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-card border border-border rounded-2xl p-4 mb-6 shadow-sm">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && fetchReports(1)}
                  placeholder="Search report key, session or email..."
                  className="w-full bg-muted/30 border border-border rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-foreground/50"
                />
              </div>
              <select className={selectCls} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="">All types</option>
                <option value="launch">Launch</option>
                <option value="completion">Completion</option>
              </select>
              <select className={selectCls} value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}>
                <option value="">All accounts</option>
                <option value="demo">Demo</option>
                <option value="live">Live</option>
              </select>
              <select className={selectCls} value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)}>
                <option value="">All approvals</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <select className={selectCls} value={deliveryFilter} onChange={(e) => setDeliveryFilter(e.target.value)}>
                <option value="">All delivery</option>
                <option value="not_sent">Not sent</option>
                <option value="published">Published</option>
                <option value="failed">Failed</option>
                <option value="uncertain">Uncertain</option>
                <option value="retry_scheduled">Retry scheduled</option>
                <option value="disabled">Disabled</option>
              </select>
              <input type="date" className={selectCls} value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              <input type="date" className={selectCls} value={toDate} onChange={(e) => setToDate(e.target.value)} />
              <button
                onClick={() => fetchReports(1)}
                className="px-4 py-2 rounded-lg bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-foreground/90 transition-colors"
              >
                Apply
              </button>
              <button
                onClick={() => {
                  setQ(""); setTypeFilter(""); setModeFilter(""); setApprovalFilter(""); setDeliveryFilter(""); setFromDate(""); setToDate("");
                  setTimeout(() => fetchReports(1), 0);
                }}
                className="px-4 py-2 rounded-lg bg-secondary text-foreground text-[10px] font-black uppercase tracking-widest"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    <th className="px-4 py-3">Preview</th>
                    <th className="px-4 py-3">Report</th>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3">Net P/L</th>
                    <th className="px-4 py-3">Generated</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Delivery</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                      </td>
                    </tr>
                  ) : reports.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest">
                        No reports found
                      </td>
                    </tr>
                  ) : (
                    reports.map((r) => (
                      <tr key={r._id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3">
                          {r.image?.fileId ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={`/api/admin/telegram-reports/${r._id}/image`}
                              alt="report"
                              className="w-10 h-14 object-cover rounded-md border border-border bg-black/30"
                            />
                          ) : (
                            <div className="w-10 h-14 rounded-md border border-border bg-muted/30 flex items-center justify-center">
                              <ImageOff className="w-4 h-4 text-muted-foreground" />
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs font-black uppercase tracking-tight">{r.reportType}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{String(r.botRunId).slice(0, 10)}…</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge text={r.accountMode === "live" ? "LIVE (sim)" : "DEMO"} className={r.accountMode === "live" ? "bg-amber-500/15 text-amber-400 border-amber-500/30" : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"} />
                        </td>
                        <td className="px-4 py-3 text-xs font-bold">
                          {r.reportType === "completion" ? (
                            <span className={(r.netProfitLoss ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}>
                              {fmtMoney(r.netProfitLoss, true)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">{fmtMoney(r.stakeAmount)} stake</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-muted-foreground whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                        <td className="px-4 py-3">
                          <Badge text={r.status} className={STATUS_STYLES[r.status]} />
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-black uppercase tracking-widest ${DELIVERY_STYLES[r.telegramDeliveryStatus || "not_sent"]}`}>
                            {(r.telegramDeliveryStatus || "not_sent").replace(/_/g, " ")}
                          </span>
                          {r.telegramMessageId ? <p className="text-[9px] text-muted-foreground">msg #{r.telegramMessageId}</p> : null}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => openDetail(r)}
                            className="px-3 py-1.5 rounded-lg bg-secondary text-foreground text-[10px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {total} report{total === 1 ? "" : "s"} • page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => fetchReports(page - 1)}
                  className="p-2 rounded-lg bg-secondary disabled:opacity-40 hover:bg-foreground hover:text-background transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => fetchReports(page + 1)}
                  className="p-2 rounded-lg bg-secondary disabled:opacity-40 hover:bg-foreground hover:text-background transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div
            className="w-full max-w-2xl h-full bg-background border-l border-border overflow-y-auto p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  {selected.reportType === "launch" ? "Launch Announcement" : "Completion Report"}
                </h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">
                  {selected.accountMode === "live" ? "LIVE" : "DEMO"} • session {String(selected.botRunId).slice(0, 12)}…
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchReports(page)}
                  className="p-2 rounded-lg bg-secondary hover:bg-foreground hover:text-background transition-colors"
                  title="Refresh"
                >
                  <RefreshCw className={`w-4 h-4 ${detailLoading ? "animate-spin" : ""}`} />
                </button>
                <button onClick={() => setSelected(null)} className="p-2 rounded-lg bg-secondary hover:bg-foreground hover:text-background transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image */}
            <div className="bg-card border border-border rounded-2xl p-4 mb-6 flex justify-center">
              {selected.image?.fileId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/admin/telegram-reports/${selected._id}/image`}
                  alt="Generated report"
                  className="max-h-[480px] w-auto rounded-xl border border-border"
                />
              ) : (
                <div className="py-16 text-center text-muted-foreground">
                  <ImageOff className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-xs font-bold uppercase tracking-widest">
                    {selected.imageGenerationStatus === "failed" ? "Image generation failed" : "Image not generated yet"}
                  </p>
                  {selected.generationError ? <p className="text-[10px] mt-1 text-red-400">{selected.generationError}</p> : null}
                </div>
              )}
            </div>

            {/* Caption */}
            <div className="bg-card border border-border rounded-2xl p-5 mb-6">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Telegram Caption</p>
              {selected.caption ? (
                <pre className="text-xs whitespace-pre-wrap font-mono text-foreground/90">{selected.caption}</pre>
              ) : (
                <p className="text-xs text-muted-foreground">Caption not generated yet.</p>
              )}
            </div>

            {/* Status grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {[
                ["Status", <Badge key="s" text={selected.status} className={STATUS_STYLES[selected.status]} />],
                ["Approval", <Badge key="a" text={selected.approvalStatus} className={selected.approvalStatus === "approved" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : selected.approvalStatus === "rejected" ? "bg-red-500/15 text-red-400 border-red-500/30" : "bg-amber-500/15 text-amber-400 border-amber-500/30"} />],
                ["Delivery", <span key="d" className={`text-[10px] font-black uppercase tracking-widest ${DELIVERY_STYLES[selected.telegramDeliveryStatus || "not_sent"]}`}>{(selected.telegramDeliveryStatus || "not_sent").replace(/_/g, " ")}</span>],
                ["Telegram msg", selected.telegramMessageId ? `#${selected.telegramMessageId}` : "—"],
                ["Sent at", fmtDate(selected.telegramSentAt)],
                ["Attempts", String(selected.telegramAttempts ?? 0)],
                ["Generated", fmtDate(selected.createdAt)],
                ["Approved by", String(selected.payload?.approvedBy ?? "—")],
                ["Report key", <span key="k" className="font-mono text-[9px] break-all">{selected.reportKey}</span>],
              ].map(([label, value], i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</p>
                  <div className="text-xs font-bold mt-1">{value}</div>
                </div>
              ))}
            </div>

            {/* Results */}
            {selected.reportType === "completion" && selected.payload?.results ? (
              <div className="bg-card border border-border rounded-2xl p-5 mb-6">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Trading Results</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    ["Total trades", selected.payload.results.totalTrades],
                    ["Wins", selected.payload.results.winningTrades],
                    ["Losses", selected.payload.results.losingTrades],
                    ["Pending", selected.payload.results.pendingTrades],
                    ["Win rate", selected.payload.results.winRate != null ? `${Number(selected.payload.results.winRate).toFixed(1)}%` : "—"],
                    ["Gross profit", fmtMoney(selected.payload.results.grossProfit)],
                    ["Gross loss", fmtMoney(selected.payload.results.grossLoss)],
                    ["Net P/L", fmtMoney(selected.payload.results.netProfitLoss, true)],
                  ].map(([l, v]) => (
                    <div key={l as string}>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{l}</p>
                      <p className="text-sm font-black mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Config snapshot */}
            {selected.payload?.config ? (
              <div className="bg-card border border-border rounded-2xl p-5 mb-6">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Configuration Snapshot</p>
                <pre className="text-[11px] whitespace-pre-wrap font-mono text-foreground/80 max-h-64 overflow-y-auto">
                  {JSON.stringify(selected.payload.config, null, 2)}
                </pre>
              </div>
            ) : null}

            {/* Errors / history */}
            {(selected.telegramDeliveryError || selected.publicationError || selected.generationError) && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6 space-y-1">
                {selected.generationError ? <p className="text-[11px] text-red-300">Generation: {selected.generationError}</p> : null}
                {selected.telegramDeliveryError ? <p className="text-[11px] text-red-300">Telegram: {selected.telegramDeliveryError}</p> : null}
                {selected.publicationError ? <p className="text-[11px] text-red-300">Publication: {selected.publicationError}</p> : null}
              </div>
            )}

            {selected.approvalHistory && selected.approvalHistory.length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-5 mb-6">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Approval History</p>
                <div className="space-y-2">
                  {selected.approvalHistory.map((h, i) => (
                    <p key={i} className="text-[11px] text-muted-foreground">
                      <span className="font-black text-foreground uppercase">{h.action}</span> by {h.by} • {fmtDate(h.at)}
                      {h.note ? ` • ${h.note}` : ""}
                      {h.reason ? ` • ${h.reason}` : ""}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pb-8">
              {selected.status === "ready_for_review" && selected.approvalStatus === "pending" ? (
                <>
                  <button
                    disabled={!!actionLoading}
                    onClick={() => runAction(selected._id, "approve")}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-emerald-500 disabled:opacity-50 transition-colors"
                  >
                    {actionLoading === `${selected._id}:approve` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    Approve
                  </button>
                  {!showRejectInput ? (
                    <button
                      disabled={!!actionLoading}
                      onClick={() => setShowRejectInput(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600/80 text-white text-[11px] font-black uppercase tracking-widest hover:bg-red-600 disabled:opacity-50 transition-colors"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  ) : (
                    <div className="flex gap-2 items-center w-full">
                      <input
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Rejection reason (optional)"
                        className="flex-1 bg-muted/30 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-foreground/50"
                      />
                      <button
                        disabled={!!actionLoading}
                        onClick={() => runAction(selected._id, "reject", { reason: rejectReason || null })}
                        className="px-4 py-2 rounded-lg bg-red-600 text-white text-[10px] font-black uppercase tracking-widest disabled:opacity-50"
                      >
                        Confirm
                      </button>
                    </div>
                  )}
                </>
              ) : null}

              {selected.approvalStatus === "approved" && ["approved", "failed"].includes(selected.status) ? (
                <button
                  disabled={!!actionLoading || !publishEnabled || selected.telegramDeliveryStatus === "published"}
                  onClick={() => runAction(selected._id, "publish")}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background text-[11px] font-black uppercase tracking-widest hover:bg-foreground/90 disabled:opacity-50 transition-colors"
                  title={publishEnabled ? "Queue publication to Telegram" : "Publication is disabled by TELEGRAM_REPORTS_PUBLISH_ENABLED"}
                >
                  {actionLoading === `${selected._id}:publish` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Publish to Telegram
                </button>
              ) : null}

              {selected.status === "failed" && selected.telegramDeliveryStatus === "failed" && selected.approvalStatus === "approved" ? (
                <button
                  disabled={!!actionLoading}
                  onClick={() => runAction(selected._id, "retry")}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary text-foreground text-[11px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> Retry Delivery
                </button>
              ) : null}

              {selected.telegramDeliveryStatus === "published" && (
                <a
                  href="https://t.me/secure_rise_broker"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary text-foreground text-[11px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors"
                >
                  <ExternalLink className="w-4 h-4" /> View Channel
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <AdminNav />
    </div>
  );
}
