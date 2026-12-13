"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Coins,
  Gift,
  ArrowRightLeft,
  Flame,
  Trophy,
  Wallet,
  Send,
  CheckCircle2,
  Zap,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  User,
  FileText,
  CreditCard,
  ShoppingBag,
  TrendingUp,
  Calculator,
  AlertTriangle,
  Clock,
  Star,
  Users,
  Link as LinkIcon,
  UserPlus,
  Search,
  BarChart2,
  Target,
  RefreshCw,
  ChevronRight,
  Scale,
  Building2,
  Landmark,
  Bot,
} from "lucide-react";
import GiveAway from "@/components/landing-page/GiveAway";
import Header from "@/components/landing-page/Header";
import ThemeAndScroll from "@/components/landing-page/ThemeAndScroll";
import CookieConsent from "@/components/landing-page/CookieConsent";
import Footer from "@/components/landing-page/Footer";
import Link from "next/link";

const sections = [
  { id: "welcome", title: "Welcome to Secure Rise", icon: TrendingUp },
  { id: "payment-methods", title: "Payment Methods", icon: Wallet },
  { id: "xp-rewards", title: "XP & Rewards System", icon: Coins },
  { id: "gift-member", title: "Gift Member", icon: Gift },
  { id: "affiliate-network", title: "Affiliate Network", icon: Users },
  { id: "withdraw", title: "Withdraw Funds", icon: ArrowUpRight },
  { id: "achievements", title: "Achievements", icon: Trophy },
  { id: "daily-streak", title: "Daily Streak", icon: Flame },
  { id: "kyc", title: "KYC Verification", icon: ShieldCheck },
  { id: "deposit", title: "Deposit Funds", icon: CreditCard },
  { id: "gift-card", title: "Gift Card Deposit", icon: ShoppingBag },
  { id: "investment", title: "Investment Plans", icon: TrendingUp },
  { id: "broker-bot", title: "Broker Account & SR Bot", icon: Bot },
  { id: "analytics", title: "Performance Analytics", icon: BarChart2 },
];

