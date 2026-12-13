"use client";

import React from "react";
import { X, Trash2, AlertTriangle } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning";
  isLoading?: boolean;
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger",
  isLoading = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!isLoading) {
      onConfirm();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-100 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-card border border-border rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300 dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              type === "danger" ? "bg-red-500/15" : "bg-amber-500/15"
            }`}>
              {type === "danger" ? (
                <Trash2 className="h-4 w-4 text-red-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground uppercase tracking-tight leading-none">
                {title}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary cursor-pointer rounded-lg transition-colors"
            disabled={isLoading}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {message}
          </p>

          {/* Warning Box for Danger Type */}
          {type === "danger" && (
            <div className="mt-4 p-4 bg-red-500/[0.07] border border-red-500/20 rounded-2xl">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-red-500/15 rounded-full flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-3 h-3 text-red-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-[11px] font-bold text-red-400 uppercase tracking-tight leading-none">
                    This action cannot be undone
                  </h3>
                  <p className="text-[9px] text-red-400/80 font-medium mt-1">
                    Please be certain before proceeding.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-border bg-secondary/20">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 cursor-pointer border border-border bg-card text-foreground py-3 px-4 rounded-full font-bold hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-1 py-3 px-4 cursor-pointer rounded-full font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2 ${
              type === "danger"
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-amber-600 text-white hover:bg-amber-700"
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{confirmText}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
