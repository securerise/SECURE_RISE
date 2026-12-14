"use client";
import React, { useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";

const faqs = [
  {
    question: "What is SECURE RISE?",
    answer:
      "SECURE RISE is a broker trading platform where automated bots trade volatility indices on your behalf — starting with Volatility 100, with more instruments being added. You can also invest capital into daily-ROI plans and track everything through a dedicated dashboard.",
  },
  {
    question: "How does the SR Bot trading work?",
    answer:
      "You fund your broker account, set your risk limits — Stop Loss, Take Profit and daily loss cap — and activate the SR Bot. It trades Volatility 100 automatically on your account while you watch. The demo account is free forever, so you can see it work before risking real money.",
  },
  {
    question: "What is the broker account?",
    answer:
      "Your broker account is where your trading capital lives and where the SR Bot executes trades. It's fully yours — the bot trades within the risk limits you define, and you can monitor every position, P&L and trade history in real time from your dashboard.",
  },
  {
    question: "What instruments does the bot trade?",
    answer:
      "The SR Bot currently trades Volatility 100 — a synthetic volatility index available 24/7 — and we're continuously adding more instruments. The same bot and risk framework apply to every market it trades.",
  },
  {
    question: "Can I try it for free first?",
    answer:
      "Yes. Every user gets a free demo broker account with virtual funds that never expires. Activate the bot on demo and watch it trade Volatility 100 with zero risk before deciding to fund a live account.",
  },
  {
    question: "How does investing for daily ROI work?",
    answer:
      "Alternatively, you can invest capital into one of our plans and earn daily returns credited to your wallet every 24 hours until the plan expires. Investments and broker trading are two separate ways to use the platform — you can use either or both.",
  },
  {
    question: "How do I claim and withdraw my $20 registration bonus?",
    answer:
      "The $20 credit is added to your trading wallet immediately upon registration. To ensure platform security, this bonus becomes eligible for withdrawal at the same time you receive the payout from your first successful investment cycle.",
  },
  {
    question: "Can I invest using gifted capital?",
    answer:
      "Yes. Gifted funds received from other members can be used to activate investment plans and participate in available opportunities. Once eligibility requirements have been met and the account qualifies for withdrawals, any available profits and approved earnings may be withdrawn according to platform policies.",
  },
  {
    question: "What is the risk of bot trading?",
    answer:
      "Trading always carries risk — the bot can lose money, and past performance never guarantees future results. That's why every user sets their own Stop Loss, Take Profit and daily loss limits before the bot places a single trade.",
  },
  {
    question: "Why choose SECURE RISE instead of trading on my own?",
    answer:
      "Many users lack the time, experience, or technical knowledge to trade consistently. SECURE RISE provides an automated bot, defined risk limits and continuous market monitoring — and for those who prefer it, managed investment plans with daily payouts.",
  },
  {
    question: "How long do deposits take to be approved?",
    answer:
      "Most cryptocurrency deposits are reviewed and credited within a short period after network confirmation. Processing times may vary depending on blockchain congestion, payment method, and verification requirements.",
  },
  {
    question: "What payment methods are supported?",
    answer:
      "SECURE RISE supports multiple funding methods for global accessibility and convenience. We accept major cryptocurrencies including USDT (TRC20/ERC20), Bitcoin (BTC), and Ethereum (ETH), as well as selected gift card deposits through our approved funding channels.",
  },
  {
    question: "Can I have more than one active investment?",
    answer:
      "Yes. Depending on your account status and available balance, you may activate multiple investment plans simultaneously and manage them from a single dashboard.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "You can reach our support team through the contact options available on the platform. For direct assistance, join our Telegram community at https://t.me/secure_rise or contact an administrator via Telegram: @secure_rise_trading. We are available to assist with account issues, deposits, withdrawals, investment inquiries, and technical support.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative mx-auto w-full max-w-[1200px] px-4 py-20 lg:px-8"
    >
      {/* NOTE: sticky only works if no parent has overflow-hidden/auto */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        {/* LEFT — stays fixed while the right side scrolls */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="mb-1 text-2xl font-black uppercase leading-[0.95] tracking-tighter md:text-3xl">
            Questions ?
          </h2>

          <p className="mb-5 max-w-md text-base font-light leading-relaxed text-muted-foreground md:text-lg">
            Everything you need to know about SECURE RISE — broker accounts,
            the SR Bot, Volatility 100 trading and daily-ROI investments.
          </p>

          {/* Contact card */}
          <a
            href="https://t.me/secure_rise_broker"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center justify-between overflow-hidden rounded-[1.5rem] border border-emerald-500/35 bg-gradient-to-br from-emerald-950 via-emerald-900/95 to-emerald-950 px-5 py-4 text-emerald-50 shadow-lg shadow-emerald-950/25 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400/70 hover:shadow-xl hover:shadow-emerald-600/20"
          >
            {/* Subtle ambient emerald glow */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-400/15 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
            />

            <div className="relative">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-300/80">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Support on Telegram
              </p>
              <p className="text-sm font-bold text-emerald-50 md:text-base">
                @secure_rise_trading
              </p>
            </div>

            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-900/80 text-emerald-300 transition-all duration-300 group-hover:scale-105 group-hover:border-emerald-300 group-hover:bg-emerald-400 group-hover:text-emerald-950">
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>
        </div>

        {/* RIGHT — scrolls normally */}
        <div className="rounded-[2rem] border border-emerald-500/15 bg-card/30 p-2 backdrop-blur md:p-3">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              index={index}
              faq={faq}
              isLast={index === faqs.length - 1}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({
  faq,
  index,
  isOpen,
  isLast,
  onClick,
}: {
  faq: { question: string; answer: string };
  index: number;
  isOpen: boolean;
  isLast: boolean;
  onClick: () => void;
}) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <div
      className={`group relative rounded-[1.5rem] border transition-all duration-500 ${
        isOpen
          ? "border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-card to-card shadow-lg shadow-emerald-500/10"
          : "border-transparent"
      }`}
    >
      <button
        onClick={onClick}
        aria-expanded={isOpen}
        aria-controls={`faq-panel-${index}`}
        className="flex w-full cursor-pointer items-start gap-4 px-4 py-5 text-left md:gap-6 md:px-5"
      >
        <span
          className={`mt-0.5 w-6 shrink-0 text-xs font-bold tabular-nums transition-colors duration-300 ${
            isOpen ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
          }`}
        >
          {num}
        </span>

        <span
          className={`flex-1 text-sm font-semibold leading-snug transition-colors duration-300 md:text-[15px] ${
            isOpen
              ? "text-foreground"
              : "text-foreground/90 group-hover:text-foreground"
          }`}
        >
          {faq.question}
        </span>

        {/* Circle toggle */}
        <span
          className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
            isOpen
              ? "rotate-180 border-emerald-600 bg-emerald-600 text-emerald-50 dark:border-emerald-500 dark:bg-emerald-500"
              : "border-border text-foreground group-hover:border-emerald-500/60 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
          }`}
        >
          {isOpen ? (
            <Minus className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </span>
      </button>

      {/* Smooth height animation (no extra dependency) */}
      <div
        id={`faq-panel-${index}`}
        role="region"
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-6 pl-[2.5rem] pr-4 text-sm leading-relaxed text-muted-foreground md:pl-[3.75rem] md:pr-14 md:text-[15px]">
            {faq.answer}
          </p>
        </div>
      </div>

      {/* Divider between closed items */}
      {!isOpen && !isLast && (
        <div className="absolute inset-x-5 bottom-0 h-px bg-border/60" />
      )}
    </div>
  );
}