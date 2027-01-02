"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

import { Montserrat } from "next/font/google";
import {
  Wallet,
  Gift,
  History,
  Users,
  DollarSign,
  Search,
  Check,
  Info,
  AlertTriangle,
  Coins,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import StatChangeBadge from "@/components/user-dashboard/StatChangeBadge";

const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800", "900"] });

// ─── DESIGN TOKENS (near-black cards + dark-green glow from the top edge) ────
// Main card: black in dark mode, green-tinted top border, soft green gradient fading to black
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

// Inner tile (like the poll cards inside the sidebar card)
const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

// Mint accent text (like "View all", "5 days remaining")
const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Dark green fill used for icon tiles / avatars (like the "AM" / "IV" avatars)
const GREEN_TILE = "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground outline-none transition-all " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "placeholder:text-muted-foreground/60 focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

// Primary: dark green fill, mint text, pill
const PRIMARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-emerald-400/30 " +
  "bg-[#0d3b2e] text-emerald-100 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98]";

const DISABLED_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted text-muted-foreground font-bold text-sm cursor-not-allowed " +
  "dark:border-white/10 dark:bg-white/[0.04]";

// Secondary: dark pill with thin border (like "Tap In" / "Vote")
const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 text-foreground font-semibold text-sm " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] transition-all cursor-pointer";

// ─── TYPES ───────────────────────────────────────────────────────────────
type SearchResult = {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
};

type Step = "search" | "amount" | "confirm" | "success";

// ─── SKELETONS ───────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className={`flex items-center gap-3 p-3 animate-pulse ${TILE}`}>
      <div className="h-11 w-11 rounded-full bg-muted dark:bg-white/[0.06] shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-32 bg-muted dark:bg-white/[0.06] rounded" />
        <div className="h-2.5 w-44 bg-muted dark:bg-white/[0.06] rounded" />
      </div>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className={`${CARD} px-5 py-3 animate-pulse`}>
          <div className="h-9 w-9 rounded-xl bg-muted dark:bg-white/[0.06] mb-2" />
          <div className="h-7 w-20 bg-muted dark:bg-white/[0.06] rounded mb-2" />
          <div className="h-3 w-24 bg-muted dark:bg-white/[0.06] rounded" />
        </div>
      ))}
    </div>
  );
}

// ─── STAT CARD ───────────────────────────────────────────────────────────────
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
    <div className={`${CARD} group px-5 py-3 transition-colors dark:hover:border-t-emerald-400/50`}>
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

// ─── STATUS PILL ─────────────────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
  const styles =
    status === "completed"
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20"
      : status === "pending"
      ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
      : "bg-red-500/10 text-red-500 border-red-500/20";
  const dot =
    status === "completed"
      ? "bg-emerald-400"
      : status === "pending"
      ? "bg-amber-500"
      : "bg-red-500";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