export default function LearnMorePage() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string>("welcome");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el && scrollY >= el.offsetTop && scrollY < el.offsetTop + el.offsetHeight) {
          setActiveSection(section.id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setActiveSection(id);
    setSidebarOpen(false);
  };

  const activeIndex = sections.findIndex((s) => s.id === activeSection);

  return (
    <main className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col">
      <GiveAway />
      <Header />

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative h-[30vh] min-h-[400px] w-full flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/BANNER_IMG/banner2.jfif')",
          }}
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/90" />

        {/* Subtle grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 text-center text-white px-4 max-w-3xl mx-auto mt-20">
          {/* Eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/6 backdrop-blur-sm px-4 py-1.5 mb-6"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
              Platform Guide
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="text-2xl md:text-4xl font-black uppercase  tracking-tighter mb-5 text-white leading-none"
          >
            Learn{" "}
            <span className="text-emerald-600 dark:text-emerald-400">More</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="text-sm md:text-base font-light tracking-wide text-white/60 max-w-lg mx-auto leading-relaxed"
          >
            Comprehensive guide to all Secure Rise platform features, rewards, and investment opportunities.
          </motion.p>

          {/* Progress bar — sections overview */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-1.5 mt-8"
          >
            {sections.map((s, i) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                aria-label={s.title}
                className={`h-[3px] rounded-full transition-all duration-300 ${
                  s.id === activeSection
                    ? "bg-emerald-600 w-8"
                    : i < activeIndex
                    ? "bg-emerald-500/40 w-4"
                    : "bg-white/20 w-4"
                }`}
              />
            ))}
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
        >
          <span className="text-[9px] uppercase tracking-[0.25em] text-white/35 font-medium">
            Scroll
          </span>
          <div className="w-[1px] h-7 bg-gradient-to-b from-white/35 to-transparent" />
        </motion.div>
      </section>

      {/* ── Body ──────────────────────────────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-4 lg:px-8 pb-24 pt-12 flex flex-col lg:flex-row gap-10 w-full">

        {/* ── Sidebar (desktop) ── */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-32 space-y-1.5">
            {/* Header label */}
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 mb-5 px-1">
              Sections
            </p>

            {sections.map((item, i) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className={`group w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-6 h-6 rounded-md text-xs font-mono shrink-0 transition-colors ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "bg-secondary text-muted-foreground group-hover:bg-emerald-500/10 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="leading-tight">{item.title}</span>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-60" />}
                </button>
              );
            })}

            {/* Reading progress */}
            <div className="mt-6 px-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] uppercase tracking-widest text-muted-foreground font-medium">
                  Progress
                </span>
                <span className="text-[9px] font-mono text-muted-foreground">
                  {activeIndex + 1}/{sections.length}
                </span>
              </div>
              <div className="h-[3px] bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                  style={{ width: `${((activeIndex + 1) / sections.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* ── Mobile sticky nav ── */}
        <div className="lg:hidden sticky top-[80px] z-30 -mx-4 px-4 py-3 bg-background/90 backdrop-blur-md border-b border-border">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                    activeSection === s.id
                      ? "bg-emerald-600 text-white"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {s.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex-1 min-w-0 space-y-6" id="learn-more-content">
          {/* Welcome to Secure Rise Section */}
          <motion.div
            id="welcome"
            className="scroll-mt-32 bg-gradient-to-br from-emerald-500/10 via-card to-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                01
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Welcome to Secure Rise</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                Secure Rise is a premier trading and investment platform that connects your capital with skilled professional traders. Our platform offers institutional-grade trading infrastructure, advanced AI technology, and comprehensive risk protection to help you grow your wealth safely and efficiently.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Core Features
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Professional Trading:</strong> Your funds are managed by expert traders using MT4, MT5, cTrader, and other top platforms</li>
                  <li><strong>10% Average Daily ROI:</strong> Consistent daily returns on your investments</li>
                  <li><strong>256-bit AES Encryption:</strong> Military-grade security for all transactions and data</li>
                  <li><strong>Full Capital Refund:</strong> If capital is lost, we refund 100% + 20% compensation</li>
                  <li><strong>Instant $20 Bonus:</strong> Welcome bonus credited upon first investment payout</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  How It Works
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Create Account:</strong> Sign up and claim your $20 welcome bonus</li>
                  <li><strong>Add Capital:</strong> Fund your account using cryptocurrency, gift cards, or bank transfer via Paystack</li>
                  <li><strong>Choose Plan:</strong> Select from 6 investment tiers ($100 to $10,000+)</li>
                  <li><strong>Professional Trading:</strong> Our experts trade on your behalf</li>
                  <li><strong>Daily Accumulation:</strong> Receive daily ROI payouts for 14 days</li>
                  <li><strong>Easy Withdrawals:</strong> Cash out your earnings anytime</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Platform Statistics
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>$20M+ Rewards Paid:</strong> Total rewards distributed to users</li>
                  <li><strong>83,000+ Traders:</strong> Active traders on the platform</li>
                  <li><strong>160+ Countries:</strong> Global presence and reach</li>
                  <li><strong>160,000+ Community:</strong> Growing community of investors</li>
                  <li><strong>24/7 Support:</strong> Round-the-clock customer assistance</li>
                  <li><strong>&lt; 60s Response:</strong> Average response time for support</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-green-400" />
                  Supported Trading Platforms
                </h3>
                <p className="text-xs text-muted-foreground">
                  We trade on the most reputable platforms including MT4, MT5, cTrader, Match-Trader, Ethereum, Exness, Tether, Bitcoin, Solana, Trade Locker, and Meme Coins. This diversified approach ensures maximum profit opportunities across various markets.
                </p>
              </div>
            </div>
            </motion.div>

          {/* Payment Methods Section */}
          <motion.div
            id="payment-methods"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                02
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Payment Methods</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                Secure Rise offers multiple convenient payment methods to fund your account. Choose from cryptocurrency deposits, gift card exchanges, or bank transfer via Paystack. All payment methods are secure, fast, and designed to get you trading quickly.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  Cryptocurrency Deposit
                </h3>
                <p className="text-xs text-muted-foreground">
                  Deposit directly using major cryptocurrencies including USDT (Tether), Bitcoin (BTC), Ethereum (ETH), and Solana (SOL). Crypto deposits are processed quickly and credited to your account once confirmed on the blockchain.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Supported Coins:</strong> USDT, BTC, ETH, SOL, and more</li>
                  <li><strong>Fast Processing:</strong> Deposits credited after blockchain confirmation</li>
                  <li><strong>Secure:</strong> All transactions encrypted and verified</li>
                  <li><strong>Low Fees:</strong> Minimal network transaction fees</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-purple-400" />
                  Gift Card Exchange
                </h3>
                <p className="text-xs text-muted-foreground">
                  Convert your gift cards into account balance. We accept gift cards from major retailers including Amazon, iTunes, Google Play, Steam, and more. Gift cards are exchanged at competitive rates and credited instantly after verification.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Accepted Cards:</strong> Amazon, iTunes, Google Play, Steam, Visa, Mastercard, and more</li>
                  <li><strong>Instant Verification:</strong> Cards verified and credited quickly</li>
                  <li><strong>Competitive Rates:</strong> Best exchange rates in the market</li>
                  <li><strong>Global Support:</strong> Cards from multiple countries accepted</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-emerald-400" />
                  Bank Transfer via Paystack
                </h3>
                <p className="text-xs text-muted-foreground">
                  Fund your account using bank transfer through Paystack, Nigeria's leading payment gateway. Paystack provides secure, instant bank transfers with real-time conversion from NGN to USD at competitive exchange rates.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Instant Processing:</strong> Bank transfers processed and credited in real-time</li>
                  <li><strong>NGN to USD Conversion:</strong> Automatic conversion at current exchange rates</li>
                  <li><strong>Secure Gateway:</strong> Paystack's bank-grade security protects your transactions</li>
                  <li><strong>Multiple Banks:</strong> Supports all major Nigerian banks</li>
                  <li><strong>Card Payment:</strong> Also supports debit/credit card payments via Paystack</li>
                  <li><strong>Transaction Tracking:</strong> Full transaction history and status updates</li>
                </ul>
                <div className="bg-background/50 p-3 rounded-lg mt-2">
                  <p className="text-[9px] text-muted-foreground">
                    <strong>How it works:</strong> Select Paystack as your payment method, enter the amount in NGN or USD, complete the bank transfer or card payment, and your account is credited instantly after successful payment confirmation.
                  </p>
                </div>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Payment Security
                </h3>
                <p className="text-xs text-muted-foreground">
                  All payment methods are secured with industry-standard encryption and fraud protection. Your financial information is never stored on our servers, and all transactions are monitored for suspicious activity.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>256-bit SSL Encryption:</strong> All data encrypted in transit</li>
                  <li><strong>PCI DSS Compliant:</strong> Payment card industry standards</li>
                  <li><strong>Fraud Detection:</strong> Real-time transaction monitoring</li>
                  <li><strong>Secure Storage:</strong> No sensitive payment data stored on our servers</li>
                </ul>
              </div>
            </div>
          </motion.div>

          {/* XP & Rewards System Section */}
          <motion.div
            id="xp-rewards"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                03
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Coins className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">XP & Rewards System</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Secure Rise XP & Rewards System allows you to earn Experience Points (XP) through daily engagement and platform milestones. Convert your XP into USDT at any time to grow your trading capital. This comprehensive guide explains all ways to earn XP and how to maximize your rewards.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  Daily Streak System
                </h3>
                <p className="text-xs text-muted-foreground">
                  Log in daily to claim <strong>+100 XP</strong> each day. XP is awarded per calendar day (not 24-hour period). Track your streak through the monthly calendar view.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>+100 XP</strong> per day claimed</li>
                  <li>XP automatically added to Daily XP Balance</li>
                  <li>Track: Current streak, Longest streak, Total completed days</li>
                  <li><strong>Streak resets</strong> if you miss a day</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-2">
                  <strong>Day Status Types:</strong> ✅ Completed (Green), 🟡 Today (Yellow), ❌ Missed (Red), 🔒 Upcoming (Gray)
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  Achievements System
                </h3>
                <p className="text-xs text-muted-foreground">
                  Unlock achievements by completing specific milestones. Each achievement grants XP based on rarity.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  <div className="bg-background/50 p-3 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-indigo-400 mb-1">Welcome (Indigo)</p>
                    <p className="text-[9px] text-muted-foreground">Welcome Bonus (50 XP), Crypto Starter (75 XP), Crypto Master (300 XP), Verify KYC (200 XP)</p>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-violet-400 mb-1">ROI (Violet)</p>
                    <p className="text-[9px] text-muted-foreground">First ROI (100 XP), Profit Master (400 XP), Profit Legend (1,200 XP)</p>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-blue-400 mb-1">Deposits (Blue)</p>
                    <p className="text-[9px] text-muted-foreground">First Deposit (100 XP), Grand Depositor (500 XP), Whale Status (1,000 XP)</p>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-green-400 mb-1">Investments (Green)</p>
                    <p className="text-[9px] text-muted-foreground">First Investment (100 XP), Power Investor (500 XP), Market Titan (1,000 XP)</p>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-orange-400 mb-1">Withdrawals (Orange)</p>
                    <p className="text-[9px] text-muted-foreground">First Cash Out (100 XP), Grand Exit (500 XP), Big Liquidator (1,000 XP)</p>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-pink-400 mb-1">Gifts (Pink)</p>
                    <p className="text-[9px] text-muted-foreground">First Gift (75 XP), Big Heart (300 XP), Legendary Giver (1,500 XP)</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  <strong>Rarity Levels:</strong> Common (50-150 XP), Rare (150-400 XP), Epic (400-750 XP), Legendary (750-1,500 XP)
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-sky-400" />
                  XP Redemption System
                </h3>
                <p className="text-xs text-muted-foreground">
                  Convert both Daily XP and Achievement XP into USDT. The conversion rate is uniform across all XP types.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Conversion Rate:</strong> 50 XP = 1 USDT ($0.02 per XP)</li>
                  <li><strong>No minimum threshold</strong> - Redeem any amount</li>
                  <li><strong>Instant settlement</strong> - USDT added immediately</li>
                  <li><strong>Example:</strong> 100 XP = $2.00 USDT, 1,000 XP = $20.00 USDT, 10,000 XP = $200.00 USDT</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Gift className="w-4 h-4 text-pink-400" />
                  Gifting System
                </h3>
                <p className="text-xs text-muted-foreground">
                  Send gifts (money) to other users and earn rewards. The sender earns a <strong>5% commission</strong> on every gift sent.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>5% Commission:</strong> Earn 5% of gifted amount back as reward</li>
                  <li><strong>Example:</strong> Send $100 → Earn +$5.00 commission</li>
                  <li><strong>Balance Impact:</strong> Gift amount deducted, commission added back</li>
                  <li><strong>No fees:</strong> Transfers are free, full amount reaches recipient</li>
                  <li><strong>Instant processing:</strong> Gifts sent immediately</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  XP Earning Summary
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Daily Streak:</strong> 100 XP/day × 365 days = 36,500 XP/year</li>
                  <li><strong>Welcome Achievements:</strong> Up to 725 XP</li>
                  <li><strong>ROI Achievements:</strong> Up to 2,700 XP</li>
                  <li><strong>Deposit Achievements:</strong> Up to 2,300 XP</li>
                  <li><strong>Investment Achievements:</strong> Up to 2,300 XP</li>
                  <li><strong>Withdrawal Achievements:</strong> Up to 2,300 XP</li>
                  <li><strong>Gift Achievements:</strong> Up to 3,625 XP</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-2">
                  <strong>Total Maximum XP:</strong> ~17,450 XP (achievements only) = $349.00 USDT + Daily streak value
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Strategy Tips
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Never miss a daily claim - 100 XP/day adds up fast</li>
                  <li>Focus on high-XP achievements - Legendary achievements give 1,500 XP</li>
                  <li>Gift strategically - Earn 5% commission while helping others</li>
                  <li>Convert XP regularly - No minimum, redeem anytime</li>
                  <li>Track your progress - Use achievements page to see completion %</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* Gift Member Section */}
          <motion.div
            id="gift-member"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                04
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Gift Member</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Gift Transfer feature allows you to send USDT directly to other members of the Secure Rise platform. This is a great way to help fellow traders scale their portfolios, support friends, or participate in community initiatives. Plus, you earn rewards for every gift you send!
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Send className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  How to Send a Gift
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Navigate to the Gift Member page from your dashboard</li>
                  <li>Search for the recipient by their username or email</li>
                  <li>Select the user from the search results</li>
                  <li>Enter the amount you wish to send</li>
                  <li>Review the transfer details including your commission</li>
                  <li>Confirm the transfer to send the gift instantly</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  5% Commission Reward
                </h3>
                <p className="text-xs text-muted-foreground">
                  For every gift you send, you earn a 5% commission on the amount sent. This commission is credited back to your account instantly. For example, if you send $100 to another user, you receive $5 back as a reward. This incentivizes community engagement and helps you grow your balance while supporting others.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-green-400" />
                  Balance Requirements
                </h3>
                <p className="text-xs text-muted-foreground">
                  You can only send gifts from your available account balance. The system will check your balance before allowing a transfer. Your available balance is displayed on the Gift Member page, along with your total earnings from gift commissions.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  Important Notes
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Irreversible Transfers:</strong> All gift transfers are final and cannot be reversed. Ensure recipient details are correct before confirming.</li>
                  <li><strong>No Fees:</strong> There are no transaction fees for sending gifts. The full amount reaches the recipient.</li>
                  <li><strong>Instant Delivery:</strong> Gifts are delivered instantly to the recipient's account balance.</li>
                  <li><strong>Transaction History:</strong> All gift transactions are logged and can be viewed in your transaction history.</li>
                  <li><strong>Search Privacy:</strong> You can only search for users by their registered email or username on the platform.</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* Referral/Affiliate Network Section */}
          <motion.div
            id="affiliate-network"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                05
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Affiliate Network</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Affiliate Network allows you to earn commissions by referring new users to Secure Rise. Share your unique referral link and earn a percentage of your referrals' deposits. Build a multi-level network and maximize your earning potential through our tiered commission structure.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-blue-400" />
                  Your Referral Link
                </h3>
                <p className="text-xs text-muted-foreground">
                  Each user receives a unique referral link that can be shared with friends, family, and on social media. When someone registers using your link, they become part of your referral network.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Navigate to the Affiliate Network page from your dashboard</li>
                  <li>Copy your unique referral link with one click</li>
                  <li>Share the link via email, social media, or messaging apps</li>
                  <li>Track your referrals and earnings in real-time</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Commission Structure
                </h3>
                <p className="text-xs text-muted-foreground">
                  Our tiered commission system rewards you for building a deep network. Earn commissions across three levels of referrals.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Level 1 (Direct Referrals):</strong> 10% commission on deposits</li>
                  <li><strong>Level 2 (Indirect Network):</strong> 5% commission on sub-referrals' deposits</li>
                  <li><strong>Level 3 (Extended Network):</strong> 2% commission on third-level deposits</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-2">
                  <strong>Example:</strong> If your Level 1 referral deposits $1,000, you earn $100. If their referral (Level 2) deposits $500, you earn $25. Commissions are settled instantly upon partner deposit confirmation.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-purple-400" />
                  Network Directory
                </h3>
                <p className="text-xs text-muted-foreground">
                  Track all your referrals in one place. View their status, earnings, and join dates. Search and filter your network to monitor performance.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Total Referrals:</strong> View total number of users in your network</li>
                  <li><strong>Active Referrals:</strong> See how many are currently active</li>
                  <li><strong>Net Bonuses:</strong> Track total commissions earned from referrals</li>
                  <li><strong>Partner Status:</strong> Monitor each referral's activity level</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Benefits of Referring
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Passive Income:</strong> Earn commissions on your referrals' deposits</li>
                  <li><strong>Multi-Level Earnings:</strong> Build a network that pays across 3 levels</li>
                  <li><strong>Instant Settlement:</strong> Commissions credited immediately</li>
                  <li><strong>No Limits:</strong> Unlimited referral potential</li>
                  <li><strong>Community Growth:</strong> Help others discover Secure Rise</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* Withdraw Section */}
          <motion.div
            id="withdraw"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                06
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Withdraw Funds</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Withdrawal feature allows you to cash out your earnings securely to your linked cryptocurrency wallets. We support multiple cryptocurrencies including Bitcoin, Ethereum, Solana, USDT, and USDC. All withdrawals are processed with security measures to protect your funds.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-green-400" />
                  Supported Cryptocurrencies
                </h3>
                <p className="text-xs text-muted-foreground">
                  We support withdrawals to Bitcoin (BTC), Ethereum (ETH), Solana (SOL), Tether (USDT), and USD Coin (USDC). You must have your crypto wallet addresses linked to your profile before withdrawing.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  Withdrawal Rules
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Minimum Amount:</strong> The minimum withdrawal amount is $100.</li>
                  <li><strong>Processing Fee:</strong> 0% - we don't charge any withdrawal fees.</li>
                  <li><strong>Deposit Requirement:</strong> You must have made at least one deposit before withdrawing.</li>
                  <li><strong>Processing Time:</strong> Withdrawals are processed within 0-24 hours.</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Security & Authentication
                </h3>
                <p className="text-xs text-muted-foreground">
                  All withdrawals require email OTP authentication for security. You must send an OTP to your registered email before confirming a withdrawal. The destination wallet address is pulled from your profile settings and cannot be modified during withdrawal.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  How to Withdraw
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Navigate to the Withdraw page from your dashboard</li>
                  <li>Select your payout cryptocurrency</li>
                  <li>Enter the amount you wish to withdraw (minimum $100)</li>
                  <li>Click "Send OTP" to receive a verification code via email</li>
                  <li>Enter the 4-digit OTP code</li>
                  <li>Confirm the withdrawal request</li>
                  <li>Track your withdrawal status in the withdrawal logs</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* Achievements Section */}
          <motion.div
            id="achievements"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                07
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Trophy className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Achievements</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Achievements system rewards you for your activity on the platform. Complete various milestones to unlock achievements and earn XP. Achievements are organized into categories and have different rarity levels, with higher rarity achievements granting more XP.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Achievement Categories
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Welcome:</strong> Initial setup tasks like claiming welcome bonus and connecting crypto addresses</li>
                  <li><strong>ROI:</strong> Profit milestones from your investment returns</li>
                  <li><strong>Deposits:</strong> Deposit amount and frequency milestones</li>
                  <li><strong>Investments:</strong> Investment amount and portfolio building milestones</li>
                  <li><strong>Withdrawals:</strong> Withdrawal amount and frequency milestones</li>
                  <li><strong>Gifts:</strong> Sending and receiving gift milestones</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  Rarity Levels
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Common:</strong> Basic achievements (50-150 XP)</li>
                  <li><strong>Rare:</strong> Intermediate milestones (150-400 XP)</li>
                  <li><strong>Epic:</strong> Advanced achievements (400-750 XP)</li>
                  <li><strong>Legendary:</strong> Elite milestones (750-1500 XP)</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  How It Works
                </h3>
                <p className="text-xs text-muted-foreground">
                  Achievements unlock automatically when you complete the required actions. The system checks for new achievements when you visit the Achievements page. Once unlocked, you can view your progress and see which achievements are still available. All XP earned from achievements can be redeemed for USDT.
                </p>
              </div>
            </div>
            </motion.div>

          {/* Daily Streak Section */}
          <motion.div
            id="daily-streak"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                08
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Flame className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Daily Streak</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Daily Streak feature rewards you for consistent platform engagement. Log in every day to claim 100 XP and build your streak. The longer your streak, the more XP you accumulate. Your streak progress is tracked in a calendar view, showing completed, missed, and upcoming days.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Coins className="w-4 h-4 text-yellow-400" />
                  XP Rewards
                </h3>
                <p className="text-xs text-muted-foreground">
                  You earn 100 XP for each day you successfully claim your daily streak. This XP accumulates in your Daily Streak XP pool, which can be redeemed for USDT at any time through the XP Redemption page.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  Streak Tracking
                </h3>
                <p className="text-xs text-muted-foreground">
                  The calendar view shows your entire month with color-coded days: green for completed, red for missed, yellow for today (claimable), and gray for upcoming. Your current streak and longest streak are displayed at the top of the page.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  Important Rules
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>One Claim Per Day:</strong> You can only claim XP once per calendar day.</li>
                  <li><strong>Streak Reset:</strong> Missing a day resets your current streak to 0.</li>
                  <li><strong>No Backdating:</strong> You cannot claim XP for missed days.</li>
                  <li><strong>Timezone:</strong> Claims are based on your local timezone.</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  How to Claim
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Navigate to the Daily Streak page from your dashboard</li>
                  <li>Find today's date highlighted in yellow on the calendar</li>
                  <li>Click on today's day card to claim your +100 XP</li>
                  <li>Your streak will update automatically</li>
                  <li>Return daily to maintain and grow your streak</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* KYC Section */}
          <motion.div
            id="kyc"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                09
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">KYC Verification</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                KYC (Know Your Customer) verification is required to access certain platform features and increase withdrawal limits. The verification process involves submitting personal information and government-issued ID documents for review by our compliance team.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-400" />
                  Verification Steps
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Step 1 - Personal Information:</strong> Enter your full name, date of birth, nationality, and address details</li>
                  <li><strong>Step 2 - ID Verification:</strong> Select document type, enter ID number, and upload front/back images</li>
                  <li><strong>Step 3 - Review:</strong> Review all information before submission</li>
                  <li><strong>Step 4 - Status:</strong> Track your verification status and timeline</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <FileText className="w-4 h-4 text-green-400" />
                  Accepted Documents
                </h3>
                <p className="text-xs text-muted-foreground">
                  We accept National ID Cards, International Passports, Driver's Licenses, and Residence Permits. Documents must be clear, not expired, and show all four corners. Blurry or cropped images will be rejected.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  Processing Timeline
                </h3>
                <p className="text-xs text-muted-foreground">
                  KYC verification typically takes 24-48 hours to process. You can track your status on the KYC page. Statuses include: Pending Review, Under Review, Approved, or Rejected (with reason).
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  Benefits of Verification
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Unlock higher withdrawal limits</li>
                  <li>Access to all platform features</li>
                  <li>Increased trust and credibility</li>
                  <li>Faster withdrawal processing</li>
                  <li>Unlock the "Verify KYC" achievement (200 XP)</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* Deposit Section */}
          <motion.div
            id="deposit"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                10
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Deposit Funds</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Deposit feature allows you to fund your account balance using various cryptocurrencies. Simply enter the amount you wish to deposit, select your preferred cryptocurrency, and proceed to checkout to receive payment instructions. Deposits are credited to your account after confirmation.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-green-400" />
                  Supported Cryptocurrencies
                </h3>
                <p className="text-xs text-muted-foreground">
                  We support USDT-TRC20, Bitcoin, Ethereum, Solana, Dogecoin, Cardano, XRP, USDC ERC20, Litecoin, and BNB BEP20. Choose the cryptocurrency that works best for you.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  How to Deposit
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Navigate to the Fund Balance page from your dashboard</li>
                  <li>Enter the amount you wish to deposit (in USD)</li>
                  <li>Select your preferred cryptocurrency from the dropdown</li>
                  <li>Click "Proceed to Checkout" to view payment details</li>
                  <li>Send the cryptocurrency to the provided wallet address</li>
                  <li>Wait for blockchain confirmation (typically 10-60 minutes)</li>
                  <li>Your balance will be credited automatically</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Security & Processing
                </h3>
                <p className="text-xs text-muted-foreground">
                  All deposits are processed securely through our multi-chain deposit system. Each deposit generates a unique transaction ID for tracking. Deposit history is available on the page for your reference.
                </p>
              </div>
            </div>
            </motion.div>

          {/* Gift Card Section */}
          <motion.div
            id="gift-card"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                11
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <ShoppingBag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Gift Card Deposit</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Gift Card Deposit feature allows you to convert physical or digital gift cards into account balance. We accept gift cards from major retailers including Apple, Xbox, Amazon, Steam, Razer Gold, and Google Play. Simply follow the 5-step verification process to submit your gift card.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-pink-400" />
                  Supported Gift Cards
                </h3>
                <p className="text-xs text-muted-foreground">
                  We accept Apple, Xbox, Amazon, Steam, Razer Gold, and Google Play gift cards. Each card type may have different regional availability and currency support.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  5-Step Submission Process
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Step 1 - Card Type:</strong> Select your gift card brand (Apple, Xbox, Amazon, etc.)</li>
                  <li><strong>Step 2 - Country:</strong> Select the card's region/country for currency conversion</li>
                  <li><strong>Step 3 - Amount:</strong> Enter the exact denomination printed on the card</li>
                  <li><strong>Step 4 - Upload:</strong> Upload a clear image of the gift card showing the full card and code</li>
                  <li><strong>Step 5 - Code:</strong> Enter the gift card code exactly as shown on the card</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  Image Requirements
                </h3>
                <p className="text-xs text-muted-foreground">
                  Gift card images must be clear, show the full card, have the code visible, and not be blurry or cropped. Good lighting is essential for verification. Images that don't meet these requirements will be rejected.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  Processing Timeline
                </h3>
                <p className="text-xs text-muted-foreground">
                  Gift card submissions go through a verification process. Statuses include: Pending Review, Processing, Approved, or Rejected. Approved cards are credited to your balance at the card's face value.
                </p>
              </div>
            </div>
            </motion.div>

          {/* Investment Section */}
          <motion.div
            id="investment"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                12
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Investment Plans</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                Our Investment Plans offer a straightforward way to grow your wealth with a daily ROI that scales with your plan tier — from 40% up to 100%. Choose from 7 different plan tiers based on your investment amount. All plans run for 14 days with daily ROI payouts credited to your account balance.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-cyan-400" />
                  Investment Calculator
                </h3>
                <p className="text-xs text-muted-foreground">
                  Use our built-in investment calculator to estimate your returns. Adjust the investment amount and duration (1-30 days) to see projected daily earnings, total profit, and total return. The calculator applies the tiered daily ROI rate (40%–100%) for accurate projections.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Plan Tiers
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Starter Rise ($300-499 · 40%):</strong> Basic plan with daily ROI payouts and email support</li>
                  <li><strong>Basic Growth ($500-799 · 50%):</strong> Priority support and growth dashboard</li>
                  <li><strong>Pro Trader ($800-999 · 60%):</strong> 24/7 support, advanced analytics, and fast withdrawals</li>
                  <li><strong>Advanced Wealth ($1000-1999 · 70%):</strong> AI trading bot, dedicated manager, and instant withdrawals</li>
                  <li><strong>Master Trader ($2000-4999 · 80%):</strong> Custom risk configurations and priority support</li>
                  <li><strong>Elite Investor ($5000-9999 · 90%):</strong> Copy trading, VIP support, bonus rewards</li>
                  <li><strong>Secure Partner ($10000+ · 100%):</strong> Funded account access, personal broker, corporate benefits</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  How It Works
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Navigate to the Investment Plans page from your dashboard</li>
                  <li>Review the available plans and their perks</li>
                  <li>Select a plan that matches your investment amount</li>
                  <li>Click "Invest Now" to open the investment modal</li>
                  <li>Enter your investment amount (must meet plan minimum)</li>
                  <li>Confirm the investment to activate the plan</li>
                  <li>Receive daily ROI payouts for 14 days</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Investment Security
                </h3>
                <p className="text-xs text-muted-foreground">
                  All investments are insured and secured. Plans activate immediately after deposit. You can track your active investments and ROI history in your transactions page.
                </p>
              </div>
            </div>
            </motion.div>

          {/* Broker Account & SR Bot Section */}
          <motion.div
            id="broker-bot"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                13
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <Bot className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Broker Account & SR Trading Bot</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                Secure Rise gives you two ways to grow your money: invest in a plan and earn daily ROI payouts every 24 hours, or fund your own broker account and let the SR Trading Bot trade it automatically. The bot does the trading — you just watch.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-400" />
                  Broker Accounts
                </h3>
                <p className="text-xs text-muted-foreground">
                  You can link and fund your own broker account directly from your dashboard. Trading is executed on synthetic volatility instruments — currently Volatility 100, with additional instruments being added soon. Your trading capital stays in your broker account under your control.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Bot className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  SR Trading Bot
                </h3>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Trades your funded broker account automatically — no manual BUY or SELL tickets</li>
                  <li>Monitors the market, places orders and manages positions around the clock</li>
                  <li>Every quote, decision, order and fill is recorded in a transparent activity log</li>
                  <li>You set the risk limits: Stop Loss, Take Profit, daily loss limit and max positions</li>
                  <li>Pause or stop the bot at any time — it cannot go beyond what you approve</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Free Demo, Forever
                </h3>
                <p className="text-xs text-muted-foreground">
                  Try the SR Trading Bot on a demo account with virtual funds before risking real money. The demo is free forever — no card required, no expiry.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Gift className="w-4 h-4 text-pink-400" />
                  Bot Bonus on Investments
                </h3>
                <p className="text-xs text-muted-foreground">
                  Investments of $500 and above include a free SR Trading Bot bonus (30 to 180 days depending on your plan tier). The bonus activates when you fund your broker account, on top of your daily ROI payouts.
                </p>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  Daily ROI Investing
                </h3>
                <p className="text-xs text-muted-foreground">
                  Prefer a hands-off option? Invest in a plan and earn daily ROI credited to your account every 24 hours for the full 14-day duration — no broker account or trading required.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Analytics/Performance Section */}
          <motion.div
            id="analytics"
            className="scroll-mt-32 bg-card border border-border rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4 px-5 py-3 lg:py-5 border-b border-border bg-secondary/30">
              <span className="text-[10px] font-mono font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-widest leading-none">
                14
              </span>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10">
                <BarChart2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-base font-bold tracking-tight text-foreground">Performance Analytics</h3>
            </div>
            <div className="p-5 lg:p-6 space-y-4 text-sm leading-relaxed">
              <p>
                The Performance Analytics dashboard provides comprehensive insights into your trading performance, portfolio growth, and investment metrics. Track your progress over different time ranges and make data-driven decisions to optimize your investment strategy.
              </p>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-green-400" />
                  Overview Statistics
                </h3>
                <p className="text-xs text-muted-foreground">
                  Key performance metrics displayed at a glance for quick assessment of your portfolio health.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Total Portfolio Value:</strong> Combined value of all investments and balance</li>
                  <li><strong>Total Profits:</strong> Cumulative earnings from all investments</li>
                  <li><strong>Total ROI:</strong> Overall return on investment percentage</li>
                  <li><strong>Total Deposits:</strong> Sum of all deposits made to your account</li>
                  <li><strong>Total Withdrawals:</strong> Sum of all withdrawals from your account</li>
                  <li><strong>Active Plans:</strong> Number of currently active investment plans</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-blue-400" />
                  Daily Profit Chart
                </h3>
                <p className="text-xs text-muted-foreground">
                  Visual representation of your daily profits over the selected time range. The bar chart shows profit trends and helps identify patterns in your investment performance.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Time Range Selection:</strong> Choose from 24h, 7d, 30d, 90d, or 1y views</li>
                  <li><strong>Interactive Bars:</strong> Hover over bars to see exact profit amounts</li>
                  <li><strong>Performance Metrics:</strong> Daily ROI, Weekly Growth, Success Rate, Risk Score</li>
                  <li><strong>Visual Trends:</strong> Sparkline indicators show profit direction</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Target className="w-4 h-4 text-purple-400" />
                  Portfolio Breakdown
                </h3>
                <p className="text-xs text-muted-foreground">
                  Detailed breakdown of your portfolio by investment type. See which plans contribute most to your portfolio value.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Investment Names:</strong> Each plan tier displayed separately</li>
                  <li><strong>Value Breakdown:</strong> Dollar amount invested in each plan</li>
                  <li><strong>Percentage Distribution:</strong> Visual bar showing portfolio allocation</li>
                  <li><strong>Color Coding:</strong> Different colors for easy identification</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-400" />
                  Live Activity Feed
                </h3>
                <p className="text-xs text-muted-foreground">
                  Real-time feed of your recent account activities including deposits, withdrawals, investments, and profit payouts.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Activity Types:</strong> Deposits, Withdrawals, Investments, Profits, Gifts</li>
                  <li><strong>Timestamps:</strong> Exact time of each activity</li>
                  <li><strong>Amounts:</strong> Transaction amounts with color coding</li>
                  <li><strong>Quick Access:</strong> Link to full transaction history</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-cyan-400" />
                  Real-Time Updates
                </h3>
                <p className="text-xs text-muted-foreground">
                  All analytics data updates in real-time. Use the refresh button to manually fetch the latest data. The dashboard automatically loads when you visit the page.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Live Market Analytics:</strong> Real-time data indicator</li>
                  <li><strong>Manual Refresh:</strong> One-click refresh button</li>
                  <li><strong>Time Range Filters:</strong> Switch between different periods</li>
                  <li><strong>Animated Counters:</strong> Numbers animate when data loads</li>
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Key Metrics Summary
                </h3>
                <p className="text-xs text-muted-foreground">
                  Additional metrics displayed at the bottom of the dashboard for comprehensive portfolio health assessment.
                </p>
                <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Capital Safe:</strong> 100% capital protection guarantee</li>
                  <li><strong>Coverage:</strong> 24/7 trading and support coverage</li>
                  <li><strong>Bonuses:</strong> Active bonus rewards count</li>
                  <li><strong>Total Deposits:</strong> Cumulative deposit amount</li>
                  <li><strong>Total Withdrawals:</strong> Cumulative withdrawal amount</li>
                </ul>
              </div>
            </div>
            </motion.div>

          {/* ── Footer strip ── */}
          <div className="flex items-center gap-4 pt-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground font-medium whitespace-nowrap">
              Secure Rise · Platform Guide
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

        </div>
      </section>

      <ThemeAndScroll />
      <CookieConsent />
      <Footer />
    </main>
  );
}
