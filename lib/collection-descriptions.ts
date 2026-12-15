// Human-readable descriptions for known MongoDB collections in the
// 'secure-rise' database. Used by the admin Danger Zone page so admins
// understand what they are deleting. Unknown collections get a generic label.

export const COLLECTION_DESCRIPTIONS: Record<string, string> = {
  // ---- Core app ----
  users:
    "User accounts — profiles, roles (admin/user), balances, deposit/withdrawal totals, active flags. Deleting this logs everyone out and wipes balances.",
  sessions:
    "NextAuth/session records if present. Deleting forces all users to log in again.",

  // ---- Finance ----
  deposits:
    "Crypto deposit requests and their status (pending/approved/rejected). Deleting removes deposit history but does NOT refund anything on-chain.",
  withdrawals:
    "User crypto withdrawal requests and payout status.",
  otherWithdrawals:
    "Non-crypto / other-type payout requests.",
  investments:
    "User investment plans and positions (capital, profit, status).",
  giftcards:
    "Gift card records used for deposits.",
  gifts:
    "Gift/promo records awarded to users.",
  xpredemptions:
    "Promo/referral code redemptions.",

  // ---- KYC & compliance ----
  kyc:
    "KYC verification submissions (documents, status, review notes).",

  // ---- Engagement ----
  chatConversations:
    "Live-chat conversations between users and admins, including messages.",
  notifications:
    "In-app notification records for users.",
  contactMessages:
    "Messages submitted through the public contact form.",
  referrals:
    "Referral relationships between users.",
  referralmilestones:
    "Referral milestone achievements.",
  userachievements:
    "Achievement badges earned by users.",
  userxp:
    "User XP / points ledger.",
  predictions:
    "Prediction-market style entries if enabled.",
  alertsettings:
    "User-configured live price/API alerts.",

  // ---- Trading bot (SECURE_RISE_BOT worker) ----
  market_instruments:
    "Tradable instrument catalogue fetched from Deriv (symbols, pending status). Refreshed automatically by the bot.",
  market_ticks:
    "Raw real-time market tick data collected from Deriv. High volume — safe to clear, repopulates instantly.",
  delayed_market_ticks:
    "Delayed-feed market ticks (50-60s delay feed used by the strategy). Repopulates automatically.",
  market_candles:
    "OHLC candles aggregated from ticks for charting/analysis. Rebuilt automatically.",
  market_status:
    "Market/collector status keys written by the bot worker.",
  worker_leases:
    "Single-instance leader-lock leases. Clearing is safe — the bot re-acquires on next cycle.",
  bot_configs:
    "Per-user bot configuration (strategy version, stake, symbols, enabled state). Deleting resets users' bot settings.",
  bot_transactions:
    "Bot trade/contract records — every simulated contract opened and its result.",
  bot_ledger:
    "Bot balance ledger — stake deductions, payouts, running balances per user.",
  bot_activity_logs:
    "Bot audit/activity log entries.",
  auto_bot_configs:
    "Auto-bot session schedules per user (morning/afternoon/night windows, live-only mode).",
  telegram_reports:
    "Generated trading report records queued/sent to Telegram.",
  telegram_report_settings:
    "Telegram report generation settings (keys/flags).",
  "telegram_report_images.files":
    "GridFS file metadata for report images sent to Telegram.",
  "telegram_report_images.chunks":
    "GridFS binary chunks for report images.",
  tg_message_types:
    "Definitions of scheduled Telegram channel message types (schedule, variants, media).",
  tg_message_queue:
    "Outgoing Telegram message queue — pending/scheduled sends.",
  tg_message_log:
    "Log of Telegram messages already sent (ids, variant, errors).",
  tg_scheduler_settings:
    "Telegram scheduler global settings (enabled flag, timezone, footer, banners URL).",
};

export function describeCollection(name: string): string {
  return (
    COLLECTION_DESCRIPTIONS[name] ??
    "Custom or unrecognized collection — inspect before deleting."
  );
}