// ─── USER RESULT CARD ────────────────────────────────────────────────────────
function UserCard({
  user,
  selected,
  onClick,
}: {
  user: SearchResult;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer
        ${
          selected
            ? "border-emerald-400/50 bg-emerald-500/10 ring-1 ring-emerald-400/20"
            : "border-border bg-muted/20 hover:border-emerald-400/30 hover:bg-emerald-500/5 dark:border-white/[0.08] dark:bg-white/[0.02]"
        }`}
    >
      <div className="relative shrink-0">
        <img
          src={user.avatar}
          alt={user.name}
          className="h-11 w-11 rounded-full object-cover border-2 border-emerald-500/40"
        />
        {selected && (
          <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center">
            <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
        <p className="text-xs text-muted-foreground truncate">
          @{user.username} · {user.email}
        </p>
      </div>
    </button>
  );
}

// ─── SUCCESS MODAL ───────────────────────────────────────────────────────────
function SuccessModal({
  recipient,
  amount,
  onClose,
}: {
  recipient: SearchResult;
  amount: string;
  onClose: () => void;
}) {
  const commission = parseFloat(amount) * 0.05;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div
        className={`${CARD} p-8 max-w-sm w-full text-center`}
        style={{ animation: "popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        <div className={`mx-auto mb-5 h-20 w-20 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
          <Check className={`h-9 w-9 ${ACCENT}`} strokeWidth={2.5} />
        </div>
        <h3 className={`${montserrat.className} text-2xl font-black text-foreground mb-1`}>
          Gift Sent! 🎉
        </h3>
        <p className="text-muted-foreground text-sm mb-6">
          You successfully sent <span className={`${ACCENT} font-bold`}>${amount}</span> to{" "}
          <span className="text-foreground font-semibold">{recipient.name}</span>.
        </p>
        <div className={`${TILE} p-4 mb-6 text-left space-y-2`}>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Recipient</span>
            <span className="text-foreground font-semibold">{recipient.name}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Username</span>
            <span className="text-foreground font-semibold">@{recipient.username}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Amount</span>
            <span className={`${ACCENT} font-black text-base`}>${amount}</span>
          </div>
          <div className="flex items-center justify-between text-sm rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5">
            <span className={`${ACCENT} font-semibold`}>Your 5% Commission</span>
            <span className={`${ACCENT} font-black text-base`}>+${commission.toFixed(2)}</span>
          </div>
        </div>
        <button onClick={onClose} className={`${PRIMARY_BTN} w-full py-3`}>
          Done
        </button>
      </div>
    </div>
  );
}

