"use client";
import React, { useState, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpRight,
  ArrowRightLeft,
  ShieldCheck,
  FlaskConical,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { getGreeting } from "@/lib/utils";
import TradingReports from "@/components/user-dashboard/TradingReports";
import MarketIntel from "@/components/user-dashboard/MarketIntel";
import MostTradedMarkets from "@/components/user-dashboard/MostTradedMarkets";
import { useCurrency } from "@/contexts/CurrencyContext";

const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";
const GREEN_TILE =
  "rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center";
const ACCENT = "text-emerald-500 dark:text-emerald-400";
const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold px-5 py-2.5 transition-all shadow-lg shadow-emerald-900/30";
const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card dark:bg-white/[0.03] text-foreground text-xs font-bold px-5 py-2.5 transition-all hover:border-emerald-500/40 hover:text-emerald-500";

// Helper function to format numbers with K, M, B notation
const formatNumber = (num: number): string => {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + "B";
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

export default function UserOverviewPage() {
  const { currency, exchangeRate, loading: currencyLoading } = useCurrency();
  const [loading, setLoading] = useState(true);

  const [userData, setUserData] = useState({
    name: "Investor",
    country: "Global",
  });

  const [financialData, setFinancialData] = useState({
    accountBalance: 0,
    welcomeBonus: 0,
    totalProfits: 0,
    totalWithdrawal: 0,
    totalDeposit: 0,
  });

  const [changePercent, setChangePercent] = useState<Record<string, number>>({});

  const [tradingBalances, setTradingBalances] = useState({
    demo: 0,
    live: 0,
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userResponse = await fetch("/api/user/info");
        const userResult = await userResponse.json();

        if (userResult.success) {
          setUserData({
            name: userResult.user.username || userResult.user.fullName,
            country: userResult.user.country || "Global",
          });
        }

        const [financialResponse, balancesResponse] = await Promise.all([
          fetch("/api/user-dashboard/financial-data"),
          fetch("/api/user-dashboard/trading-balance"),
        ]);

        const financialResult = await financialResponse.json();

        if (financialResult.success) {
          setFinancialData({
            accountBalance: financialResult.financialData.accountBalance,
            welcomeBonus: financialResult.financialData.welcomeBonus,
            totalProfits: financialResult.financialData.totalProfits,
            totalWithdrawal: financialResult.financialData.totalWithdrawal,
            totalDeposit: financialResult.financialData.totalDeposit,
          });
          if (financialResult.changePercent) {
            setChangePercent(financialResult.changePercent);
          }
        }

        const balancesResult = await balancesResponse.json();

        if (balancesResult.success) {
          setTradingBalances({
            demo: balancesResult.demoTradingBalance ?? 0,
            live: balancesResult.liveTradingBalance ?? 0,
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const moneyStats = [
    {
      label: "Account Balance",
      value: financialData.accountBalance,
      icon: Wallet,
      link: "/user-dashboard/transactions",
      changePercent: changePercent.accountBalance ?? 0,
    },
    {
      label: "Demo Trading",
      value: tradingBalances.demo,
      icon: FlaskConical,
      link: "/user-dashboard/OPTIONS_TRADING/portfolio",
      changePercent: changePercent.demoTrading ?? 0,
    },
    {
      label: "Live Trading",
      value: tradingBalances.live,
      icon: Zap,
      link: "/user-dashboard/OPTIONS_TRADING/portfolio",
      changePercent: changePercent.liveTrading ?? 0,
    },
    {
      label: "Investments P/L",
      value: financialData.totalProfits,
      icon: TrendingUp,
      link: "/user-dashboard/analytics",
      changePercent: changePercent.totalProfits ?? 0,
    },
    {
      label: "Deposits",
      value: financialData.totalDeposit,
      icon: ArrowDownCircle,
      link: "/user-dashboard/transactions",
      changePercent: changePercent.totalDeposit ?? 0,
    },
    {
      label: "Withdrawals",
      value: financialData.totalWithdrawal,
      icon: ArrowUpRight,
      link: "/user-dashboard/transactions",
      changePercent: changePercent.totalWithdrawal ?? 0,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pt-4 md:pt-8 mb-5 lg:mb-0">
      {/* Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight leading-none">
            {loading ? (
              <div className="h-10 w-64 bg-muted rounded animate-pulse"></div>
            ) : (
              getGreeting(userData?.name || "User")
            )}
          </h1>
          <p className="text-sm text-muted-foreground font-medium mt-2">
            Here&apos;s your portfolio at a glance.
          </p>
        </div>
       {/* <Link
  href="/user-dashboard/invest"
  className={`bg-emerald-600 hover:bg-emerald-500 rounded-full hidden md:block px-5 py-2.5 text-sm font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl`}
>
  Start Investing
</Link> */}
      </section>


      
{/* Money Stats Grid */}
<section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
  {moneyStats.map((stat) => {
    const percentage = stat.changePercent ?? 0;
    const isPositive = percentage > 0;

    return (
      <Link
        key={stat.label}
        href={stat.link}
        className={`${CARD} p-4 rounded-2xl group hover:border-emerald-500/40 transition-all duration-300`}
      >
        {/* TOP: Label + Icon */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-muted-foreground">
            {stat.label}
          </p>

          <div className={`${GREEN_TILE} w-8 h-8 rounded-full flex items-center justify-center`}>
            <stat.icon className={`w-4 h-4 ${ACCENT}`} />
          </div>
        </div>

        {/* CENTER: Money Amount */}
        <div className="mb-2">
          {loading ? (
            <span className="block h-8 w-24 bg-muted rounded animate-pulse" />
          ) : (
            <p className="text-xl font-extrabold tracking-tight">
              ${formatNumber(stat.value)}
            </p>
          )}

          {!loading && currency !== "USD" && !currencyLoading && (
            <p className="text-[11px] font-medium text-muted-foreground mt-1">
              {formatNumber(stat.value * exchangeRate)} {currency}
            </p>
          )}
        </div>

        {/* BOTTOM: Percentage Indicator */}
        {!loading && (
          <div className="flex justify-between items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold ${
                isPositive
                  ? "text-emerald-500 bg-emerald-500/10"
                  : "text-red-500 bg-red-500/10"
              }`}
            >
              {isPositive ? "↗" : "↘"}
              {Math.abs(percentage).toFixed(1)}%
            </span>

            <span className="text-[10px] text-muted-foreground font-medium">
              vs prev week
            </span>
          </div>
        )}
      </Link>
    );
  })}
</section>


      {/* Promo / Info Row */}
      <div className="lg:flex lg:items-start grid grid-cols-1 gap-8">
       {/* Capital Protection */}
<section className="relative overflow-hidden rounded-3xl border border-emerald-400/15 bg-[linear-gradient(135deg,#040f0a_0%,#08150f_45%,#0d3326_100%)] p-6 text-white lg:flex-1 md:p-7">
  {/* soft green glow, top right */}
  <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-emerald-500/20 blur-3xl" />

  {/* image on the right end, recoloured to match our greens */}
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img
    src="/exchange.webp"
    alt=""
    aria-hidden
    onError={(e) => {
      e.currentTarget.style.display = "none";
    }}
    className="pointer-events-none absolute bottom-3 right-4 h-20 w-auto select-none object-contain sm:h-28 md:right-6 md:h-35"
    style={{
      // red → green. Tweak the hue-rotate value if your image needs a different shade
      filter:
        "hue-rotate(135deg) saturate(1.15) brightness(1.05) drop-shadow(0 0 18px rgba(16,185,129,0.35))",
    }}
  />

  <div className="relative z-10 pr-20 sm:pr-32 md:pr-40">
    {/* badge + title */}
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-300/30 bg-gradient-to-br from-emerald-500 to-emerald-800 shadow-[0_0_18px_rgba(16,185,129,0.35)]">
        <ShieldCheck className="h-5 w-5 text-white" />
      </span>
      <h2 className="text-lg font-extrabold tracking-tight">Capital Protection</h2>
    </div>

    <p className="mt-4 max-w-xl text-[13px] font-medium leading-relaxed text-white/70">
      We stand by our strategies. If a trade results in a loss of capital,
      <span className="font-bold text-white"> SECURE RISE covers it 100%</span>
      . We refund your full investment plus an additional
      <span className="font-bold text-emerald-300"> 20% compensation</span> —
      withdrawable immediately for your time.
    </p>

    <Link
      href="/user-dashboard/invest"
      className="mt-5 inline-flex items-center justify-center rounded-full border border-white/70 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:border-emerald-300 hover:bg-emerald-400/10 hover:text-emerald-100"
    >
      Start Investing
    </Link>
  </div>
</section>
      </div>

      <MostTradedMarkets />

      <MarketIntel />

      <TradingReports />
    </div>
  );
}
