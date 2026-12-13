"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  CheckCircle2,
  ArrowUpRight,
  Megaphone,
  Clock,
  Trash2,
  Circle,
  Gift,
  TrendingUp,
  ArrowDownCircle,
  Coins,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "bg-muted/50 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-2xl";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PILL_WRAP =
  "inline-flex items-center gap-1 rounded-full bg-muted/40 p-1 border border-border/60 dark:border-white/[0.07]";

const PILL_BTN =
  "px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer";


// ─── Types ─────────────────────────────────────────────────────────────────────

type NotificationType =
  | "deposit"
  | "withdrawal"
  | "roi"
  | "investment"
  | "system"
  | "gift"
  | "gift_card"
  | "redeem_xp"
  | "other_withdrawal";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  rawData?: any;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const MESSAGE_PREVIEW_LENGTH = 70;

// ─── Sub-components ────────────────────────────────────────────────────────────

const NotificationIcon = ({ type }: { type: NotificationType }) => {
  const map: Record<NotificationType, { icon: React.ReactNode; bg: string; border: string }> = {
    deposit:     { icon: <ArrowDownCircle className="w-4 h-4" />, bg: "bg-green-500/10",  border: "border-green-500/30"  },
    withdrawal:  { icon: <ArrowUpRight    className="w-4 h-4" />, bg: "bg-red-500/10",    border: "border-red-500/30"    },
    roi:         { icon: <TrendingUp      className="w-4 h-4" />, bg: "bg-purple-500/10", border: "border-purple-500/30" },
    investment:  { icon: <Gift            className="w-4 h-4" />, bg: "bg-blue-500/10",   border: "border-blue-500/30"   },
    gift_card:   { icon: <Gift            className="w-4 h-4" />, bg: "bg-orange-500/10", border: "border-orange-500/30" },
    gift:        { icon: <Gift            className="w-4 h-4" />, bg: "bg-pink-500/10",   border: "border-pink-500/30"   },
    redeem_xp:   { icon: <Coins           className="w-4 h-4" />, bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
    other_withdrawal: { icon: <ArrowUpRight    className="w-4 h-4" />, bg: "bg-rose-500/10",   border: "border-rose-500/30"    },
    system:      { icon: <Megaphone       className="w-4 h-4" />, bg: "bg-muted",         border: "border-border"        },
  };

  const colorMap: Record<NotificationType, string> = {
    deposit: "text-green-500", withdrawal: "text-red-500", roi: "text-purple-500",
    investment: "text-blue-500", gift_card: "text-orange-500", gift: "text-pink-500",
    redeem_xp: "text-yellow-500", other_withdrawal: "text-rose-500", system: "text-muted-foreground",
  };

  const { icon, bg, border } = map[type];
  return (
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${bg} ${border} ${colorMap[type]} flex-shrink-0`}>
      {icon}
    </div>
  );
};

const NotificationCard = ({
  notification,
  onMarkRead,
  onDelete,
}: {
  notification: Notification;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = notification.message.length > MESSAGE_PREVIEW_LENGTH;
  const preview = isLong ? notification.message.slice(0, MESSAGE_PREVIEW_LENGTH).trimEnd() + "..." : notification.message;

  const typeBadgeColors: Record<NotificationType, string> = {
    deposit: "bg-green-500/10 text-green-500",
    withdrawal: "bg-red-500/10 text-red-500",
    roi: "bg-purple-500/10 text-purple-500",
    investment: "bg-blue-500/10 text-blue-500",
    gift_card: "bg-orange-500/10 text-orange-500",
    gift: "bg-pink-500/10 text-pink-500",
    redeem_xp: "bg-yellow-500/10 text-yellow-500",
    other_withdrawal: "bg-rose-500/10 text-rose-500",
    system: "bg-muted text-muted-foreground",
  };

  return (
    <div
      className={`group relative flex flex-col gap-3 rounded-2xl border p-4 transition-all duration-200 hover:border-emerald-400/40 ${
        !notification.isRead
          ? `${TILE} border-emerald-500/20 dark:border-emerald-400/20`
          : "bg-muted/20 border-border/40"
      }`}
    >
      {/* Unread dot */}
      {!notification.isRead && (
        <span className="absolute top-4 right-4 w-2 h-2 rounded-full bg-emerald-500" />
      )}

      {/* Top row: icon + title */}
      <div className="flex items-start gap-3 pr-4">
        <NotificationIcon type={notification.type} />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${typeBadgeColors[notification.type]}`}>
              {notification.type.replace("_", " ")}
            </span>
          </div>
          <h4 className="text-sm font-bold leading-tight text-foreground truncate">
            {notification.title}
          </h4>
        </div>
      </div>

      {/* Message */}
      <div className="pl-0">
        <p className="text-xs text-muted-foreground leading-relaxed">
          {expanded ? notification.message : preview}
        </p>
        {isLong && (
          <button
            onClick={() => {
              setExpanded(!expanded);
              if (!expanded && !notification.isRead) {
                onMarkRead(notification.id);
              }
            }}
            className="mt-1.5 flex items-center cursor-pointer gap-1 text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 hover:opacity-70 transition-opacity"
          >
            {expanded ? (
              <><ChevronUp className="w-3 h-3" /> Show less</>
            ) : (
              <><ChevronDown className="w-3 h-3" /> Read more</>
            )}
          </button>
        )}
      </div>

      {/* Bottom row: time + actions */}
      <div className="flex items-center justify-between pt-1 border-t border-border/40">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span className="text-[9px] font-bold uppercase tracking-widest">{notification.time}</span>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {!notification.isRead && (
            <button
              onClick={() => onMarkRead(notification.id)}
              className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" /> Mark read
            </button>
          )}
          <button
            onClick={() => onDelete(notification.id)}
            className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:text-red-500 transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

const SkeletonCard = () => (
  <div className={`${TILE} p-4 animate-pulse space-y-3`}>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-muted flex-shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-3 bg-muted rounded w-1/4" />
        <div className="h-4 bg-muted rounded w-1/2" />
      </div>
    </div>
    <div className="h-3 bg-muted rounded w-full" />
    <div className="h-3 bg-muted rounded w-3/4" />
  </div>
);

// ─── Main Page ─────────────────────────────────────────────────────────────────

const NotificationsPage = () => {

  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const formatTimeAgo = (date: any): string => {
    try {
      let dateObj: Date;
      if (typeof date === "string") dateObj = new Date(date);
      else if (date && typeof date === "object") {
        if (date.$date) dateObj = new Date(date.$date);
        else if (date instanceof Date) dateObj = date;
        else dateObj = new Date(date);
      } else dateObj = new Date(date);

      if (isNaN(dateObj.getTime())) return "Just now";

      const diffInMs = Date.now() - dateObj.getTime();
      if (diffInMs < 0) return "Just now";

      const mins = Math.floor(diffInMs / 60000);
      const hrs = Math.floor(mins / 60);
      const days = Math.floor(hrs / 24);

      if (days > 0) return `${days}d ago`;
      if (hrs > 0) return `${hrs}h ago`;
      if (mins > 0) return `${mins}m ago`;
      return "Just now";
    } catch {
      return "Just now";
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/user-dashboard/notifications");
        const result = await res.json();

        if (result.success && result.notifications) {
          const all: Notification[] = result.notifications.map((n: any) => ({
            id: n._id,
            type: n.type as NotificationType,
            title: n.title,
            message: n.message,
            time: formatTimeAgo(new Date(n.createdAt)),
            isRead: n.isRead,
            rawData: n.data,
          }));
          setNotifications(all);
        }
      } catch (err) {
        console.error("Error fetching notifications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const markRead = async (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, isRead: true } : n)));
    try {
      await fetch("/api/user-dashboard/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error("Error marking notification read:", err);
    }
  };

  const deleteNotification = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await fetch(`/api/user-dashboard/notifications?id=${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const markAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await fetch("/api/user-dashboard/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
    } catch (err) {
      console.error("Error marking all notifications read:", err);
    }
  };

  const deleteAll = async () => {
    setNotifications([]);
    try {
      await fetch("/api/user-dashboard/notifications?all=true", { method: "DELETE" });
    } catch (err) {
      console.error("Error deleting all notifications:", err);
    }
  };

  const filtered = activeTab === "all" ? notifications : notifications.filter(n => !n.isRead);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Split into two columns for grid layout
  const leftCol = filtered.filter((_, i) => i % 2 === 0);
  const rightCol = filtered.filter((_, i) => i % 2 !== 0);

  const TYPE_LABELS: Record<NotificationType, string> = {
    deposit: "Deposit", withdrawal: "Withdrawal", roi: "ROI", investment: "Investment",
    system: "System", gift: "Gift", gift_card: "Gift Card", redeem_xp: "XP", other_withdrawal: "Other Withdrawal",
  };

  // Summary counts by type
  const typeCounts = notifications.reduce((acc, n) => {
    acc[n.type] = (acc[n.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="w-full pt-4 md:pt-6 lg:pt-8">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* ── Page Header ── */}
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-none">
                Notifications
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                Live updates from your financial network
              </p>
              <div className="h-[1px] bg-border dark:bg-white/[0.07] mt-4" />
            </div>

            <div className="flex items-center justify-end gap-2">
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-2 border border-border bg-card hover:border-emerald-400/40 text-foreground px-4 py-2 rounded-full text-[11px] font-bold transition-all"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Read
                </button>
                <button
                  onClick={deleteAll}
                  className="bg-muted/60 hover:bg-red-500/10 hover:text-red-500 text-muted-foreground p-2.5 rounded-full transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
            </div>

            {/* ── Summary Strip ── */}
            {!loading && notifications.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <div className={`flex items-center gap-2 ${GREEN_TILE} text-emerald-700 dark:text-emerald-300 rounded-full px-3 py-1.5`}>
                  <Bell className="w-3 h-3" />
                  <span className="text-[10px] font-bold">{unreadCount} Unread</span>
                </div>
                {Object.entries(typeCounts).map(([type, count]) => (
                  <div key={type} className={`${TILE} rounded-full px-3 py-1.5`}>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {TYPE_LABELS[type as NotificationType] || type}: {count}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* ── Tabs ── */}
            <div className={PILL_WRAP}>
              {(["all", "unread"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`${PILL_BTN} ${
                    activeTab === tab
                      ? "bg-[#0d3b2e] dark:bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "all" ? "All" : (
                    <>Unread <span className="ml-1.5 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 px-1.5 py-0.5 rounded-full text-[9px] font-bold">{unreadCount}</span></>
                  )}
                </button>
              ))}
            </div>

            {/* ── Content ── */}
            {loading ? (
              /* Skeleton — two col on lg */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[...Array(10)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-3xl border border-dashed border-border">
                <div className={`w-14 h-14 rounded-2xl ${GREEN_TILE} flex items-center justify-center`}>
                  <Bell className={`w-6 h-6 ${ACCENT}`} />
                </div>
                <p className="text-xs font-bold text-muted-foreground">
                  {activeTab === "unread" ? "No unread notifications" : "Nothing here yet"}
                </p>
              </div>
            ) : (
              /* Two-column masonry-style grid */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                {/* Left column */}
                <div className="flex flex-col gap-4">
                  {leftCol.map(n => (
                    <NotificationCard
                      key={n.id}
                      notification={n}
                      onMarkRead={markRead}
                      onDelete={deleteNotification}
                    />
                  ))}
                </div>

                {/* Right column */}
                <div className="flex flex-col gap-4">
                  {rightCol.map(n => (
                    <NotificationCard
                      key={n.id}
                      notification={n}
                      onMarkRead={markRead}
                      onDelete={deleteNotification}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ── End of list ── */}
            {!loading && filtered.length > 0 && (
              <div className="flex items-center gap-3 pt-4">
                <div className="flex-1 h-px bg-border" />
                <p className="text-[10px] font-medium text-muted-foreground">
                  End of history
                </p>
                <div className="flex-1 h-px bg-border" />
              </div>
            )}
          </div>

    </div>
  );
};

export default NotificationsPage;