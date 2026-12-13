"use client";

import Link from "next/link";
import { Montserrat, Unbounded, Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import {
  Youtube,
  Twitter,
  Send,
  Instagram,
  ShieldCheck,
  ArrowUpRight,
  Lock,
  BarChart3,
  Zap,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa6";

const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800", "900"] });
const unbounded = Unbounded({ subsets: ["latin"], weight: ["700", "800", "900"] });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"] });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], display: "swap" });

const footerLinks = {
  "Trading Tools": [
    { name: "C Trader", href: "#" },
    { name: "Exness Broker", href: "#" },
    { name: "Google Cloud VPS", href: "#" },
    { name: "MetaTrader 5 (MT5)", href: "#" },
    { name: "Trade Locker", href: "#" },
    { name: "Match Trader ETC", href: "#" },
  ],
  "Investor Area": [
    { name: "Investment Plans", href: "/landing-page/investment-plan" },
    { name: "About Secure Rise", href: "/landing-page/about" },
    { name: "Privacy Policy", href: "/landing-page/privacy" },
    { name: "Security Policy", href: "/landing-page/security" },
    { name: "Refunds Policy", href: "/landing-page/refund" },
    { name: "Terms & Conditions", href: "/landing-page/terms" },
  ],
  "Our Pages": [
    { name: "Blog / News", href: "/landing-page/blog" },
    { name: "Learn More", href: "/landing-page/learn-more" },
    { name: "Investor Signin", href: "/auth-page/login" },
    { name: "Investor Signup", href: "/auth-page/register" },
    { name: "Contact Support", href: "/landing-page/contact-us" },
    { name: "Traders Testimonials", href: "/landing-page/testimonials" },
  ],
};

const disclaimers = [
  {
    title: "Risk Disclosure",
    text: "Trading Foreign Exchange (Forex), CFDs and other leveraged products carries a high level of risk and may not be suitable for all investors. The high degree of leverage can work against you as well as for you, and you may lose some or all of your capital. Before deciding to use SECURE RISE, you should carefully consider your investment objectives, level of experience and risk appetite.",
  },
  {
    title: "No Guarantee of Returns",
    text: "SECURE RISE provides a managed trading environment. Past performance is not indicative of future results. We do not guarantee any profit, return or minimum payout, and any figures shown on this website are illustrative objectives, not promises. Users should only invest capital they can afford to lose.",
  },
  {
    title: "SR Broker Notice",
    text: "SR Broker lets you test the bot on a demo account with virtual funds, then trade real money once your account is funded. Its Gold instrument is a proprietary, platform-generated market and does not represent the international spot Gold market. Trading bots can lose money, and no bot, strategy or market design can guarantee profit. Demo performance does not predict real-money results.",
  },
  {
    title: "Deposits & Withdrawals",
    text: "Deposits made in cryptocurrency are processed on public blockchains, and transactions sent to a wrong address or network generally cannot be reversed. Processing times depend on network confirmation, payment method and verification requirements. Withdrawals are subject to the eligibility rules and terms published on the platform.",
  },
  {
    title: "Bonuses & Promotions",
    text: "Registration bonuses, gifted funds and other promotions are marketing incentives governed by their own terms, and may carry eligibility conditions before they can be withdrawn. Promotions may be changed or withdrawn at any time. A bonus is not income, a return on investment or a guarantee of future earnings.",
  },
  {
    title: "User Responsibility",
    text: "By using SECURE RISE, you acknowledge the risks associated with financial market activity and remain responsible for your own decisions, your account security, and the accuracy of the details you provide. You are responsible for complying with the laws that apply to you, including any rules on investing, taxation and the use of online platforms in your country.",
  },
  {
    title: "Not Financial Advice",
    text: "Nothing on this website, including blog posts, community messages, testimonials or demo content, is financial, investment, tax or legal advice. Testimonials reflect individual experiences and are not typical or guaranteed results. Consider speaking with an independent professional before making financial decisions.",
  },
  {
    title: "Restricted Regions & Identity Checks",
    text: "Our services may not be available in every country or jurisdiction, and it is your responsibility to confirm that using them is lawful where you live. We may request identity verification and additional information to protect users, prevent fraud and meet our legal obligations. All data is encrypted in transit via SSL.",
  },
];

export default function Footer() {
  const socialLinks = [
    { name: "Telegram", icon: <Send size={18} />, href: "https://t.me/+2J3hQtWxTbVlZjVk" },
    { name: "Discord", icon: <FaDiscord size={18} />, href: "#" },
    { name: "Instagram", icon: <Instagram size={18} />, href: "#" },
    { name: "X (Twitter)", icon: <Twitter size={18} />, href: "#" },
    { name: "YouTube", icon: <Youtube size={18} />, href: "#" },
  ];


  const trustBadges = [
    {
      icon: <Lock size={22} />,
      title: "Secure Access",
      text: "Your account details are encrypted in transit via SSL.",
    },
    {
      icon: <BarChart3 size={22} />,
      title: "Live Dashboard",
      text: "Follow your balance and plan activity one place.",
    },
    {
      icon: <ShieldCheck size={22} />,
      title: "Risk Controls",
      text: "Custom stop limits, loss caps, and instant controls.",
    },
    {
      icon: <Zap size={22} />,
      title: "Fast Payouts",
      text: "Withdraw your profits whenever you like 24/7.",
    },
  ];

  return (
    <section className="relative mt-10 w-full font-sans text-emerald-50">
      <footer className="relative overflow-hidden border border-emerald-500/20 bg-gradient-to-br from-emerald-950 via-emerald-950 to-emerald-900 shadow-2xl shadow-black/40">

        {/* Background glows */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/4 top-0 h-[300px] w-[300px] rounded-full bg-emerald-500/20 blur-[110px]" />
          <div className="absolute bottom-0 right-1/4 h-[320px] w-[320px] rounded-full bg-teal-500/15 blur-[120px]" />
          <div className="absolute right-0 top-0 h-40 w-full bg-gradient-to-b from-emerald-400/10 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-20 mx-auto max-w-[1500px] px-4 pb-0 pt-5 md:pt-7 lg:px-5">
          {/* ============ Top Row ============ */}
          <div className="flex flex-col justify-between gap-12 lg:flex-row lg:gap-16">
            {/* Brand details */}
            <div className="max-w-lg">
              <Link href="/" className="inline-flex items-center">
                <span
                  className={`${montserrat.className} text-2xl font-black uppercase italic tracking-tight text-emerald-50 md:text-3xl`}
                >
                  SECURE<span className="text-emerald-400"> RISE</span>
                </span>
              </Link>

              <p className="mt-4 text-sm font-normal leading-relaxed text-emerald-100/75">
                SECURE RISE is a managed investment platform connecting your capital with experienced
                traders in global markets, now expanding with{" "}
                <span className="font-bold text-emerald-50">Secure Rise Broker</span>, our bot-led Gold
                trading environment. Choose a plan, follow your portfolio from one dashboard and stay
                in control with your own risk settings.
              </p>

              {/* Social Icons */}
              <h3
                className={`${plexMono.className} mb-3 mt-6 text-xs font-bold uppercase tracking-[0.15em] text-emerald-400`}
              >
                Join Our Community
              </h3>
              <div className="flex gap-2.5">
                {socialLinks.map((social) => (
                  <Link
                    key={social.name}
                    href={social.href}
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-white/5 text-white transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/60 hover:bg-emerald-500/20 hover:text-emerald-300"
                  >
                    {social.icon}
                  </Link>
                ))}
              </div>
            </div>

            {/* Navigation links */}
            <div className="flex flex-1 flex-col justify-between gap-10 sm:flex-row lg:ml-auto lg:flex-initial lg:justify-end lg:gap-16">
              {Object.entries(footerLinks).map(([title, items]) => (
                <div key={title} className="min-w-[140px]">
                  <h3
                    className={`${plexMono.className} mb-5 text-xs font-bold uppercase tracking-[0.15em] text-emerald-400`}
                  >
                    {title}
                  </h3>
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className="inline-block text-sm font-medium text-emerald-50/70 transition-all duration-200 hover:translate-x-1 hover:text-emerald-300"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                    {title === "Trading Tools" && (
                      <li>
                        <Link
                          href="#"
                          className="inline-flex items-center gap-1 text-sm font-bold text-emerald-300 transition-all duration-200 hover:translate-x-1 hover:text-emerald-200"
                        >
                          SR Broker (Gold Bot) <ArrowUpRight size={14} />
                        </Link>
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* ============ SR Broker announcement ============ */}
          <div className="mx-auto mt-10">
            <div className="mb-5">
              <h2
                className={`${unbounded.className} mt-2 text-xl font-extrabold uppercase leading-tight tracking-tight text-emerald-50 md:text-xl`}
              >
                Introducing <span className="text-emerald-400">SR Broker</span>
              </h2>
              <p className="mt-1 max-w-full text-sm leading-relaxed text-emerald-100/80 md:text-sm">
                A bot-led Gold trading experience built into SECURE RISE. Watch a live proprietary Gold
                market feed with candles shared by every user, activate an approved trading bot that
                handles every execution — no manual trades — set your own Stop Loss, Take Profit, daily
                loss limits and max positions, pause automation anytime, and track every decision in a
                transparent activity log. Test on a demo account with virtual funds first, then trade
                real money once funded.
              </p>
            </div>

            <p className="mt-4 text-[12px] text-emerald-200/60">
              Test SR Broker risk-free on a demo account, then trade real money once funded. The
              Gold market is platform-generated, not the international spot Gold market, and no bot
              can guarantee profit.
            </p>
          </div>

          {/* ============ Trust Badges ============ */}
          <div className="mt-16 grid grid-cols-1 gap-5 border-t border-emerald-500/20 pt-12 sm:grid-cols-2 lg:grid-cols-4">
            {trustBadges.map((b) => (
              <div key={b.title} className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  {b.icon}
                </div>
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wide text-white">{b.title}</h4>
                  <p className="mt-1 text-xs text-emerald-100/60">{b.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ============ Disclaimers ============ */}
          <div className="relative mx-auto mt-10 overflow-hidden rounded-3xl border border-emerald-500/20 bg-white/[0.04] p-6 text-xs leading-relaxed text-emerald-100/60 shadow-xl shadow-black/20 backdrop-blur md:p-10">

            {/* Corner glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
            />

            <div className="relative space-y-6">
              {disclaimers.map((d, i) => (
                <div
                  key={d.title}
                  className={`space-y-1 ${i > 0 ? "border-t border-emerald-500/15 pt-6" : ""}`}
                >
                  <p className={`${plexMono.className} text-xs font-bold uppercase tracking-wider text-emerald-400`}>
                    {d.title}
                  </p>
                  <p className="text-xs font-normal">{d.text}</p>
                </div>
              ))}

              <div className="space-y-2 border-t border-emerald-500/15 pt-6">
                <p className={`${plexMono.className} text-xs font-bold uppercase tracking-wider text-emerald-400`}>
                  Legal Status
                </p>
                <p className="text-xs font-normal">
                  SECURE RISE is a private investment platform. It is not a bank, and nothing on this site
                  should be read as a statement that it is licensed or regulated by any authority unless
                  that is expressly stated and documented on our About page.
                </p>
              </div>
            </div>
          </div>

          {/* ============ Final Copyright & Details ============ */}
          <div className="mt-10 flex flex-col items-center justify-between gap-6 border-t border-emerald-500/20 pt-8 text-xs text-emerald-100/60 md:flex-row">
            <div className="flex flex-col items-center gap-2 md:flex-row md:gap-6">
              <p className="font-semibold text-white">
                © 2019 SECURE RISE. All rights reserved.
              </p>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 md:flex-nowrap md:justify-start">
                <Link href="/landing-page/privacy" className="transition-colors hover:text-emerald-300">
                  Privacy Policy
                </Link>
                <Link href="/landing-page/terms" className="transition-colors hover:text-emerald-300">
                  Investor Agreement
                </Link>
                <Link href="/landing-page/refund" className="transition-colors hover:text-emerald-300">
                  Refunds Policy
                </Link>
                <Link href="/landing-page/security" className="transition-colors hover:text-emerald-300">
                  Security Policy
                </Link>
              </div>
            </div>
            <p className="max-w-md text-center text-[11px] leading-relaxed text-emerald-100/50 md:text-right">
              All investments carry risk and profits are never guaranteed. SECURE RISE is not a licensed
              bank but a private investment platform. By using this platform, you acknowledge and accept
              our Risk Disclosure and Terms of Service.
            </p>
          </div>

          {/* ============ Candles artwork (fades at bottom + edges) ============ */}
          <div className="relative mt-10 -mb-6 select-none md:-mb-10 lg:-mb-14">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/candles.png"
                alt="Secure Rise candles"
                className="mx-auto h-auto w-full max-w-9xl opacity-90"
              />
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}