"use client";
import React, { useState, useEffect } from "react";
import { X, DollarSign, TrendingUp, Calendar, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

interface InvestmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    id: number;
    name: string;
    min: number;
    max: number | null;
    roi: number;
    duration: number;
  };
  userBalance: number;
  onConfirm: (planId: number, amount: number) => Promise<void>;
}

export default function InvestmentModal({
  isOpen,
  onClose,
  plan,
  userBalance,
  onConfirm,
}: InvestmentModalProps) {
  const [amount, setAmount] = useState<string | number>(plan.min);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Reset state whenever a different plan is opened
  useEffect(() => {
    setAmount(plan.min);
    setShowSuccess(false);
    setIsProcessing(false);
  }, [plan.id, isOpen]);

  if (!isOpen) return null;

  const numericAmount =
    typeof amount === "string" ? (amount === "" ? 0 : Number(amount)) : amount;
  const dailyEarnings = numericAmount * (plan.roi / 100);
  const totalProfit = dailyEarnings * plan.duration;
  const totalReturn = numericAmount + totalProfit;

  const handleConfirm = async () => {
    if (numericAmount < plan.min) {
      toast.error(`Minimum investment is $${plan.min}`);
      return;
    }

    if (plan.max && numericAmount > plan.max) {
      toast.error(`Maximum investment is $${plan.max}`);
      return;
    }

    if (numericAmount > userBalance) {
      toast.error("Insufficient balance. Please deposit funds first.");
      return;
    }

    setIsProcessing(true);
    try {
      await onConfirm(plan.id, numericAmount);
      setShowSuccess(true);
    } catch (error) {
      console.error("Investment error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to create investment");
    } finally {
      setIsProcessing(false);
    }
  };

  // Success Modal
  if (showSuccess) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-background/80 backdrop-blur-sm px-4" onClick={() => {
        setShowSuccess(false);
        onClose();
      }}>
        <div
          className="bg-card border border-border rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
          style={{ animation: "popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Animated checkmark */}
          <div className="mx-auto mb-5 h-20 w-20 rounded-full bg-green-500/10 border-2 border-green-500/30 flex items-center justify-center">
            <svg
              className="h-9 w-9 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-1">Investment Successful! 🎉</h3>
          <p className="text-muted-foreground text-sm mb-6">
            You successfully invested <span className="text-emerald-600 dark:text-emerald-400 font-bold">${numericAmount.toFixed(2)}</span> in{" "}
            <span className="text-foreground font-semibold">{plan.name}</span>.
          </p>
          <div className="bg-muted/50 rounded-2xl p-4 mb-6 text-left space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Investment Plan</span>
              <span className="text-foreground font-semibold">{plan.name}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Amount</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold text-base">${numericAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Daily Return</span>
              <span className="text-foreground font-semibold">+${dailyEarnings.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Duration</span>
              <span className="text-foreground font-semibold">{plan.duration} days</span>
            </div>
          </div>
          <button
            onClick={() => {
              setShowSuccess(false);
              onClose();
            }}
            className="w-full py-3 rounded-full bg-[#0d3b2e] border border-emerald-400/30 text-emerald-100 font-extrabold text-sm hover:bg-[#11503d] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-500 flex items-center justify-center p-4" onClick={() => !isProcessing && onClose()}>
      <div className="bg-card border border-border rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold uppercase tracking-tighter">
                  Confirm Investment
                </h3>
                <p className="text-sm text-muted-foreground">{plan.name}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-xl transition-colors"
              disabled={isProcessing}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Investment Amount */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">
              Investment Amount
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="number"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value === "" ? "" : Number(e.target.value))
                }
                min={plan.min}
                max={plan.max || userBalance}
                className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl text-foreground focus:border-emerald-500/60 focus:outline-none transition-colors"
                disabled={isProcessing}
              />
            </div>
            <div className="flex justify-between mt-2 text-[9px] text-muted-foreground">
              <span>Min: ${plan.min}</span>
              <span>Max: ${plan.max || userBalance}</span>
            </div>
          </div>

          {/* Returns Summary */}
          <div className="bg-muted/30 rounded-2xl p-4 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-widest">
              Projected Returns
            </h4>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Daily Earnings</span>
                <span className="font-bold text-emerald-500 dark:text-emerald-400">
                  +${dailyEarnings.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-bold">{plan.duration} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Profit</span>
                <span className="font-bold text-emerald-500 dark:text-emerald-400">
                  +${totalProfit.toFixed(2)}
                </span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex justify-between text-base">
                <span className="font-bold">Total Return</span>
                <span className="font-bold text-emerald-500 dark:text-emerald-400">
                  ${totalReturn.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Plan Details */}
          <div className="bg-emerald-950 text-emerald-50 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {plan.roi}% Daily ROI
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {plan.duration}-Day Plan
              </span>
            </div>
          </div>

          {/* Balance Warning */}
          {numericAmount > userBalance && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3">
              <p className="text-[10px] text-destructive font-bold uppercase text-center">
                Insufficient balance! Current: ${userBalance.toFixed(2)}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-border">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="py-3 px-4 border cursor-pointer border-border text-foreground rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-muted transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={
                isProcessing ||
                numericAmount > userBalance ||
                numericAmount < plan.min
              }
              className="py-3 px-4 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-900 cursor-pointer text-emerald-50 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-emerald-100/30 border-t-emerald-100 rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <DollarSign className="w-4 h-4" />
                  Invest ${numericAmount.toFixed(2)}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
