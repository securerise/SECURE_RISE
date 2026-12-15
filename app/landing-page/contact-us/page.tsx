"use client";

import React, { useState } from "react";
import GiveAway from "@/components/landing-page/GiveAway";
import Header from "@/components/landing-page/Header";
import ThemeAndScroll from "@/components/landing-page/ThemeAndScroll";
import CookieConsent from "@/components/landing-page/CookieConsent";
import FAQ from "@/components/landing-page/faq";
import Footer from "@/components/landing-page/Footer";

import {
  Headphones,
  Mail,
  Send,
  Twitter,
  Instagram,
  Youtube,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa6";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const CONTACT = {
  hotline: {
    label: "Support Hotline",
    value: "+234 805 848 3041",
    href: "tel:+2348058483041",
  },
  telegram: {
    label: "Telegram Group",
    value: "@SecureRiseOfficial",
    href: "https://t.me/secure_rise_broker",
  },
  email: {
    label: "Email",
    value: "shillmonger0@gmail.com",
    href: "mailto:shillmonger0@gmail.com",
  },
};

const SOCIALS = [
  { label: "Telegram", href: "https://t.me/SecureriseOfficial", icon: Send },
  { label: "Discord", href: "#", icon: FaDiscord },
  { label: "Instagram", href: "#", icon: Instagram },
  { label: "X (Twitter)", href: "#", icon: Twitter },
  { label: "YouTube", href: "#", icon: Youtube },
];

const inputBase =
  "w-full rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:border-emerald-400 dark:focus:ring-emerald-500/20";

const labelBase =
  "mb-1.5 block text-xs font-semibold text-neutral-800 dark:text-white/90";

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contactReason: "",
    message: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      contactReason: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.message) {
      toast.error("Please fill out all required fields");
      return;
    }

    if (!formData.contactReason) {
      toast.warning("Please select a contact reason");
      return;
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Failed to send message. Please try again.');
        return;
      }

      toast.success(data.message || "Your inquiry has been sent to our investment team!");
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        contactReason: "",
        message: "",
      });
    } catch (err) {
      toast.error("Failed to send message. Please try again.");
    }
  };

  return (
    <main className="bg-background text-foreground transition-colors duration-300 min-h-screen flex flex-col">
      <GiveAway />
      <Header />

      <div className="flex-1 pt-28 sm:pt-32 pb-0">
        <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-4 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-4xl md:text-4xl">
            Contact <span className="text-emerald-600 dark:text-emerald-400">Us</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-xs leading-relaxed text-neutral-600 dark:text-white/70 sm:text-sm md:text-base">
            Questions about a subscription plan, setup on MetaTrader 5, or how our
            automated XAUUSD strategies work? Our team is here to help you get
            started.
          </p>

          <div className="mt-8 grid gap-6 lg:mt-12 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-8">
            {/* ============ FORM CARD ============ */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:rounded-[2rem] sm:p-8 lg:p-10 dark:border-emerald-500/20 dark:bg-white/5 dark:backdrop-blur-sm">
              <h3 className="text-lg font-bold text-neutral-900 sm:text-xl lg:text-2xl dark:text-white">
                Send us a message
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-600 sm:text-sm dark:text-white/70">
                Tell us about your account size and trading goals — we'll help you
                pick the right plan and get the bot running on your MT5 account.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="firstName" className={labelBase}>
                      First Name
                    </label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      required
                      autoComplete="given-name"
                      placeholder="First name"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className={labelBase}>
                      Last Name
                    </label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      required
                      autoComplete="family-name"
                      placeholder="Last name"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className={inputBase}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="email" className={labelBase}>
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label htmlFor="contactReason" className={labelBase}>
                      Contact Details
                    </label>
                    <Select onValueChange={handleSelectChange} value={formData.contactReason}>
                      <SelectTrigger className={`${inputBase} h-auto cursor-pointer py-5.5`}>
                        <SelectValue placeholder="Select a reason" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general" className="py-3 cursor-pointer">General Investment Inquiry</SelectItem>
                        <SelectItem value="payout" className="py-3 cursor-pointer">Withdrawals & Payouts</SelectItem>
                        <SelectItem value="trading" className="py-3 cursor-pointer">Trading Strategy Info</SelectItem>
                        <SelectItem value="bonus" className="py-3 cursor-pointer">Bonus & Promotions</SelectItem>
                        <SelectItem value="billing" className="py-3 cursor-pointer">Deposit & Verification</SelectItem>
                        <SelectItem value="other" className="py-3 cursor-pointer">Others</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className={labelBase}>
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    placeholder="Tell us what you need help with..."
                    value={formData.message}
                    onChange={handleInputChange}
                    className={`${inputBase} resize-none rounded-xl`}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-3 text-xs font-semibold text-white transition-transform hover:scale-[1.02] hover:from-emerald-500 hover:to-emerald-600 active:scale-95 sm:px-8 sm:py-3.5 sm:text-sm"
                  >
                    Send a Message
                    <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* ============ INFO CARD ============ */}
            <aside className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-800 via-emerald-900 to-emerald-950 p-4 text-white shadow-[0_10px_40px_-12px_rgba(6,95,70,0.45)] sm:rounded-[2rem] sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-emerald-400/20 sm:h-44 sm:w-44" />
              <div className="pointer-events-none absolute -bottom-12 -left-8 h-40 w-48 rotate-[-20deg] rounded-[50%] bg-emerald-300/20 sm:h-48 sm:w-56" />

              <div className="relative">
                <h3 className="text-base font-bold leading-snug sm:text-lg">
                  Questions about the bot? We're always here to help.
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-sm">
                  Whether it's plan selection, MT5 setup, or strategy questions —
                  reach out and we'll get back to you quickly.
                </p>

                <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
                  <InfoRow icon={Headphones} {...CONTACT.hotline} />
                  <InfoRow icon={Send} {...CONTACT.telegram} />
                  <InfoRow icon={Mail} {...CONTACT.email} />
                </ul>

                <div className="mt-6 border-t border-emerald-400/20 pt-5 sm:mt-8 sm:pt-6">
                  <p className="text-xs font-semibold text-white/90">
                    Connect with us
                  </p>
                  <ul className="mt-3 flex flex-wrap items-center gap-2.5 sm:gap-3">
                    {SOCIALS.map(({ label, href, icon: Icon }) => (
                      <li key={label}>
                        <a
                          href={href}
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                          aria-label={label}
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-white/5 text-white transition-all duration-300 hover:scale-105 hover:border-emerald-400/60 hover:bg-emerald-500/20 hover:text-emerald-300"
                        >
                          <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <FAQ />
      <ThemeAndScroll />
      <CookieConsent />
      <Footer />
    </main>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <li>
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        className="flex items-center gap-3 rounded-xl border border-emerald-400/15 bg-white/5 px-3 py-2.5 backdrop-blur-sm transition hover:bg-emerald-500/20 sm:gap-4 sm:rounded-2xl sm:px-4 sm:py-3.5"
      >
        <Icon className="h-4 w-4 shrink-0 text-emerald-300 sm:h-5 sm:w-5" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold sm:text-xs">{label}</span>
          <span className="block truncate text-[11px] text-white/80 sm:text-xs">
            {value}
          </span>
        </span>
      </a>
    </li>
  );
}
