"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Mail,
  MailOpen,
  Send,
  Loader2,
  CheckCircle2,
  RotateCcw,
  Inbox,
  User,
  Tag,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import AdminHeader from "@/components/admin-dashboard/AdminHeader";
import AdminSidebar from "@/components/admin-dashboard/AdminSidebar";
import AdminNav from "@/components/admin-dashboard/AdminNav";

interface ContactReply {
  adminEmail: string;
  message: string;
  sentAt: string;
}

interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  contactReason: string;
  message: string;
  status: "new" | "read" | "replied" | "resolved";
  replies: ContactReply[];
  createdAt: string;
  updatedAt: string;
}

const statusStyles: Record<ContactMessage["status"], string> = {
  new: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  read: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  replied: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  resolved: "bg-muted text-muted-foreground border-border",
};

const statusLabels: Record<ContactMessage["status"], string> = {
  new: "New",
  read: "Read",
  replied: "Replied",
  resolved: "Resolved",
};

export default function AdminContactMessagesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const selected = messages.find((m) => m.id === selectedId) || null;

  const fetchMessages = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/contact-messages");
      const data = await response.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }
      setMessages(data.messages || []);
    } catch (error) {
      toast.error("Failed to fetch contact messages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleSelect = (msg: ContactMessage) => {
    setSelectedId(msg.id);
    setReplyText("");
    if (msg.status === "new") {
      updateStatus(msg.id, "read", { silent: true });
    }
  };

  const updateStatus = async (
    id: string,
    status: ContactMessage["status"],
    opts?: { silent?: boolean }
  ) => {
    setUpdatingStatus(true);
    try {
      const response = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (data.error) {
        if (!opts?.silent) toast.error(data.error);
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
    } catch (error) {
      if (!opts?.silent) toast.error("Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSendReply = async () => {
    if (!selected || !replyText.trim()) {
      toast.error("Please write a reply message");
      return;
    }
    setSending(true);
    try {
      const response = await fetch(
        `/api/admin/contact-messages/${selected.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        }
      );
      const data = await response.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }
      toast.success(`Reply sent to ${selected.email}`);
      setReplyText("");
      await fetchMessages();
    } catch (error) {
      toast.error("Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-25">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none flex items-center gap-4">
              Contact Messages
            </h1>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 mt-1">
              <Mail className="w-3 h-3 text-primary" />
              Inbox from the Contact Us page
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <Inbox className="h-12 w-12 mb-4 opacity-40" />
              <p className="text-sm font-bold uppercase tracking-widest">
                No messages yet
              </p>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-6 max-w-7xl">
              {/* ─── Message list ─── */}
              <div className="w-full lg:w-[380px] shrink-0 space-y-3">
                {messages.map((msg) => {
                  const active = msg.id === selectedId;
                  return (
                    <button
                      key={msg.id}
                      onClick={() => handleSelect(msg)}
                      className={`w-full text-left bg-card border rounded-2xl p-4 transition-all cursor-pointer ${
                        active
                          ? "border-primary shadow-md"
                          : "border-border hover:border-primary/40"
                      } ${msg.status === "new" ? "ring-1 ring-amber-500/30" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-black truncate">
                            {msg.firstName} {msg.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {msg.email}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full border ${statusStyles[msg.status]}`}
                        >
                          {statusLabels[msg.status]}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-primary/80 uppercase tracking-wider mt-2 truncate">
                        {msg.contactReason}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {msg.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(msg.createdAt)}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* ─── Detail / reply panel ─── */}
              <div className="flex-1 min-w-0">
                {!selected ? (
                  <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
                    <MailOpen className="h-12 w-12 mx-auto mb-4 opacity-40" />
                    <p className="text-sm font-bold uppercase tracking-widest">
                      Select a message to view
                    </p>
                  </div>
                ) : (
                  <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
                    {/* Header */}
                    <div className="p-6 md:p-8 border-b border-border">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-black uppercase tracking-tight">
                            {selected.firstName} {selected.lastName}
                          </h2>
                          <p className="text-sm text-muted-foreground mt-1">
                            {selected.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border ${statusStyles[selected.status]}`}
                          >
                            {statusLabels[selected.status]}
                          </span>
                          {selected.status !== "resolved" ? (
                            <button
                              onClick={() =>
                                updateStatus(selected.id, "resolved")
                              }
                              disabled={updatingStatus}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-secondary text-foreground hover:bg-secondary/70 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Resolve
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                updateStatus(selected.id, "new")
                              }
                              disabled={updatingStatus}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-secondary text-foreground hover:bg-secondary/70 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reopen
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" />
                          {selected.contactReason}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDate(selected.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Original message */}
                    <div className="p-6 md:p-8 border-b border-border">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-1.5">
                        <Tag className="w-3 h-3" />
                        Their message
                      </p>
                      <div className="bg-muted/50 border border-border rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap">
                        {selected.message}
                      </div>
                    </div>

                    {/* Reply history */}
                    {selected.replies.length > 0 && (
                      <div className="p-6 md:p-8 border-b border-border">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                          Replies sent ({selected.replies.length})
                        </p>
                        <div className="space-y-3">
                          {selected.replies.map((reply, i) => (
                            <div
                              key={i}
                              className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4"
                            >
                              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
                                {reply.adminEmail} · {formatDate(reply.sentAt)}
                              </p>
                              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                {reply.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reply form */}
                    <div className="p-6 md:p-8">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                        Send email reply to {selected.email}
                      </p>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={5}
                        placeholder="Type your reply..."
                        className="w-full px-4 py-3 text-sm rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
                      />
                      <div className="flex justify-end mt-4">
                        <button
                          onClick={handleSendReply}
                          disabled={sending || !replyText.trim()}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 text-white shadow-lg shadow-emerald-950/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {sending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          Send Reply
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        <AdminNav />
      </div>
    </div>
  );
}
