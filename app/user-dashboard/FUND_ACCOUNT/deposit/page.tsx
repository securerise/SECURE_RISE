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
  CreditCard,
  Plus,
  Loader2,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black cards + dark-green glow from the top edge) ────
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

const LABEL = "text-xs font-semibold text-muted-foreground flex items-center gap-2";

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

const DepositPage = () => {

  const [amount, setAmount] = useState("100");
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

  const getStatusStyles = (status: string) => {
    switch (status) {
      case "approved":
        return {
          icon: <CheckCircle2 className="w-3 h-3 text-emerald-500" />,
          text: "text-emerald-500",
        };
      case "rejected":
        return {
          icon: <XCircle className="w-3 h-3 text-red-500" />,
          text: "text-red-500",
        };
      default:
        return {
          icon: <Clock className="w-3 h-3 text-amber-500" />,
          text: "text-amber-500",
        };
    }
  };

  return (
    <div className="w-full pt-4 md:pt-8">
      <div className="max-w-5xl mx-auto space-y-10 mb-5 lg:mb-0">
        {/* Page Title */}
        <section className="space-y-1.5">
          <h1 className="text-2xl md:text-2xl font-extrabold tracking-tight leading-none flex items-center gap-4 text-foreground">
            Fund Balance
          </h1>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <ShieldCheck className={`w-4 h-4 ${ACCENT}`} />
            Secure multi-chain deposit system
          </p>
        </section>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Side: Form */}
          <div className="flex-1 space-y-8">
            <div className={`${CARD} p-5 md:p-7`}>
              {/* Amount Input */}
              <div className="space-y-4 mb-10">
                <label className={LABEL}>
                  <CreditCard className={`w-3.5 h-3.5 ${ACCENT}`} /> 01. Enter Deposit Amount
                </label>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-muted-foreground">
                    $
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`${INPUT} p-3 pl-12 text-xl font-black tracking-tight`}
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Payment Methods Grid */}
              <div className="space-y-4 mb-10">
                <label className={LABEL}>
                  <Plus className={`w-3.5 h-3.5 ${ACCENT}`} /> 02. Select Asset
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = selectedMethod === method.name;
                    return (
                      <button
                        key={method.name}
                        onClick={() => setSelectedMethod(method.name)}
                        className={`relative overflow-hidden group flex items-center justify-between cursor-pointer px-4 py-3 rounded-2xl border transition-all duration-300 ${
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
                              : "opacity-[0.14] dark:opacity-[0.22] group-hover:opacity-[0.2] dark:group-hover:opacity-[0.3]"
                          }`}
                          style={{
                            maskImage:
                              "linear-gradient(to left, black 25%, transparent 72%)",
                            WebkitMaskImage:
                              "linear-gradient(to left, black 25%, transparent 72%)",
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
                              isSelected
                                ? "text-emerald-800 dark:text-emerald-100"
                                : "text-foreground"
                            }`}
                          >
                            {method.name}
                          </p>
                        </div>
                        <div
                          className={`relative w-5 h-5 hidden lg:flex rounded-full border-2 items-center justify-center ${
                            isSelected
                              ? "border-emerald-400"
                              : "border-border dark:border-white/15"
                          }`}
                        >
                          {isSelected && (
                            <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action */}
              <Link
                href={`/user-dashboard/FUND_ACCOUNT/deposit/${getPaymentMethodUrl(selectedMethod)}?amount=${amount}`}
              >
                <button className={`${PRIMARY_BTN} w-full py-4`}>
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>

          {/* Right Side: Sidebar Stats */}
          <div className="w-full lg:w-[380px] space-y-5">
            {/* Total Funded Card */}
            <div className={`${CARD} p-5 relative overflow-hidden group`}>
              <DollarSign className="absolute -right-4 -top-4 w-24 h-24 text-emerald-400 opacity-[0.06]" />
              <div className={`inline-flex w-fit rounded-full p-2.5 mb-3 ${GREEN_TILE}`}>
                <Wallet className={`w-5 h-5 ${ACCENT}`} />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">
                Total Funded Balance
              </p>
              <h3 className={`text-3xl font-extrabold tracking-tight ${ACCENT}`}>
                $
                {totalApproved.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </h3>
            </div>

            {/* History Section */}
            <div className={`${CARD} p-4 md:p-5 space-y-4`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className={`w-4 h-4 ${ACCENT}`} />
                  <p className="text-sm font-bold text-foreground">
                    Deposit Logs
                  </p>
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
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
                    <p className="text-xs">Loading deposit history...</p>
                  </div>
                ) : deposits.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-muted dark:bg-white/[0.06] border border-border dark:border-white/10 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <p className="text-xs">No deposits yet</p>
                  </div>
                ) : (
                  deposits.slice(0, 5).map((deposit, index) => {
                    const formattedDate = new Date(
                      deposit.createdAt,
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                    return (
                      <div
                        key={deposit._id}
                        className={`${index >= 6 ? "lg:hidden flex" : "flex"} ${TILE} px-4 py-3 cursor-pointer items-center justify-between group hover:border-emerald-400/30 transition-all`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${GREEN_TILE}`}>
                            <Wallet className={`w-4 h-4 ${ACCENT}`} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-foreground">
                              {deposit.paymentMethod} Deposit
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {formattedDate}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-black tracking-tight ${ACCENT}`}>
                            +${deposit.amount.toLocaleString()}
                          </p>
                          <div className="flex items-center justify-end gap-1">
                            {deposit.status === "approved" ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            ) : deposit.status === "pending" ? (
                              <Clock className="w-3 h-3 text-amber-500" />
                            ) : (
                              <XCircle className="w-3 h-3 text-red-500" />
                            )}
                            <p
                              className={`text-[10px] font-bold uppercase tracking-wider ${
                                deposit.status === "approved"
                                  ? "text-emerald-500"
                                  : deposit.status === "pending"
                                    ? "text-amber-500"
                                    : "text-red-500"
                              }`}
                            >
                              {deposit.status}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepositPage;