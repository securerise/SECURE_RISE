"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  ArrowUpRight,
  Building2,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  X,
  Info,
  Lock,
  ChevronDown,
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

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "text-xs font-semibold text-muted-foreground";

const CARD_TITLE =
  "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

// ─── Types ──────────────────────────────────────────────────────────────────

type MethodId = "bank" | "paypal" | "payoneer" | "momo";

interface WithdrawMethod {
  id: MethodId;
  name: string;
  description: string;
  image: string;
}

interface BankTransferData {
  country: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  swift: string;
  iban: string;
  currency: string;
}

interface PayPalData {
  email: string;
}

interface PayoneerData {
  email: string;
}

interface MobileMoneyData {
  country: string;
  provider: string;
  phoneNumber: string;
  accountHolderName: string;
}

interface UserData {
  accountBalance: number;
  email: string;
}

// ─── Static config ──────────────────────────────────────────────────────────

const WITHDRAW_METHODS: WithdrawMethod[] = [
  {
    id: "bank",
    name: "Bank Transfer",
    description: "Direct transfer to your bank account",
    image: "/PAYOUT_OPTIONS/banktransfer.png",
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Fast payout to your PayPal balance",
    image: "/PAYOUT_OPTIONS/paypal.png",
  },
  {
    id: "payoneer",
    name: "Payoneer",
    description: "Withdraw to your Payoneer account",
    image: "/PAYOUT_OPTIONS/payoneer.png",
  },
  {
    id: "momo",
    name: "Mobile Money",
    description: "Send straight to your mobile wallet",
    image: "/PAYOUT_OPTIONS/mobilemoney.png",
  },
];

const COUNTRIES = [
  "Nigeria",
  "Ghana",
  "Kenya",
  "Uganda",
  "Rwanda",
  "United States",
  "United Kingdom",
  "Germany",
  "France",
  "South Africa",
];

const IBAN_COUNTRIES = ["United Kingdom", "Germany", "France"];

const CURRENCIES = ["USD", "EUR", "GBP", "NGN", "GHS", "KES", "UGX", "RWF", "ZAR"];

const MOMO_PROVIDERS: Record<string, string[]> = {
  Ghana: ["MTN MoMo", "AirtelTigo Money", "Telecel Cash"],
  Kenya: ["M-Pesa", "Airtel Money"],
  Uganda: ["MTN MoMo", "Airtel Money"],
  Rwanda: ["MTN MoMo", "Airtel Money"],
};

const LIMITS = {
  min: 100,
  max: 10000,
  feePercent: 0,
  processingTime: "Instant - 24 Hours",
};

// ─── Small styled primitives (matching theme) ──────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className={LABEL}>{children}</label>;
}

function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${INPUT} px-4 py-3`}
    />
  );
}

function SelectInput({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`w-full flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-emerald-500/10 ${TILE}`}
        >
          <span
            className={`font-semibold ${value ? "text-foreground" : "text-muted-foreground/70"}`}
          >
            {value || placeholder || "Select"}
          </span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[250px]">
        {options.map((opt) => (
          <DropdownMenuItem
            key={opt}
            onClick={() => onChange(opt)}
            className="flex items-center gap-3 cursor-pointer"
          >
            <span className="font-semibold">{opt}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ─── Method selection card ──────────────────────────────────────────────────

function WithdrawMethodCard({
  method,
  selected,
  onClick,
}: {
  method: WithdrawMethod;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative text-left cursor-pointer rounded-3xl border p-5 transition-all group ${
        selected
          ? "border-emerald-400/50 bg-[#0d3b2e]/30 dark:bg-[#0d3b2e]/50 shadow-sm"
          : `${TILE} hover:border-emerald-400/30`
      }`}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#0d3b2e] border border-emerald-400/40 flex items-center justify-center">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-100" />
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={method.image}
        alt={method.name}
        className="w-11 h-11 rounded-2xl object-contain mb-4"
      />
      <p className="text-sm font-bold tracking-tight text-foreground leading-none mb-1.5">
        {method.name}
      </p>
      <p className="text-xs text-muted-foreground leading-snug">
        {method.description}
      </p>
    </button>
  );
}

// ─── Method-specific forms ──────────────────────────────────────────────────

