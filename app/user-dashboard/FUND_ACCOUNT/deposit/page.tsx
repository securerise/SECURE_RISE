"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  DollarSign,
  History,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Check,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black cards + dark-green glow from the top edge) ────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

// Inner tile
const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

// Mint accent text
const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Dark green fill for icon tiles / avatars
const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground outline-none transition-all " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "placeholder:text-muted-foreground/60 focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

// Primary: dark green fill, mint text, pill
const PRIMARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-emerald-400/30 " +
  "bg-[#0d3b2e] text-emerald-100 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98]";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── Types ────────────────────────────────────────────────────────────────────
interface DepositRecord {
  _id: string;
  transactionId: string;
  paymentMethod: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  proofImage?: string;
}

const PAYMENT_METHODS = [
  { name: "USDT-TRC20", ticker: "USDT" },
  { name: "Bitcoin", ticker: "BTC" },
  { name: "Ethereum", ticker: "ETH" },
  { name: "Solana", ticker: "SOL" },
  { name: "Dogecoin", ticker: "DOGE" },
  { name: "Cardano", ticker: "ADA" },
  { name: "XRP", ticker: "XRP" },
  { name: "USDC ERC20", ticker: "USDC" },
  { name: "Litecoin", ticker: "LTC" },
  { name: "BNB BEP20", ticker: "BNB" },
];

const MIN_DEPOSIT = 300;
const QUICK_AMOUNTS = [300, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];

// Coin logo watermarks blended into the right edge of each asset button
const LOGO_MAP: Record<string, string> = {
  BTC: "/WALLET_LOGOS/Bitcoin-BTC-1024.png",
  ETH: "/WALLET_LOGOS/Ethereum-ETH-1024.png",
  SOL: "/WALLET_LOGOS/Solana-SOL-1024.png",
  DOGE: "/WALLET_LOGOS/Dogecoin-DOGE-1024.png",
  ADA: "/WALLET_LOGOS/Cardano-ADA-1024.png",
  XRP: "/WALLET_LOGOS/XRP-XRP-1024.png",
  USDC: "/WALLET_LOGOS/USDC-USDC-1024.png",
  LTC: "/WALLET_LOGOS/Litecoin-LTC-1024.png",
  BNB: "/WALLET_LOGOS/BNB-BNB-1024.png",
  USDT: "/WALLET_LOGOS/Tether-USDT-1024%20(1).png",
};

const getPaymentMethodUrl = (methodName: string) => {
  const urlMap: Record<string, string> = {
    "Bitcoin": "bitcoin",
    "Ethereum": "ethereum",
    "USDT-TRC20": "usdt-trc20",
    "Solana": "solana",
    "Dogecoin": "doge",
    "Cardano": "cardano",
    "XRP": "xrp",
    "USDC ERC20": "usdc-erc20",
    "Litecoin": "litecoin",
    "BNB BEP20": "bnb-bep20"
  };
  return urlMap[methodName] || "bitcoin";
};

const STATUS_STYLES: Record<
  DepositRecord["status"],
  { icon: React.ReactNode; badge: string; label: string }
> = {
  approved: {
    icon: <CheckCircle2 className="h-3 w-3" />,
    badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    label: "Approved",
  },
  pending: {
    icon: <Clock className="h-3 w-3" />,
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    label: "Pending",
  },
  rejected: {
    icon: <XCircle className="h-3 w-3" />,
    badge: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
    label: "Rejected",
  },
};