// ─── STEP INDICATOR ──────────────────────────────────────────────────────────
const STEPS = ["Find User", "Set Amount", "Confirm"];
function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300
                  ${
                    done
                      ? "bg-[#0d3b2e] border border-emerald-400/40 text-emerald-200"
                      : active
                      ? "border-2 border-emerald-400 text-emerald-300 bg-emerald-500/10"
                      : "border-2 border-border dark:border-white/10 text-muted-foreground bg-background"
                  }`}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </div>
              <span
                className={`text-[10px] font-semibold whitespace-nowrap ${
                  active ? ACCENT : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-px mx-2 mb-4 transition-all duration-500 ${
                  done ? "bg-emerald-400/60" : "bg-border dark:bg-white/10"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function GiftUserPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<Step>("search");
  const [sending, setSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [balance, setBalance] = useState(0);
  const [giftPercents, setGiftPercents] = useState(0);
  const [totalSent, setTotalSent] = useState(0);
  const [giftHistory, setGiftHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [changes, setChanges] = useState<Record<string, number>>({});

  const formatNumber = (num: number) => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1) + "B";
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toFixed(2);
  };

  const formatDate = (value: any) => {
    const d = new Date(value);
    if (isNaN(d.getTime())) return { date: "—", time: "" };
    return {
      date: d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
      time: d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }),
    };
  };

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch user balance on mount
  useEffect(() => {
    const fetchBalance = async () => {
      setLoadingBalance(true);
      try {
        const response = await fetch("/api/user-dashboard/gift/balance");
        const data = await response.json();
        if (data.success) {
          setBalance(data.balance);
          setGiftPercents(data.giftPercents);
          setTotalSent(data.totalSent || 0);
        }
      } catch (error) {
        console.error("Error fetching balance:", error);
      } finally {
        setLoadingBalance(false);
      }
    };
    fetchBalance();
  }, []);

  // Fetch gift history
  useEffect(() => {
    const fetchGiftHistory = async () => {
      setLoadingHistory(true);
      try {
        const response = await fetch("/api/user-dashboard/gift/history");
        const data = await response.json();
        if (data.success) {
          setGiftHistory(data.gifts || []);
        }
      } catch (error) {
        console.error("Error fetching gift history:", error);
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchGiftHistory();
  }, []);

  // Fetch week-over-week change stats
  useEffect(() => {
    fetch("/api/user-dashboard/period-change")
      .then((r) => r.json())
      .then((d) => { if (d.success) setChanges(d.changes || {}); })
      .catch(() => {});
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/user-dashboard/gift/search?q=${encodeURIComponent(query.trim())}`
        );
        const data = await response.json();
        if (data.success) {
          setResults(data.users);
        } else {
          setResults([]);
        }
      } catch (error) {
        console.error("Error searching users:", error);
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleSelectUser = (user: SearchResult) => {
    setSelected(user);
  };

  const handleProceedToAmount = () => {
    if (!selected) return;
    setStep("amount");
  };

  const handleAddAmount = (add: number) => {
    setAmount((prev) => String((parseFloat(prev) || 0) + add));
  };

  const handleProceedToConfirm = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    if (parseFloat(amount) > balance) {
      toast.error("Insufficient balance. Your current balance is $" + balance.toFixed(2));
      return;
    }
    setStep("confirm");
  };

  const handleSend = useCallback(async () => {
    if (!selected) return;

    setSending(true);
    try {
      const response = await fetch("/api/user-dashboard/gift/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: selected.id,
          amount: parseFloat(amount),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Gift sent successfully!");
        setShowSuccess(true);
        // Update balance and giftPercents
        const commission = parseFloat(amount) * 0.05;
        setBalance((prev) => prev - parseFloat(amount) + commission);
        setGiftPercents((prev) => prev + commission);
      } else {
        toast.error(data.error || "Failed to send gift");
      }
    } catch (error) {
      console.error("Error sending gift:", error);
      toast.error("Failed to send gift. Please try again.");
    } finally {
      setSending(false);
    }
  }, [selected, amount]);

  const handleReset = () => {
    setQuery("");
    setResults([]);
    setSelected(null);
    setAmount("");
    setStep("search");
    setShowSuccess(false);
  };

  const stepIndex = step === "search" ? 0 : step === "amount" ? 1 : 2;
  const totalGifted = giftHistory.reduce((sum, gift) => sum + (gift.amount || 0), 0);
  const visibleHistory = giftHistory.slice(0, 10);

  return (
    <>
      <style>{`
        @keyframes fadeSlideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes popIn { from { opacity:0; transform:scale(0.85); } to { opacity:1; transform:scale(1); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
      `}</style>

      <div className="w-full pt-4 md:pt-8 mb-5">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Gift a Member
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Send money to other users and help them trade
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          {loadingBalance ? (
            <StatsSkeleton />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Wallet} value={`$${formatNumber(balance)}`} label="Available Balance" changePercent={changes.accountBalance ?? 0} />
              <StatCard icon={Gift} value={`$${formatNumber(giftPercents)}`} label="Total Earnings" changePercent={changes.giftsReceivedAmount ?? 0} />
              <StatCard icon={Users} value={String(giftHistory.length)} label="Gifted Members" changePercent={changes.giftsSentCount ?? 0} />
              <StatCard icon={DollarSign} value={`$${formatNumber(totalGifted)}`} label="Amount Spent" changePercent={changes.giftsSentAmount ?? 0} />
            </div>
          )}

          {/* Transfer Card */}
          <div
            className={`${CARD} mx-auto max-w-lg w-full p-6 sm:p-8`}
            style={{ animation: "fadeSlideUp 0.5s ease 0.1s both" }}
          >
            {/* Step indicator — hide on success */}
            {step !== "success" && <StepIndicator current={stepIndex} />}

            {/* ── STEP 1: SEARCH ── */}
            {step === "search" && (
              <div style={{ animation: "fadeIn 0.3s ease" }}>
                <h2 className={`${montserrat.className} text-lg font-extrabold text-foreground mb-4`}>
                  Find Recipient
                </h2>

                {/* Search input */}
                <div className="relative mb-4">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSelected(null);
                    }}
                    placeholder="Search user by email or username…"
                    className={`${INPUT} pl-10 pr-4 py-3 text-sm`}
                  />
                  {searching && (
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      <div className="h-4 w-4 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                    </div>
                  )}
                </div>

                {/* Results */}
                {searching ? (
                  <div className="space-y-2">
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                ) : query && results.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <div className="h-14 w-14 rounded-full bg-muted dark:bg-white/[0.06] border border-border dark:border-white/10 flex items-center justify-center mb-3">
                      <Users className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No users found</p>
                    <p className="text-xs text-muted-foreground mt-1">Try a different email or username.</p>
                  </div>
                ) : results.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {results.map((user) => (
                      <UserCard
                        key={user.id}
                        user={user}
                        selected={selected?.id === user.id}
                        onClick={() => handleSelectUser(user)}
                      />
                    ))}
                  </div>
                ) : null}

                {/* Proceed button */}
                <button
                  onClick={handleProceedToAmount}
                  disabled={!selected}
                  className={`mt-6 w-full py-3.5 ${selected ? PRIMARY_BTN : DISABLED_BTN}`}
                >
                  {selected ? (
                    <>
                      Continue with {selected.name.split(" ")[0]} <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    "Select a recipient to continue"
                  )}
                </button>
              </div>
            )}

            {/* ── STEP 2: AMOUNT ── */}
            {step === "amount" && selected && (
              <div style={{ animation: "fadeIn 0.3s ease" }}>
                {/* Selected user preview */}
                <div className={`flex items-center gap-3 p-3 mb-6 ${TILE}`}>
                  <img
                    src={selected.avatar}
                    alt={selected.name}
                    className="h-10 w-10 rounded-full object-cover border-2 border-emerald-500/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{selected.name}</p>
                    <p className="text-xs text-muted-foreground truncate">@{selected.username}</p>
                  </div>
                  <button
                    onClick={() => {
                      setStep("search");
                      setAmount("");
                    }}
                    className={`ml-auto text-xs ${ACCENT} font-semibold hover:underline shrink-0 cursor-pointer`}
                  >
                    Change
                  </button>
                </div>

                <h2 className={`${montserrat.className} text-lg font-extrabold text-foreground mb-4`}>
                  Enter Amount
                </h2>

                {/* Amount input */}
                <div className="relative mb-4">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-lg pointer-events-none">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={amount}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (parseFloat(val) < 0) return;
                      setAmount(val);
                    }}
                    placeholder="0.00"
                    className={`${INPUT} pl-9 pr-16 py-4 text-2xl font-black`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground bg-muted dark:bg-white/[0.06] px-2 py-1 rounded-full">
                    USD
                  </span>
                </div>

                {/* Quick-add buttons */}
                <div className="flex gap-2 mb-6">
                  {[10, 50, 100, 200].map((v) => (
                    <button
                      key={v}
                      onClick={() => handleAddAmount(v)}
                      className={`${SECONDARY_BTN} flex-1 py-2 text-xs hover:text-emerald-600 dark:hover:text-emerald-300 hover:border-emerald-400/40`}
                    >
                      +${v}
                    </button>
                  ))}
                </div>

                {/* Commission note */}
                <div className="flex gap-2 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-4">
                  <Coins className={`h-4 w-4 ${ACCENT} shrink-0 mt-0.5`} />
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-200 leading-relaxed">
                    <span className="font-bold">You&apos;ll earn 5% commission!</span> For every gift you send, you
                    receive 5% of the amount back as a reward.
                  </p>
                </div>

                {/* Disclaimer */}
                <div className={`flex gap-2 p-3 mb-6 ${TILE}`}>
                  <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    All transfers are final and cannot be reversed. Ensure recipient details are correct before
                    confirming.
                  </p>
                </div>

                <button
                  onClick={handleProceedToConfirm}
                  disabled={!amount || parseFloat(amount) <= 0}
                  className={`w-full py-3.5 ${
                    amount && parseFloat(amount) > 0 ? PRIMARY_BTN : DISABLED_BTN
                  }`}
                >
                  Review Transfer <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* ── STEP 3: CONFIRM ── */}
            {step === "confirm" && selected && (
              <div style={{ animation: "fadeIn 0.3s ease" }}>
                <h2 className={`${montserrat.className} text-lg font-extrabold text-foreground mb-5`}>
                  Confirm Transfer
                </h2>

                {/* Summary card */}
                <div className={`${TILE} overflow-hidden mb-6`}>
                  {/* Recipient row */}
                  <div className="flex items-center gap-3 p-4 border-b border-border dark:border-white/[0.08]">
                    <img
                      src={selected.avatar}
                      alt={selected.name}
                      className="h-12 w-12 rounded-full object-cover border-2 border-emerald-500/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground mb-0.5">Sending to</p>
                      <p className="text-sm font-semibold text-foreground">{selected.name}</p>
                      <p className="text-xs text-muted-foreground">{selected.email}</p>
                    </div>
                  </div>

                  {/* Amount row */}
                  <div className="p-4 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">Gift Amount</p>
                    <p className={`${montserrat.className} text-3xl font-black ${ACCENT}`}>
                      ${parseFloat(amount).toFixed(2)}
                    </p>
                  </div>

                  {/* Commission row */}
                  <div className="px-4 py-3 flex items-center justify-between bg-emerald-500/10 border-y border-emerald-500/15">
                    <div className="flex items-center gap-2">
                      <Coins className={`h-4 w-4 ${ACCENT}`} />
                      <p className={`text-sm ${ACCENT} font-semibold`}>Your 5% Commission</p>
                    </div>
                    <p className={`text-lg font-black ${ACCENT}`}>
                      +${(parseFloat(amount) * 0.05).toFixed(2)}
                    </p>
                  </div>

                  {/* Details */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Username</span>
                      <span className="text-foreground font-semibold">@{selected.username}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Transfer type</span>
                      <span className="text-foreground font-semibold">Gift Transfer</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Fee</span>
                      <span className={`${ACCENT} font-semibold`}>Free</span>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className={`flex gap-2 p-3 mb-6 ${TILE}`}>
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    <span className="font-bold text-foreground">This action is irreversible.</span> All transfers
                    are final. Ensure recipient details are correct before confirming.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep("amount")}
                    className={`${SECONDARY_BTN} flex-1 py-3.5`}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    onClick={handleSend}
                    disabled={sending}
                    className={`${PRIMARY_BTN} flex-[2] py-3.5 disabled:opacity-60`}
                  >
                    {sending ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="h-4 w-4 rounded-full border-2 border-emerald-50 border-t-transparent animate-spin" />
                        Processing…
                      </span>
                    ) : (
                      "Confirm Transfer 🎁"
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Help text */}
          <p className="text-center text-xs text-muted-foreground" style={{ animation: "fadeSlideUp 0.5s ease 0.2s both" }}>
            Need help?{" "}
            <a href="#" className={`${ACCENT} hover:underline font-semibold cursor-pointer`}>
              Contact support
            </a>
          </p>

          {/* ── GIFT HISTORY ── */}
          <div className="pt-4" style={{ animation: "fadeSlideUp 0.5s ease 0.3s both" }}>
            <div className="flex items-end justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <History className={`w-5 h-5 ${ACCENT}`} />
                  <h2 className={`${montserrat.className} text-lg font-extrabold text-foreground`}>
                    Gift History
                  </h2>
                </div>
                <p className="text-[13px] text-muted-foreground mt-1">
                  Showing your latest 10 gift transactions
                </p>
              </div>
              {!loadingHistory && giftHistory.length > 0 && (
                <span className={`shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${ACCENT}`}>
                  {visibleHistory.length} of {giftHistory.length}
                </span>
              )}
            </div>

            {loadingHistory ? (
              <div className={`${CARD} overflow-hidden`}>
                <div className="divide-y divide-border dark:divide-white/[0.06]">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                      <div className="h-10 w-10 rounded-full bg-muted dark:bg-white/[0.06] shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-32 bg-muted dark:bg-white/[0.06] rounded" />
                        <div className="h-3 w-44 bg-muted dark:bg-white/[0.06] rounded" />
                      </div>
                      <div className="hidden sm:block h-4 w-16 bg-muted dark:bg-white/[0.06] rounded" />
                      <div className="h-6 w-20 bg-muted dark:bg-white/[0.06] rounded-full" />
                    </div>
                  ))}
                </div>
              </div>
            ) : giftHistory.length === 0 ? (
              <div className={`${CARD} p-12 text-center`}>
                <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-border dark:border-white/10 bg-muted dark:bg-white/[0.06] flex items-center justify-center">
                  <Users className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-foreground font-semibold mb-1">No gifts sent yet</p>
                <p className="text-sm text-muted-foreground">
                  Start sending gifts to see your history here.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop / tablet table */}
                <div className={`${CARD} hidden md:block overflow-hidden`}>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border dark:border-white/[0.07]">
                          <th className="text-left px-6 py-3.5 text-xs font-semibold text-muted-foreground">
                            Recipient
                          </th>
                          <th className="text-right px-6 py-3.5 text-xs font-semibold text-muted-foreground">
                            Amount
                          </th>
                          <th className="text-center px-6 py-3.5 text-xs font-semibold text-muted-foreground">
                            Status
                          </th>
                          <th className="text-right px-6 py-3.5 text-xs font-semibold text-muted-foreground">
                            Date
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border dark:divide-white/[0.06]">
                        {visibleHistory.map((gift) => {
                          const { date, time } = formatDate(gift.createdAt);
                          return (
                            <tr key={gift._id} className="transition-colors hover:bg-emerald-500/[0.04]">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={gift.receiverProfileImage || "https://github.com/shadcn.png"}
                                    alt={gift.receiverName}
                                    className="h-10 w-10 rounded-full object-cover border-2 border-emerald-500/40 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-foreground truncate">
                                      {gift.receiverName}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {gift.receiverEmail}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <span className={`text-sm font-black ${ACCENT} tabular-nums`}>
                                  ${gift.amount}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <StatusPill status={gift.status} />
                              </td>
                              <td className="px-6 py-4 text-right">
                                <p className="text-xs font-semibold text-foreground">{date}</p>
                                <p className="text-[10px] text-muted-foreground">{time}</p>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile card list */}
                <div className="md:hidden space-y-3">
                  {visibleHistory.map((gift) => {
                    const { date, time } = formatDate(gift.createdAt);
                    return (
                      <div key={gift._id} className={`${CARD} p-4`}>
                        <div className="flex items-center gap-3">
                          <img
                            src={gift.receiverProfileImage || "https://github.com/shadcn.png"}
                            alt={gift.receiverName}
                            className="h-11 w-11 rounded-full object-cover border-2 border-emerald-500/40 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-foreground truncate">{gift.receiverName}</p>
                            <p className="text-xs text-muted-foreground truncate">{gift.receiverEmail}</p>
                          </div>
                          <span className={`text-base font-black ${ACCENT} tabular-nums`}>
                            ${gift.amount}
                          </span>
                        </div>
                        <div className="mt-3 pt-3 border-t border-border dark:border-white/[0.07] flex items-center justify-between">
                          <StatusPill status={gift.status} />
                          <span className="text-[11px] text-muted-foreground">
                            {date} · {time}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Success modal */}
      {showSuccess && selected && (
        <SuccessModal
          recipient={selected}
          amount={parseFloat(amount).toFixed(2)}
          onClose={() => {
            handleReset();
            toast.success("Gift sent successfully! 🎉");
          }}
        />
      )}

      {/* Sonner toasts are rendered globally */}
    </>
  );
}