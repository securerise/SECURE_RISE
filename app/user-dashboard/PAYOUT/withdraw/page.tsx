"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

import {
  ChevronDown,
  Wallet,
  ArrowUpRight,
  History,
  ShieldCheck,
  Info,
  AlertTriangle,
  Lock,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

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

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

const PRIMARY_BTN =
  "group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "text-xs font-semibold text-muted-foreground";

const CARD_TITLE =
  "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

// Types
interface CryptoAddress {
  id: string;
  crypto: {
    name: string;
    symbol: string;
    icon: string;
  };
  address: string;
}

interface WithdrawalHistory {
  id: string;
  amount: number;
  method: string;
  status: "pending" | "approved" | "rejected";
  date: string;
  destinationAddress: string;
}

interface UserData {
  accountBalance: number;
  cryptoAddresses: CryptoAddress[];
  withdrawals: WithdrawalHistory[];
}

// ─── Data & Types ─────────────────────────────────────────────────────────────

const SUPPORTED_CRYPTOS = [
  {
    name: "Bitcoin",
    symbol: "BTC",
    icon: "https://i.postimg.cc/pLhcx2Vd/bitcoin-128.png",
    address: "bc1qnw5qxtvsayve32042dkruqnrcwx32r8vw4yfmd",
  },
  {
    name: "Solana",
    symbol: "SOL",
    icon: "https://i.postimg.cc/FzHG6vnh/solana-128.png",
    address: "Cgt3agGCp4ce5SfSuixJn3N1ByizfvLcNJeeYDWJha4D",
  },
  {
    name: "Tether",
    symbol: "USDT",
    icon: "https://i.postimg.cc/nLKkcr6W/tether-128.png",
    address: "TBdVHRagTQvoZ1o38Q3Gn5wUHFWFdLWuGX",
  },
  {
    name: "Ethereum",
    symbol: "ETH",
    icon: "https://i.postimg.cc/gJNH85kG/ethereum-128.png",
    address: "0xc28938a688215b45328068A6B5204f33e3051440",
  },
  {
    name: "USD Coin",
    symbol: "USDC",
    icon: "https://i.postimg.cc/NGCx0WzT/usdc-128.png",
    address: "0xc28938a688215b45328068A6B5204f33e3051440",
  },
];

const WITHDRAW_HISTORY = [
  {
    id: "WID-882",
    amount: 500.0,
    method: "USDT",
    status: "completed",
    date: "Apr 12, 2026",
  },
  {
    id: "WID-129",
    amount: 120.0,
    method: "BTC",
    status: "pending",
    date: "Apr 14, 2026",
  },
  {
    id: "WID-119",
    amount: 350.0,
    method: "SOL",
    status: "rejected",
    date: "Apr 14, 2026",
  },
];

export default function WithdrawPage() {

  const [selectedCrypto, setSelectedCrypto] = useState(SUPPORTED_CRYPTOS[0]);
  const [amount, setAmount] = useState("");
  const [otp, setOtp] = useState("");
  const [otpExpires, setOtpExpires] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawalHistory, setWithdrawalHistory] = useState<
    WithdrawalHistory[]
  >([]);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/withdraw");
      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setUserData({
        accountBalance: data.accountBalance,
        cryptoAddresses: data.cryptoAddresses,
        withdrawals: data.withdrawals,
      });
      setWithdrawalHistory(data.withdrawals);
    } catch (error) {
      toast.error("Failed to fetch user data");
    } finally {
      setLoading(false);
    }
  };

  const getUserAddressForCrypto = (cryptoSymbol: string) => {
    if (!userData?.cryptoAddresses) return "";
    const address = userData.cryptoAddresses.find(
      (addr) => addr.crypto.symbol === cryptoSymbol,
    );
    return address?.address || "";
  };

  const handleSendOtp = async () => {
    if (!amount || parseFloat(amount) < 100) {
      toast.error("Minimum withdrawal amount is $100");
      return;
    }

    if (userData && parseFloat(amount) > userData.accountBalance) {
      toast.error("Insufficient balance");
      return;
    }

    const destinationAddress = getUserAddressForCrypto(selectedCrypto.symbol);
    if (!destinationAddress) {
      toast.error(`No ${selectedCrypto.name} address found in your profile`);
      return;
    }

    setIsSendingOtp(true);
    try {
      const response = await fetch("/api/withdraw/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          crypto: selectedCrypto,
          destinationAddress,
        }),
      });

      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success("OTP sent to your email");
        setOtpExpires(data.otpExpires);
      }
    } catch (error) {
      toast.error("Failed to send OTP");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) < 100) {
      toast.error("Minimum withdrawal amount is $100");
      return;
    }

    if (!otp || otp.length !== 4) {
      toast.error("Please enter the 4-digit OTP");
      return;
    }

    const destinationAddress = getUserAddressForCrypto(selectedCrypto.symbol);
    if (!destinationAddress) {
      toast.error(`No ${selectedCrypto.name} address found in your profile`);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          crypto: selectedCrypto,
          destinationAddress,
          otp,
          otpExpires,
        }),
      });

      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success("Withdrawal request submitted successfully");
        // Reset form
        setAmount("");
        setOtp("");
        // Refresh data
        fetchUserData();
      }
    } catch (error) {
      toast.error("Failed to submit withdrawal");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Withdraw Funds
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-muted-foreground text-sm flex items-center gap-2 whitespace-nowrap">
              <ShieldCheck className={`w-4 h-4 ${ACCENT}`} /> Secure capital
              withdrawal
            </p>
            <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Withdrawal Form */}
          <div className="flex-1 min-w-0">
            <form
              onSubmit={handleWithdraw}
              className={`${CARD} p-6 md:p-10 space-y-8`}
            >
              {/* Currency Selection */}
              <div className="space-y-1.5">
                <label className={LABEL}>Payout Currency</label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className={`w-full flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-emerald-500/10 ${TILE}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                          <img
                            src={selectedCrypto.icon}
                            alt={selectedCrypto.name}
                            className="w-5 h-5"
                          />
                        </div>
                        <span className="font-semibold text-foreground">
                          {selectedCrypto.name}
                        </span>
                        <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                          {selectedCrypto.symbol}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-[250px]">
                    {SUPPORTED_CRYPTOS.map((coin) => (
                      <DropdownMenuItem
                        key={coin.symbol}
                        onClick={() => setSelectedCrypto(coin)}
                        className="flex items-center gap-3 cursor-pointer"
                      >
                        <img
                          src={coin.icon}
                          alt={coin.name}
                          className="w-6 h-6"
                        />
                        <span className="font-semibold">{coin.name}</span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          ({coin.symbol})
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Non-Editable Address */}
              <div className="space-y-1.5">
                <label className={LABEL}>Destination Wallet Address</label>
                <div className="relative group">
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
                  <input
                    type="text"
                    readOnly
                    value={getUserAddressForCrypto(selectedCrypto.symbol)}
                    placeholder={
                      loading
                        ? "Loading..."
                        : `No ${selectedCrypto.name} address found`
                    }
                    className={`${INPUT} pl-4 pr-10 py-3 font-mono text-xs text-muted-foreground cursor-not-allowed opacity-80`}
                  />
                </div>
                <p className={`text-[11px] ${ACCENT} px-1 mt-1`}>
                  Address linked to your profile settings
                </p>
              </div>

              {/* Amount Input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className={LABEL}>Amount to Cashout</label>
                  <p className="text-xs font-medium text-muted-foreground">
                    Available:{" "}
                    <span className={`font-bold ${ACCENT}`}>
                      $
                      {loading
                        ? "Loading..."
                        : userData?.accountBalance?.toLocaleString() || "0"}
                    </span>
                  </p>
                </div>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
                    $
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`${INPUT} py-3 pl-12 pr-4 text-xl font-bold tracking-tight`}
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* OTP Section */}
              <div className="space-y-3 pt-6 border-t border-border dark:border-white/[0.07]">
                {/* Flex container for Label and Button */}
                <div className="flex items-center justify-between">
                  <label className={LABEL}>Email Authentication</label>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp}
                    className="flex cursor-pointer items-center justify-center rounded-full border border-emerald-400/30 bg-[#0d3b2e] px-5 py-1.5 text-xs font-bold text-emerald-100 transition-all hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSendingOtp ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Send OTP"
                    )}
                  </button>
                </div>

                <div className="flex">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className={`${INPUT} px-4 py-3 text-center text-lg font-bold tracking-[0.5em]`}
                    placeholder="****"
                  />
                </div>
              </div>

              <button
                disabled={isSubmitting || !amount || !otp}
                className={`${PRIMARY_BTN} py-3.5`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Request Withdrawal <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: Stats & History */}
          <div className="w-full lg:w-[400px] space-y-6">
            {/* Withdrawal Rules */}
            <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-card p-5 dark:bg-[#070908] dark:bg-[linear-gradient(180deg,rgba(245,158,11,0.09)_0%,rgba(0,0,0,0)_55%)]">
              <AlertTriangle className="absolute -right-4 -top-4 h-24 w-24 text-amber-400 opacity-[0.06]" />

              {/* Header */}
              <div className="relative z-10 mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/25">
                  <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                </div>

                <div>
                  <h3 className={CARD_TITLE}>Withdrawal Rules</h3>
                  <p className="text-xs text-muted-foreground">
                    Please review carefully before proceeding
                  </p>
                </div>
              </div>

              {/* Rules */}
              <div className="relative z-10 space-y-3">
                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Minimum Amount
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    $100.00
                  </span>
                </div>

                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Processing Fee
                  </span>
                  <span className={`text-sm font-bold ${ACCENT}`}>0%</span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3">
                  <span className="text-xs font-medium text-destructive">
                    Deposit Requirement
                  </span>
                  <span className="text-sm font-bold text-destructive">
                    Required
                  </span>
                </div>

                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Timeframe
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    0-24 Hours
                  </span>
                </div>
              </div>
            </div>

            {/* Withdrawal Logs */}
            <div className={`${CARD} p-5 space-y-4`}>
              <div className="flex items-center justify-between">
                <h3 className={CARD_TITLE}>
                  <History className={`w-4 h-4 ${ACCENT}`} /> Withdrawal Logs
                </h3>
                {withdrawalHistory.length > 4 && (
                  <Link
                    href="/user-dashboard/transactions"
                    className={`text-sm font-semibold ${ACCENT} hover:underline`}
                  >
                    View all
                  </Link>
                )}
              </div>

              <div className="space-y-2">
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className={`w-6 h-6 animate-spin mx-auto mb-2 ${ACCENT}`} />
                    <p className="text-xs">Loading withdrawal history...</p>
                  </div>
                ) : withdrawalHistory.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${TILE}`}>
                      <Wallet className={`w-5 h-5 ${ACCENT}`} />
                    </div>
                    <p className="text-xs">No withdrawals yet</p>
                  </div>
                ) : (
                  withdrawalHistory.slice(0, 20).map((log, index) => (
                    <div
                      key={log.id}
                      className={`${index >= 2 ? 'lg:hidden flex' : 'flex'} ${TILE} px-4 py-3 cursor-pointer items-center justify-between group hover:border-emerald-400/30 transition-all`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                          <Wallet className={`w-4 h-4 ${ACCENT}`} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {log.method} Payout
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {log.date}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold tracking-tight text-foreground">
                          -${log.amount.toLocaleString()}
                        </p>
                        <div className="flex items-center justify-end gap-1">
                          {log.status === "approved" ? (
                            <CheckCircle2 className={`w-3 h-3 ${ACCENT}`} />
                          ) : log.status === "pending" ? (
                            <Clock className="w-3 h-3 text-amber-500" />
                          ) : (
                            <XCircle className="w-3 h-3 text-red-500" />
                          )}
                          <p
                            className={`text-[10px] font-bold uppercase ${log.status === "approved"
                                ? ACCENT
                                : log.status === "pending"
                                  ? "text-amber-500"
                                  : "text-red-500"
                              }`}
                          >
                            {log.status}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}