function BankTransferForm({
  data,
  onChange,
}: {
  data: BankTransferData;
  onChange: (d: BankTransferData) => void;
}) {
  const showIban = IBAN_COUNTRIES.includes(data.country);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <FieldLabel>Country</FieldLabel>
          <SelectInput
            value={data.country}
            onChange={(v) => onChange({ ...data, country: v })}
            options={COUNTRIES}
            placeholder="Select country"
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Currency</FieldLabel>
          <SelectInput
            value={data.currency}
            onChange={(v) => onChange({ ...data, currency: v })}
            options={CURRENCIES}
            placeholder="Select currency"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <FieldLabel>Bank Name</FieldLabel>
        <TextInput
          value={data.bankName}
          onChange={(v) => onChange({ ...data, bankName: v })}
          placeholder="e.g. Chase Bank"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <FieldLabel>Account Name</FieldLabel>
          <TextInput
            value={data.accountName}
            onChange={(v) => onChange({ ...data, accountName: v })}
            placeholder="Full name on account"
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Account Number</FieldLabel>
          <TextInput
            value={data.accountNumber}
            onChange={(v) => onChange({ ...data, accountNumber: v })}
            placeholder="Account number"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <FieldLabel>SWIFT / BIC (Optional)</FieldLabel>
          <TextInput
            value={data.swift}
            onChange={(v) => onChange({ ...data, swift: v })}
            placeholder="e.g. CHASUS33"
          />
        </div>
        {showIban && (
          <div className="space-y-1.5">
            <FieldLabel>IBAN</FieldLabel>
            <TextInput
              value={data.iban}
              onChange={(v) => onChange({ ...data, iban: v })}
              placeholder="International bank account number"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function PayPalForm({
  data,
  onChange,
}: {
  data: PayPalData;
  onChange: (d: PayPalData) => void;
}) {
  return (
    <div className="space-y-1.5">
      <FieldLabel>PayPal Email</FieldLabel>
      <TextInput
        value={data.email}
        onChange={(v) => onChange({ email: v })}
        placeholder="you@example.com"
        type="email"
      />
      <p className={`text-[11px] ${ACCENT} px-1 mt-1 flex items-center gap-1.5`}>
        <Info className="w-3 h-3" /> Funds will be sent to your PayPal email
      </p>
    </div>
  );
}

function PayoneerForm({
  data,
  onChange,
}: {
  data: PayoneerData;
  onChange: (d: PayoneerData) => void;
}) {
  return (
    <div className="space-y-1.5">
      <FieldLabel>Payoneer Email</FieldLabel>
      <TextInput
        value={data.email}
        onChange={(v) => onChange({ email: v })}
        placeholder="you@example.com"
        type="email"
      />
      <p className={`text-[11px] ${ACCENT} px-1 mt-1 flex items-center gap-1.5`}>
        <Info className="w-3 h-3" /> Funds will be sent to your Payoneer account
      </p>
    </div>
  );
}

function MobileMoneyForm({
  data,
  onChange,
}: {
  data: MobileMoneyData;
  onChange: (d: MobileMoneyData) => void;
}) {
  const providers = data.country ? MOMO_PROVIDERS[data.country] || [] : [];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <FieldLabel>Country</FieldLabel>
          <SelectInput
            value={data.country}
            onChange={(v) =>
              onChange({ ...data, country: v, provider: "" })
            }
            options={Object.keys(MOMO_PROVIDERS)}
            placeholder="Select country"
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Provider</FieldLabel>
          <SelectInput
            value={data.provider}
            onChange={(v) => onChange({ ...data, provider: v })}
            options={providers}
            placeholder={data.country ? "Select provider" : "Select country first"}
          />
        </div>
      </div>

      {data.provider && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 overflow-hidden p-1 -m-1"
        >
          <div className="space-y-1.5">
            <FieldLabel>Phone Number</FieldLabel>
            <TextInput
              value={data.phoneNumber}
              onChange={(v) => onChange({ ...data, phoneNumber: v })}
              placeholder="e.g. 024xxxxxxx"
              type="tel"
            />
          </div>
          <div className="space-y-1.5">
            <FieldLabel>Account Holder Name</FieldLabel>
            <TextInput
              value={data.accountHolderName}
              onChange={(v) => onChange({ ...data, accountHolderName: v })}
              placeholder="Name on mobile money account"
            />
          </div>
        </motion.div>
      )}

      <p className={`text-[11px] ${ACCENT} px-1 flex items-center gap-1.5`}>
        <Info className="w-3 h-3" /> Ensure the phone number is registered with
        your selected provider
      </p>
    </div>
  );
}

// ─── Summary panel ──────────────────────────────────────────────────────────

function WithdrawalSummary({
  method,
  amount,
  fee,
  receiveAmount,
}: {
  method: WithdrawMethod | null;
  amount: number;
  fee: number;
  receiveAmount: number;
}) {
  return (
    <div className={`${CARD} p-5 space-y-4 sticky top-4`}>
      <h3 className={CARD_TITLE}>
        <ShieldCheck className={`w-4 h-4 ${ACCENT}`} /> Summary
      </h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Method
          </span>
          <span className="text-sm font-semibold text-foreground">
            {method ? method.name : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Requested Amount
          </span>
          <span className="text-sm font-semibold text-foreground">
            ${amount.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Fee ({LIMITS.feePercent}%)
          </span>
          <span className="text-sm font-semibold text-red-500 dark:text-red-400">
            -${fee.toFixed(2)}
          </span>
        </div>
        <div className="h-px bg-border dark:bg-white/[0.07]" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">
            You&apos;ll Receive
          </span>
          <span className={`text-base font-bold ${ACCENT}`}>
            ${receiveAmount.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-medium text-muted-foreground">
            Processing Time
          </span>
          <span className={`text-xs font-bold ${ACCENT}`}>
            {LIMITS.processingTime}
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-border dark:border-white/[0.07] grid grid-cols-2 gap-3">
        <div className={`${TILE} p-3`}>
          <p className="text-[11px] text-muted-foreground">Minimum</p>
          <p className="text-sm font-bold text-foreground">${LIMITS.min}</p>
        </div>
        <div className={`${TILE} p-3`}>
          <p className="text-[11px] text-muted-foreground">Maximum</p>
          <p className="text-sm font-bold text-foreground">
            ${LIMITS.max.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Confirmation modal ─────────────────────────────────────────────────────

function ConfirmationModal({
  open,
  method,
  amount,
  fee,
  receiveAmount,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  open: boolean;
  method: WithdrawMethod | null;
  amount: number;
  fee: number;
  receiveAmount: number;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-500 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className={`w-full max-w-sm ${CARD} p-6 space-y-5 shadow-xl`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight text-foreground">
                Confirm Withdrawal
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <p className="text-sm text-muted-foreground leading-snug">
              You are about to request:
            </p>

            <div className={`space-y-3 ${TILE} p-4`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Method
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {method?.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Amount
                </span>
                <span className="text-sm font-semibold text-foreground">
                  ${amount.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Fee
                </span>
                <span className="text-sm font-semibold text-red-500 dark:text-red-400">
                  ${fee.toFixed(2)}
                </span>
              </div>
              <div className="h-px bg-border dark:bg-white/[0.07]" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">
                  You&apos;ll Receive
                </span>
                <span className={`text-base font-bold ${ACCENT}`}>
                  ${receiveAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className={`${SECONDARY_BTN} flex-1 py-3`}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                disabled={isSubmitting}
                className={`${PRIMARY_BTN} flex-1 py-3`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Confirm"
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Success dialog ─────────────────────────────────────────────────────────

function SuccessDialog({
  open,
  referenceId,
  onClose,
}: {
  open: boolean;
  referenceId: string;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-500 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`w-full max-w-sm ${CARD} p-8 text-center space-y-5 shadow-xl`}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
              className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${GREEN_TILE}`}
            >
              <CheckCircle2 className={`w-8 h-8 ${ACCENT}`} />
            </motion.div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-bold tracking-tight text-foreground">
                Withdrawal Request Submitted
              </h3>
              <p className="text-sm text-muted-foreground leading-snug">
                Your withdrawal request has been received and is awaiting
                processing.
              </p>
            </div>

            <div className={`${TILE} p-4 space-y-3 text-left`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Reference ID
                </span>
                <span className="text-xs font-mono font-semibold text-foreground">
                  {referenceId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Processing Time
                </span>
                <span className={`text-xs font-bold ${ACCENT}`}>
                  {LIMITS.processingTime}
                </span>
              </div>
            </div>

            <button onClick={onClose} className={`${PRIMARY_BTN} py-3`}>
              Back to Dashboard
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function WithdrawOtherMethodsPage() {

  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  const [selectedMethodId, setSelectedMethodId] = useState<MethodId | null>(null);
  const selectedMethod = useMemo(
    () => WITHDRAW_METHODS.find((m) => m.id === selectedMethodId) || null,
    [selectedMethodId]
  );

  const [amount, setAmount] = useState("");

  const [bankData, setBankData] = useState<BankTransferData>({
    country: "",
    bankName: "",
    accountName: "",
    accountNumber: "",
    swift: "",
    iban: "",
    currency: "",
  });
  const [paypalData, setPaypalData] = useState<PayPalData>({ email: "" });
  const [payoneerData, setPayoneerData] = useState<PayoneerData>({ email: "" });
  const [momoData, setMomoData] = useState<MobileMoneyData>({
    country: "",
    provider: "",
    phoneNumber: "",
    accountHolderName: "",
  });

  // OTP
  const [otp, setOtp] = useState("");
  const [otpExpires, setOtpExpires] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState("");

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/user/info");
      const data = await response.json();

      if (data.error || !data.success) {
        toast.error(data.message || data.error || "Failed to fetch account data");
        return;
      }

      setUserData({
        accountBalance: data.user?.accountBalance ?? 0,
        email: data.user?.email,
      });
    } catch (error) {
      toast.error("Failed to fetch account data");
    } finally {
      setLoading(false);
    }
  };

  const numericAmount = parseFloat(amount) || 0;
  const fee = numericAmount * (LIMITS.feePercent / 100);
  const receiveAmount = Math.max(numericAmount - fee, 0);

  const isFormValid = () => {
    if (!selectedMethod) return false;
    if (!amount || numericAmount < LIMITS.min || numericAmount > LIMITS.max)
      return false;
    if (userData && numericAmount > userData.accountBalance) return false;

    switch (selectedMethod.id) {
      case "bank":
        return !!(
          bankData.country &&
          bankData.bankName &&
          bankData.accountName &&
          bankData.accountNumber &&
          bankData.currency &&
          (!IBAN_COUNTRIES.includes(bankData.country) || bankData.iban)
        );
      case "paypal":
        return !!paypalData.email;
      case "payoneer":
        return !!payoneerData.email;
      case "momo":
        return !!(
          momoData.country &&
          momoData.provider &&
          momoData.phoneNumber &&
          momoData.accountHolderName
        );
      default:
        return false;
    }
  };

  const getMethodPayload = () => {
    switch (selectedMethod?.id) {
      case "bank":
        return bankData;
      case "paypal":
        return paypalData;
      case "payoneer":
        return payoneerData;
      case "momo":
        return momoData;
      default:
        return {};
    }
  };

  const handleSendOtp = async () => {
    if (numericAmount < LIMITS.min) {
      toast.error(`Minimum withdrawal amount is $${LIMITS.min}`);
      return;
    }

    if (numericAmount > LIMITS.max) {
      toast.error(`Maximum withdrawal amount is $${LIMITS.max}`);
      return;
    }

    if (userData && numericAmount > userData.accountBalance) {
      toast.error("Insufficient balance");
      return;
    }

    if (!isFormValid()) {
      toast.error("Please complete all required fields correctly");
      return;
    }

    setIsSendingOtp(true);
    try {
      const response = await fetch("/api/withdraw/send-otp-other", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numericAmount,
          method: selectedMethod?.id,
          details: getMethodPayload(),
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

  const handleRequestWithdrawal = () => {
    if (!isFormValid()) {
      toast.error("Please complete all required fields correctly");
      return;
    }
    if (!otp || otp.length !== 4) {
      toast.error("Please enter the 4-digit OTP sent to your email");
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/withdraw/other", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numericAmount,
          fee,
          receiveAmount,
          method: selectedMethod?.id,
          details: getMethodPayload(),
          otp,
          otpExpires,
        }),
      });

      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
        setIsSubmitting(false);
        return;
      }

      setReferenceId(data.withdrawalId || `OWD-${Date.now().toString().slice(-6)}`);
      setShowConfirm(false);
      setShowSuccess(true);

      // Reset form
      setAmount("");
      setOtp("");
      setOtpExpires("");
      setSelectedMethodId(null);
      setBankData({
        country: "",
        bankName: "",
        accountName: "",
        accountNumber: "",
        swift: "",
        iban: "",
        currency: "",
      });
      setPaypalData({ email: "" });
      setPayoneerData({ email: "" });
      setMomoData({ country: "", provider: "", phoneNumber: "", accountHolderName: "" });
      fetchUserData();
    } catch (error) {
      toast.error("Failed to submit withdrawal request");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Withdraw Funds
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-muted-foreground text-sm flex items-center gap-2">
              <ShieldCheck className={`w-4 h-4 shrink-0 ${ACCENT}`} /> Choose a
              payout method and complete the required details
            </p>
            <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07] hidden sm:block" />
          </div>
        </div>

        {/* Method selection */}
        <section className="space-y-3">
          <h3 className={CARD_TITLE}>Select withdrawal method</h3>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WITHDRAW_METHODS.map((method) => (
              <WithdrawMethodCard
                key={method.id}
                method={method}
                selected={selectedMethodId === method.id}
                onClick={() => setSelectedMethodId(method.id)}
              />
            ))}
          </div>
        </section>

        <AnimatePresence mode="wait">
          {selectedMethod && (
            <motion.div
              key={selectedMethod.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col lg:flex-row gap-8"
            >
              {/* Left: Form */}
              <div className="flex-1 min-w-0">
                <div className={`${CARD} p-6 md:p-10 space-y-8`}>
                  <div className="space-y-4">
                    <h3 className={CARD_TITLE}>
                      <Wallet className={`w-4 h-4 ${ACCENT}`} />
                      {selectedMethod.name} details
                    </h3>

                    {selectedMethod.id === "bank" && (
                      <BankTransferForm data={bankData} onChange={setBankData} />
                    )}
                    {selectedMethod.id === "paypal" && (
                      <PayPalForm data={paypalData} onChange={setPaypalData} />
                    )}
                    {selectedMethod.id === "payoneer" && (
                      <PayoneerForm data={payoneerData} onChange={setPayoneerData} />
                    )}
                    {selectedMethod.id === "momo" && (
                      <MobileMoneyForm data={momoData} onChange={setMomoData} />
                    )}
                  </div>

                  {/* Amount */}
                  <div className="space-y-1.5 pt-6 border-t border-border dark:border-white/[0.07]">
                    <div className="flex justify-between items-center px-1">
                      <label className={LABEL}>Withdrawal Amount</label>
                      <p className="text-xs font-medium text-muted-foreground">
                        Available:{" "}
                        <span className={`font-bold ${ACCENT}`}>
                          ${userData?.accountBalance?.toLocaleString() || "0"}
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
                    <div className="flex flex-wrap gap-3 pt-1 px-1">
                      <span className="text-[11px] text-muted-foreground">
                        Min ${LIMITS.min}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Max ${LIMITS.max.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Fee {LIMITS.feePercent}%
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {LIMITS.processingTime}
                      </span>
                    </div>
                  </div>

                  {/* OTP */}
                  <div className="space-y-3 pt-6 border-t border-border dark:border-white/[0.07]">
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

                    <div className="relative">
                      <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className={`${INPUT} px-4 py-3 text-center text-lg font-bold tracking-[0.5em]`}
                        placeholder="****"
                        maxLength={4}
                      />
                    </div>
                  </div>

                  {/* Mobile summary */}
                  {/* <div className="lg:hidden">
                    <WithdrawalSummary
                      method={selectedMethod}
                      amount={numericAmount}
                      fee={fee}
                      receiveAmount={receiveAmount}
                    />
                  </div> */}

                  <button
                    onClick={handleRequestWithdrawal}
                    disabled={!isFormValid() || !otp}
                    className={`${PRIMARY_BTN} py-3.5`}
                  >
                    Request Withdrawal <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right: Summary (desktop) */}
              <div className="w-full lg:w-[360px]">
                <WithdrawalSummary
                  method={selectedMethod}
                  amount={numericAmount}
                  fee={fee}
                  receiveAmount={receiveAmount}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!selectedMethod && (
          <div className="text-center py-16 border border-dashed border-border dark:border-white/15 rounded-3xl">
            <div className={`w-14 h-14 mx-auto mb-3 rounded-full flex items-center justify-center ${TILE}`}>
              <Building2 className={`w-6 h-6 ${ACCENT}`} />
            </div>
            <p className="text-sm font-semibold text-muted-foreground">
              Select a method above to continue
            </p>
          </div>
        )}
      </div>

      <ConfirmationModal
        open={showConfirm}
        method={selectedMethod}
        amount={numericAmount}
        fee={fee}
        receiveAmount={receiveAmount}
        isSubmitting={isSubmitting}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmSubmit}
      />

      <SuccessDialog
        open={showSuccess}
        referenceId={referenceId}
        onClose={() => setShowSuccess(false)}
      />
    </div>
  );
}