// ─── Small building blocks ───────────────────────────────────────────────────
function StepHeader({ n, title, hint }: { n: string; title: string; hint?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${GREEN_TILE} ${ACCENT}`}
      >
        {n}
      </span>
      <div className="min-w-0">
        <h2 className="text-sm font-bold leading-tight text-foreground">{title}</h2>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

const DepositPage = () => {

  const [amount, setAmount] = useState(String(MIN_DEPOSIT));
  const [selectedMethod, setSelectedMethod] = useState("USDT-TRC20");
  const [deposits, setDeposits] = useState<DepositRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeposits();
  }, []);

  const fetchDeposits = async () => {
    try {
      // Get user info from server using auth token
      const userResponse = await fetch("/api/user/info");

      if (!userResponse.ok) {
        console.log("User not authenticated, skipping deposit fetch");
        setLoading(false);
        return;
      }

      const userData = await userResponse.json();

      if (!userData.success || !userData.user) {
        console.log("Invalid user data, skipping deposit fetch");
        setLoading(false);
        return;
      }

      const user = userData.user;
      const response = await fetch(
        `/api/user-dashboard/deposit?userId=${user.id}`,
      );

      if (response.ok) {
        const data = await response.json();
        setDeposits(data.deposits || []);
      }
    } catch (error) {
      console.error("Error fetching deposits:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalApproved = deposits
    .filter((d: DepositRecord) => d.status === "approved")
    .reduce((acc: number, curr: DepositRecord) => acc + curr.amount, 0);

  const countBy = (s: DepositRecord["status"]) => deposits.filter((d) => d.status === s).length;

  // ── Derived (UI only) ──
  const amountNum = parseFloat(amount);
  const amountValid = Number.isFinite(amountNum) && amountNum >= MIN_DEPOSIT;
  const activeMethod = PAYMENT_METHODS.find((m) => m.name === selectedMethod) ?? PAYMENT_METHODS[0];
  const amountLabel = amountValid
    ? `$${amountNum.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "—";

  return (
    <div className="w-full pt-4 md:pt-8">
      <div className="mx-auto mb-5 max-w-7xl space-y-6 lg:mb-0">
        {/* Page title */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold leading-none tracking-tight text-foreground">
              Fund Balance
            </h1>
            <p className="text-sm text-muted-foreground">
              Add funds to your account with crypto. Pick an amount and an asset to continue.
            </p>
          </div>
          <span
            className={`hidden w-fit items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold lg:inline-flex ${ACCENT}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure multi-chain deposits
          </span>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* ── Left: deposit form ── */}
          <div className={`${CARD} p-5 md:p-7`}>
            {/* Step 1 — Amount */}
            <div className="space-y-4">
              <StepHeader n="01" title="Deposit amount" hint="Enter how much you want to add, in USD." />

              <div className="relative">
                <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
                  $
                </span>
                <input
                  id="deposit-amount"
                  type="number"
                  inputMode="decimal"
                  min={String(MIN_DEPOSIT)}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-label="Deposit amount in USD"
                  className={`${INPUT} py-3.5 pl-11 pr-20 text-xl font-extrabold tracking-tight [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                  placeholder="0.00"
                />
                <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                  USD
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((v) => {
                  const active = amount === String(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAmount(String(v))}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "border-emerald-500/40 bg-emerald-900/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-emerald-100"
                          : "border-border bg-muted/30 text-muted-foreground hover:border-emerald-400/30 hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.02]"
                      }`}
                    >
                      ${v.toLocaleString("en-US")}
                    </button>
                  );
                })}
                <p className="w-full text-[11px] text-muted-foreground">
                  Minimum deposit is ${MIN_DEPOSIT}.
                </p>
              </div>
            </div>

            <div className={`my-7 border-t ${DIVIDER}`} />

            {/* Step 2 — Asset */}
            <div className="space-y-4">
              <StepHeader n="02" title="Select asset" hint="Choose the coin or network you will pay with." />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedMethod === method.name;
                  return (
                    <button
                      key={method.name}
                      type="button"
                      onClick={() => setSelectedMethod(method.name)}
                      aria-pressed={isSelected}
                      className={`group relative flex cursor-pointer items-center justify-between overflow-hidden rounded-2xl border px-4 py-3 transition-all duration-300 ${
                        isSelected
                          ? "border-emerald-500/40 bg-emerald-900/10 ring-1 ring-emerald-400/20 dark:border-emerald-400/30 dark:bg-[#0d3b2e]"
                          : "border-border bg-muted/20 hover:border-emerald-400/30 hover:bg-emerald-500/5 dark:border-white/[0.08] dark:bg-white/[0.02]"
                      }`}
                    >
                      {/* Coin logo watermark — large, faded, bleeding off the right edge */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={LOGO_MAP[method.ticker]}
                        alt=""
                        aria-hidden="true"
                        className={`pointer-events-none absolute -right-8 top-1/2 h-32 w-32 -translate-y-1/2 object-contain transition-opacity duration-300 ${
                          isSelected
                            ? "opacity-30 dark:opacity-40"
                            : "opacity-[0.14] group-hover:opacity-[0.2] dark:opacity-[0.22] dark:group-hover:opacity-[0.3]"
                        }`}
                        style={{
                          maskImage: "linear-gradient(to left, black 25%, transparent 72%)",
                          WebkitMaskImage: "linear-gradient(to left, black 25%, transparent 72%)",
                        }}
                      />
                      <div className="relative text-left">
                        <p
                          className={`text-[11px] font-semibold ${
                            isSelected ? ACCENT : "text-muted-foreground"
                          }`}
                        >
                          {method.ticker}
                        </p>
                        <p
                          className={`text-sm font-bold ${
                            isSelected ? "text-emerald-800 dark:text-emerald-100" : "text-foreground"
                          }`}
                        >
                          {method.name}
                        </p>
                      </div>
                      <div
                        className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                          isSelected
                            ? "border-emerald-400 bg-emerald-400 text-emerald-950"
                            : "border-border dark:border-white/15"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" strokeWidth={3.5} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary + action */}
            <div className={`${TILE} mt-7 p-4 sm:p-5`}>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">You are depositing</p>
                  <p className="mt-0.5 truncate text-2xl font-extrabold tracking-tight text-foreground">
                    {amountLabel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-muted-foreground">Pay with</p>
                  <p className={`mt-0.5 text-sm font-bold ${ACCENT}`}>{activeMethod.name}</p>
                </div>
              </div>

              {amountValid ? (
                <Link
                  href={`/user-dashboard/FUND_ACCOUNT/deposit/${getPaymentMethodUrl(selectedMethod)}?amount=${amount}`}
                  className={`${PRIMARY_BTN} mt-4 w-full py-3.5`}
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className={`${PRIMARY_BTN} mt-4 w-full cursor-not-allowed py-3.5 opacity-50`}
                >
                  Minimum ${MIN_DEPOSIT} deposit required
                </button>
              )}
              <p className="mt-3 text-center text-[11px] text-muted-foreground">
                You will see the payment address on the next screen.
              </p>
            </div>
          </div>

          {/* ── Right: stats + logs ── */}
          <aside className="space-y-5">
            {/* Total funded */}
            <div className={`${CARD} relative overflow-hidden p-5`}>
              <DollarSign className="absolute -right-4 -top-4 h-24 w-24 text-emerald-400 opacity-[0.06]" />
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${GREEN_TILE}`}>
                  <Wallet className={`h-5 w-5 ${ACCENT}`} />
                </div>
                <p className="text-xs font-medium text-muted-foreground">Total funded balance</p>
              </div>
              <h3 className={`mt-3 text-xl font-extrabold tracking-tight ${ACCENT}`}>
                $
                {totalApproved.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </h3>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {(["approved", "pending", "rejected"] as const).map((s) => (
                  <div key={s} className={`${TILE} px-3 py-2.5`}>
                    <p className="text-base font-extrabold leading-none tabular-nums text-foreground">
                      {loading ? "–" : countBy(s)}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-muted-foreground">
                      {STATUS_STYLES[s].label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* History */}
            <div className={`${CARD} space-y-4 p-4 md:p-5`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className={`h-4 w-4 ${ACCENT}`} />
                  <p className="text-sm font-bold text-foreground">Deposit Logs</p>
                </div>
                {deposits.length > 4 && (
                  <Link
                    href="/user-dashboard/transactions"
                    className={`text-xs font-semibold ${ACCENT} hover:underline`}
                  >
                    View all
                  </Link>
                )}
              </div>

              <div className="space-y-2">
                {loading ? (
                  <div className="py-8 text-center text-muted-foreground">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-emerald-400" />
                    <p className="text-xs">Loading deposit history...</p>
                  </div>
                ) : deposits.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted dark:border-white/10 dark:bg-white/[0.06]">
                      <Wallet className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="text-xs font-medium text-foreground">No deposits yet</p>
                    <p className="mt-0.5 text-[11px]">Your deposits will show up here.</p>
                  </div>
                ) : (
                  deposits.slice(0, 5).map((deposit) => {
                    const formattedDate = new Date(deposit.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                    const st = STATUS_STYLES[deposit.status] ?? STATUS_STYLES.pending;
                    return (
                      <div
                        key={deposit._id}
                        className={`${TILE} flex items-center justify-between gap-3 px-3.5 py-3 transition-all hover:border-emerald-400/30`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${GREEN_TILE}`}>
                            <Wallet className={`h-4 w-4 ${ACCENT}`} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {deposit.paymentMethod} Deposit
                            </p>
                            <p className="text-[11px] text-muted-foreground">{formattedDate}</p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className={`text-sm font-extrabold tracking-tight tabular-nums ${ACCENT}`}>
                            +${deposit.amount.toLocaleString()}
                          </p>
                          <span
                            className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.badge}`}
                          >
                            {st.icon}
                            {st.label}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DepositPage;