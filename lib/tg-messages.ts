import { Db, Document } from 'mongodb';

export const TG_MESSAGE_TYPES = 'tg_message_types';
export const TG_MESSAGE_QUEUE = 'tg_message_queue';
export const TG_MESSAGE_LOG = 'tg_message_log';
export const TG_SCHEDULER_SETTINGS = 'tg_scheduler_settings';
export const TG_SETTINGS_KEY = 'global';

export const BANNER_FILES = [
  'banner1.jfif',
  'banner2.jfif',
  'banner3.jfif',
  'banner4.jfif',
  'banner5.jfif',
  'banner6.jfif',
  'banner7.jfif',
  'banner8.jfif',
];

export const MESSAGE_CATEGORIES = [
  'greeting',
  'engagement',
  'education',
  'analytics',
  'investments',
  'system',
  'announcement',
] as const;

export type ScheduleKind = 'daily' | 'weekly' | 'interval' | 'manual';
export type DynamicKind = 'none' | 'daily_trades' | 'weekly_trades';
export type MediaMode = 'none' | 'banner';
export type RotationMode = 'sequential' | 'random';

export interface TgVariant {
  id: string;
  body: string;
  enabled: boolean;
  event?: string | null;
}

export interface TgSchedule {
  kind: ScheduleKind;
  time?: string; // HH:MM (24h) for daily/weekly
  day?: string; // monday..sunday for weekly
  everyHours?: number; // for interval
  jitterMinutes?: number; // random spread for interval schedules
  graceMinutes?: number; // send window after scheduled time (daily/weekly)
}

export interface TgMedia {
  mode: MediaMode;
  bannerFile?: string | null; // specific banner, or null = rotate all
  rotateBanners?: boolean;
}

export interface TgFooter {
  mode: 'global' | 'custom' | 'none';
  url?: string | null;
}

export interface TgMessageType {
  key: string;
  title: string;
  description: string;
  category: string;
  enabled: boolean;
  schedule: TgSchedule;
  timezone?: string | null; // null -> global default
  media: TgMedia;
  footer?: TgFooter;
  dynamic: DynamicKind;
  rotation: RotationMode;
  variants: TgVariant[];
  autoEvents?: boolean;
  lastSentAt?: string | null;
  lastSentVariantId?: string | null;
  lastTelegramMessageId?: number | null;
  lastError?: string | null;
  sendCount?: number;
  nextSendAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TgSchedulerSettings {
  key: string;
  enabled: boolean;
  timezone: string;
  bannersBaseUrl: string;
  footerEnabled?: boolean;
  footerUrl?: string | null;
  botState?: string | null;
  workerId?: string | null;
  workerUpdatedAt?: string | null;
  updatedAt?: string;
  updatedBy?: string | null;
}

const SIGNATURE = '\n\nSecure Rise | Trade Smart. Manage Risk.';
const SIGNOFF = '\n\nSecure Rise Team';

function v(body: string, event?: string): TgVariant {
  return { id: `var-${Math.random().toString(36).slice(2, 10)}`, body, enabled: true, event: event ?? null };
}

function typeDoc(args: {
  key: string;
  title: string;
  description: string;
  category: string;
  schedule: TgSchedule;
  media?: TgMedia;
  dynamic?: DynamicKind;
  rotation?: RotationMode;
  enabled?: boolean;
  variants: string[] | TgVariant[];
  autoEvents?: boolean;
  footer?: TgFooter;
}): Document {
  const variants: TgVariant[] = args.variants.map((item) =>
    typeof item === 'string' ? v(item) : item
  );
  return {
    key: args.key,
    title: args.title,
    description: args.description,
    category: args.category,
    enabled: args.enabled ?? true,
    schedule: args.schedule,
    timezone: null,
    media: args.media ?? { mode: 'none' },
    footer: args.footer ?? { mode: 'global' },
    dynamic: args.dynamic ?? 'none',
    rotation: args.rotation ?? 'sequential',
    variants,
    autoEvents: args.autoEvents ?? false,
    sendCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Default message catalogue. Seeded into `tg_message_types` on first load —
 * existing documents are never overwritten ($setOnInsert only).
 */
export function defaultMessageTypes(): Document[] {
  return [
    typeDoc({
      key: 'morning_greeting',
      title: 'Good Morning Message',
      description: 'Daily morning greeting for the community.',
      category: 'greeting',
      schedule: { kind: 'daily', time: '07:15' },
      footer: { mode: 'custom', url: 'https://securerise.vercel.app/auth-page/login' },
      variants: [
        `Good morning, Secure Rise community.\n\nA new day brings new opportunities to learn, grow and make better financial decisions.\n\nRemember that successful trading is not about taking every opportunity. It's about recognizing the right opportunities, managing risk and remaining disciplined.\n\nHave a productive day ahead.${SIGNOFF}`,
        `Good morning, Secure Rise family.\n\nThe markets are open and so is your potential. Start the day with a clear plan, protect your capital and trade only when your strategy confirms an opportunity.\n\nDiscipline first. Profits follow.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'afternoon_greeting',
      title: 'Good Afternoon Message',
      description: 'Midday check-in and patience reminder.',
      category: 'greeting',
      schedule: { kind: 'daily', time: '13:00' },
      enabled: true,
      footer: { mode: 'custom', url: 'https://securerise.vercel.app/auth-page/login' },
      variants: [
        `Good afternoon, Secure Rise community.\n\nAs the day progresses, remember that patience is an important part of trading.\n\nDon't rush decisions, don't chase losses and always respect your risk limits.\n\nStay focused and trade responsibly.${SIGNOFF}`,
        `Good afternoon, traders.\n\nHalf the day is gone — that is exactly why discipline matters more than activity.\n\nIf the market is not giving you a clean setup, doing nothing is a valid position.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'evening_greeting',
      title: 'Good Evening Message',
      description: 'End-of-day reflection message.',
      category: 'greeting',
      schedule: { kind: 'daily', time: '19:30' },
      footer: { mode: 'custom', url: 'https://securerise.vercel.app/auth-page/login' },
      variants: [
        `Good evening, Secure Rise community.\n\nAnother day is coming to an end. Take some time to review your progress, reflect on your decisions and identify areas where you can improve.\n\nRemember, consistency and discipline matter more than a single profitable day.\n\nHave a peaceful evening.${SIGNOFF}`,
        `Good evening, Secure Rise.\n\nBefore you close the day, ask yourself one question: did you follow your plan today?\n\nProgress is built on process, not on any single result.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'motivational_quote',
      title: 'Motivational Quote',
      description: 'Rotating motivational quotes to keep the channel active.',
      category: 'engagement',
      schedule: { kind: 'interval', everyHours: 7, jitterMinutes: 90 },
      rotation: 'random',
      variants: [
        `MOTIVATION\n\nDiscipline is the bridge between goals and achievement. In trading, it is the only edge that cannot be taken away from you.${SIGNATURE}`,
        `MOTIVATION\n\nThe goal is not to be right every time. The goal is to manage the times you are wrong better than anyone else.${SIGNATURE}`,
        `MOTIVATION\n\nSmall consistent gains, protected by strict risk rules, compound into serious growth over time.${SIGNATURE}`,
        `MOTIVATION\n\nPatience is not waiting for the market — it is waiting for YOUR setup. There is a difference.${SIGNATURE}`,
        `MOTIVATION\n\nEvery professional trader has lost. What separates them is what they do immediately after a loss: they follow the plan.${SIGNATURE}`,
        `MOTIVATION\n\nYour capital is your business. Treat it like one — never risk what you cannot afford to lose.${SIGNATURE}`,
        `MOTIVATION\n\nConsistency beats intensity. A modest edge applied every day beats a reckless win once a week.${SIGNATURE}`,
        `MOTIVATION\n\nThe market will still be there tomorrow. Your risk management cannot wait until tomorrow.${SIGNATURE}`,
        `MOTIVATION\n\nTrust the process. Trust your rules. Trust yourself — in that order.${SIGNATURE}`,
        `MOTIVATION\n\nToday's lesson becomes tomorrow's edge. Review, adapt, improve.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'discipline_reminder',
      title: 'Discipline Reminder',
      description: 'Trading discipline and mindset reminders.',
      category: 'engagement',
      schedule: { kind: 'interval', everyHours: 30, jitterMinutes: 240 },
      rotation: 'random',
      variants: [
        `TRADING DISCIPLINE\n\nThe goal isn't to trade every market movement. The goal is to follow your strategy, respect your limits and remain disciplined.${SIGNATURE}`,
        `REMINDER FOR EVERY TRADER\n\nNever measure your trading ability by one profitable trade or one losing trade. Look at your consistency over time.${SIGNATURE}`,
        `DISCIPLINE CHECK\n\nBefore every decision, ask: "Does this trade follow my plan?" If the answer is no, the answer is no.${SIGNATURE}`,
        `RISK REMINDER\n\nA single emotional decision can erase weeks of disciplined trading. Protect the process first.${SIGNATURE}`,
        `MINDSET\n\nLosses are tuition. The only real failure is refusing to learn from them.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'risk_management_tip',
      title: 'Risk Management Tip',
      description: 'Daily risk management tips. Rotate through the pool.',
      category: 'education',
      schedule: { kind: 'interval', everyHours: 36, jitterMinutes: 240 },
      rotation: 'sequential',
      variants: [
        `RISK MANAGEMENT TIP\n\nNever increase your stake just because you experienced a loss. Losses are part of trading — increasing your stake emotionally can turn a manageable loss into a much bigger problem. Protect your capital first.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nAlways establish your Stop Loss before starting a trading session. Your Stop Loss is there to protect you when the market doesn't move in your expected direction. Never trade without knowing how much you are prepared to lose.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nTake Profit is just as important as Stop Loss. Set realistic targets and avoid allowing greed to influence your trading decisions. Discipline is a strategy too.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nPosition sizing is not optional. Risking too much on a single trade can end your trading journey regardless of how good your strategy is.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nNever trade with money you need for essentials. Trading capital should be money you can afford to lose completely.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nConsecutive losses happen to every trader. The correct response is to pause and review — never to chase recovery with bigger stakes.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nKnow your maximum daily loss before you start trading. When you hit it, you are done for the day. No exceptions.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nOvertrading is a silent account killer. Sometimes the most profitable decision is to close the charts and walk away.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nWrite down your risk rules and follow them even on your worst days. Emotion is temporary; your rules are permanent.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nDiversify your exposure, but never confuse diversification with lack of a plan. Every market you touch should have a reason.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nIf you cannot explain why you entered a trade in one sentence, you entered it for the wrong reason.${SIGNATURE}`,
        `RISK MANAGEMENT TIP\n\nRevenge trading after a loss is how small losses become account-ending losses. The market will offer another opportunity — protect what you have.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'trading_education',
      title: 'Trading Education',
      description: 'Educational trading concepts to help subscribers learn.',
      category: 'education',
      schedule: { kind: 'interval', everyHours: 42, jitterMinutes: 300 },
      rotation: 'sequential',
      variants: [
        `TRADING EDUCATION\n\nWhat is Martingale?\n\nMartingale is a staking approach where the stake increases following a losing trade in an attempt to recover previous losses. However, this approach carries significant risk — a sequence of losses can rapidly increase the capital required. Always establish a maximum number of recovery steps and a maximum stake. Trade with a plan, never with desperation.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhat is Stop Loss?\n\nA Stop Loss is a predefined exit point that closes a trade when the market moves against your position beyond a set limit. It exists to protect your capital when price action does not follow your expectation. A trader without a stop loss is not managing risk — they are hoping.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhat is Take Profit?\n\nTake Profit is a predefined exit point that closes a trade once your target is reached. It locks in gains before greed tempts you to hold longer. Setting targets before entry removes emotion from the exit decision.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhat is Volatility?\n\nVolatility measures how much and how fast price moves. Higher volatility creates more trading opportunities but also increases risk. Always adjust your expectations — and your risk — to the market you are trading.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhat is Risk-to-Reward Ratio?\n\nRisk-to-reward compares what you stand to lose versus what you stand to gain on a trade. A good ratio means your potential reward justifies the risk. Profitable trading is not about winning every trade — it is about winning more than you lose over time.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhat is a Trading Strategy?\n\nA strategy is a set of rules that tells you when to enter and exit a trade. Without rules, every decision is emotional. With rules, every decision is repeatable — and repeatability is what compounds into results.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhy Consecutive Losses Happen\n\nMarkets can stay against your position for several trades in a row. This is normal and does not mean your strategy is broken. What matters is whether your risk rules survive the streak — they should.${SIGNATURE}`,
        `TRADING EDUCATION\n\nDemo vs Live Accounts\n\nA demo account lets you test strategies with virtual funds before risking real capital. It is for learning the mechanics and discipline of trading — not proof that a strategy will always win.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhy Profitable Days Don't Guarantee Future Profits\n\nEvery trading day is independent. Past results — good or bad — do not predict the next trade. Anyone claiming otherwise is selling certainty that does not exist.${SIGNATURE}`,
        `TRADING EDUCATION\n\nWhat is Overtrading?\n\nOvertrading means taking more trades than your strategy requires — usually driven by boredom or the urge to "make back" losses. Fewer, higher-quality setups almost always beat constant activity.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'market_observation',
      title: 'Market Observation',
      description: 'General market commentary and observations.',
      category: 'engagement',
      schedule: { kind: 'interval', everyHours: 20, jitterMinutes: 180 },
      rotation: 'random',
      variants: [
        `MARKET OBSERVATION\n\nToday's observation is focused on volatility and price movement. Increased volatility can create opportunities, but it can also increase trading risk. Avoid entering trades simply because the market is moving quickly — wait for your strategy's conditions to be satisfied.${SIGNATURE}`,
        `MARKET OBSERVATION\n\nVolatility indices move fast in both directions. Speed is not an edge — structure is. Trade the setup, not the noise.${SIGNATURE}`,
        `MARKET OBSERVATION\n\nSome sessions are made for patience, not action. Recognizing a low-quality market environment is a skill professional traders use daily.${SIGNATURE}`,
        `MARKET OBSERVATION\n\nWhen markets move sharply, emotional traders chase. Disciplined traders wait for confirmation. The difference shows up in the long run.${SIGNATURE}`,
        `MARKET OBSERVATION\n\nMarket conditions change constantly. Strategies that work in one environment may struggle in another — adaptation and risk control matter more than any single signal.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'daily_analytics',
      title: "Today's Trade Analytics",
      description: 'End-of-day summary of bot trading activity. Uses live data.',
      category: 'analytics',
      schedule: { kind: 'daily', time: '22:00' },
      dynamic: 'daily_trades',
      media: { mode: 'banner', rotateBanners: true },
      variants: [
        `DAILY TRADE REPORT — {{date}}\n\nToday's automated trading summary:\n\n• Total trades: {{totalTrades}}\n• Winning trades: {{wins}}\n• Losing trades: {{losses}}\n• Win rate: {{winRate}}%\n• Gross profit: {{grossProfit}}\n• Gross losses: {{grossLoss}}\n• Net P/L: {{netProfitLoss}}\n\nEvery trade counts, whether profitable or not. Our focus remains on disciplined execution, risk management and continuous strategy evaluation.\n\nPast performance does not guarantee future results.${SIGNATURE}`,
        `SECURE RISE — DAILY ACTIVITY REPORT\n\n{{date}} session recap:\n\nTrades executed: {{totalTrades}}\nWins: {{wins}} | Losses: {{losses}}\nWin rate: {{winRate}}%\nNet result: {{netProfitLoss}}\n\nNot every day is about profit — every day is about process. The engine keeps monitoring, keeps following its rules, and keeps the risk controlled.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'weekly_analytics',
      title: 'Weekly Performance Report',
      description: 'Weekly aggregate of bot trading performance.',
      category: 'analytics',
      schedule: { kind: 'weekly', day: 'sunday', time: '18:00' },
      dynamic: 'weekly_trades',
      media: { mode: 'banner', rotateBanners: true },
      variants: [
        `SECURE RISE — WEEKLY PERFORMANCE REPORT\n\n{{date}} — weekly summary of automated trading activity:\n\n• Total trades: {{totalTrades}}\n• Winning trades: {{wins}}\n• Losing trades: {{losses}}\n• Win rate: {{winRate}}%\n• Gross profit: {{grossProfit}}\n• Gross losses: {{grossLoss}}\n• Net P/L: {{netProfitLoss}}\n• Markets traded: {{markets}}\n\nEvery trade counts, whether profitable or not. Our focus remains on disciplined execution, risk management and continuous strategy evaluation.\n\nPast performance does not guarantee future results.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'investment_plans',
      title: 'Investment Plans',
      description: 'Showcase the available investment plans and how they work.',
      category: 'investments',
      schedule: { kind: 'interval', everyHours: 26, jitterMinutes: 180 },
      rotation: 'random',
      variants: [
        `INVESTMENT PLANS\n\nSecure Rise offers structured investment plans starting from $300, with 14-day terms and daily ROI credited to your balance every 24 hours.\n\nChoose the tier that fits your goals — from Starter Rise to Secure Partner. Principal and earnings are returned according to your plan terms.${SIGNATURE}`,
        `BUILD WEALTH ON SECURE RISE\n\nOur investment plans let your capital work while our trading engine operates. Invest from $300, earn daily ROI payouts, and withdraw according to your plan schedule.${SIGNATURE}`,
        `DID YOU KNOW?\n\nSecure Rise investment plans run on 14-day cycles with ROI credited daily. Higher tiers unlock perks like priority support, dedicated management and faster withdrawals.${SIGNATURE}`,
        `YOUR MONEY, WORKING FOR YOU\n\nInstead of letting funds sit idle, put them into a Secure Rise investment plan. Daily ROI, clear terms, and a platform built on disciplined automated trading.${SIGNATURE}`,
        `INVESTMENT HIGHLIGHT\n\nSeven plan tiers. One goal: consistent daily returns. Start from $300 — visit your dashboard to explore the plans and activate yours today.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'platform_transparency',
      title: 'How We Make Money',
      description: 'Explains what happens to deposited funds — trading profits fund ROI payouts.',
      category: 'investments',
      schedule: { kind: 'interval', everyHours: 52, jitterMinutes: 360 },
      rotation: 'random',
      variants: [
        `HOW SECURE RISE WORKS\n\nWhen you fund your account, those funds are deployed into our automated trading operations on volatility markets. Profits generated from trading are what fund the ROI payouts on investment plans.\n\nIn simple terms: the engine trades, profits are distributed to investors as planned, and discipline keeps the system running.${SIGNATURE}`,
        `TRANSPARENCY UPDATE\n\nA common question: "What do you do with my money?" Here's the honest answer — deposits are used to trade the markets through our automated engine. When the engine profits, investors receive their scheduled returns. Risk is managed through strict rules, stop losses and position limits.${SIGNATURE}`,
        `PLATFORM INSIGHT\n\nSecure Rise is not a savings account — it's a trading-powered investment platform. Your capital participates in automated market activity, and plan returns are paid from trading performance. Always understand the risk before you invest.${SIGNATURE}`,
        `BEHIND THE SCENES\n\nEvery deposit strengthens the trading pool. The engine executes disciplined, rules-based trades on volatility indices — no gambling, no emotion. Profits flow back to investors as daily ROI and to the platform as operations continue.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'referral_program',
      title: 'Referral Program',
      description: 'Promotes the referral program — earn XP, convert to USDT.',
      category: 'investments',
      schedule: { kind: 'interval', everyHours: 30, jitterMinutes: 240 },
      rotation: 'random',
      media: { mode: 'banner', rotateBanners: true },
      variants: [
        `REFERRAL PROGRAM\n\nKnow someone who should be on Secure Rise? Share your referral link and earn 100 XP for every friend who joins.\n\nXP converts to USDT anytime — 100 XP = $2. The more you share, the more you earn.${SIGNATURE}`,
        `EARN WITH EVERY REFERRAL\n\nYour network can work for you. Refer new members to Secure Rise and collect XP rewards that you can redeem as USDT directly from your dashboard.${SIGNATURE}`,
        `GROW YOUR XP BALANCE\n\nReferrals aren't the only way to earn XP — daily activity, achievements and predictions all add up. Redeem your XP for USDT whenever you're ready.${SIGNATURE}`,
        `INVITE & EARN\n\nEvery referral earns you 100 XP. Stack referrals, stack XP, and convert to USDT at any time. Check your dashboard for your personal referral link.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'deposit_options',
      title: 'Deposit Options',
      description: 'Reminds members how to fund their account — crypto and gift cards.',
      category: 'investments',
      schedule: { kind: 'interval', everyHours: 72, jitterMinutes: 480 },
      rotation: 'random',
      variants: [
        `FUND YOUR ACCOUNT\n\nGetting started on Secure Rise is simple — deposit via crypto or gift card from your dashboard, then choose between trading with the bot or activating an investment plan.${SIGNATURE}`,
        `DEPOSIT OPTIONS\n\nWe support crypto deposits and gift card funding. Once your balance is credited, you can trade manually, run the automated bot, or invest in one of our plans.${SIGNATURE}`,
        `READY TO GROW?\n\nFund your Secure Rise account today and put your money to work — automated trading, daily ROI investment plans, and a referral program that pays you back.${SIGNATURE}`,
      ],
    }),
    typeDoc({
      key: 'system_update',
      title: 'System & Bot Status',
      description: 'Trading engine status announcements. Auto-detects bot state changes.',
      category: 'system',
      schedule: { kind: 'manual' },
      autoEvents: true,
      rotation: 'random',
      variants: [
        v(`TRADING SYSTEM UPDATE\n\nAutomated trading service is now active. The engine is monitoring the available volatility markets and will only execute trades when its configured strategy conditions are satisfied.\n\nRemember: not trading is sometimes the best trading decision.${SIGNATURE}`, 'started'),
        v(`TRADING SYSTEM UPDATE\n\nAutomated trading service has resumed after a pause. Market monitoring is active and strategy rules remain in effect.${SIGNATURE}`, 'resumed'),
        v(`TRADING SYSTEM UPDATE\n\nTrading activity has been temporarily paused. Open positions continue to be managed and settled automatically. We will resume monitoring when ready.${SIGNATURE}`, 'paused'),
        v(`TRADING SYSTEM UPDATE\n\nThe automated trading engine is currently idle — no qualifying setups detected. The system continues monitoring markets in the background.${SIGNATURE}`, 'stopped'),
        v(`SECURE RISE UPDATE\n\nOur automated trading engine is monitoring the available volatility markets. It only executes trades when its configured strategy conditions are satisfied — patience is part of the strategy.${SIGNATURE}`, 'monitoring'),
        v(`MAINTENANCE NOTICE\n\nScheduled maintenance may briefly interrupt automated trading activity. Open positions are unaffected and will settle normally. We appreciate your patience.${SIGNATURE}`, 'maintenance'),
        v(`IMPORTANT NOTICE\n\nThis is an important update from the Secure Rise team. Please review the details carefully and reach out through our official channels if you have questions.${SIGNATURE}`, 'manual'),
      ],
    }),
    typeDoc({
      key: 'announcement',
      title: 'Announcements',
      description: 'Manual announcements — features, plans, maintenance, policies.',
      category: 'announcement',
      schedule: { kind: 'manual' },
      rotation: 'sequential',
      media: { mode: 'banner', rotateBanners: true },
      variants: [
        `ANNOUNCEMENT\n\nWelcome to the Secure Rise community. We are building a disciplined, transparent approach to automated trading. Stay tuned — updates, insights and performance reports will be shared here regularly.${SIGNATURE}`,
        `ANNOUNCEMENT\n\nReminder: this channel shares automated trading activity, market insights and education. Always do your own research and never invest more than you can afford to lose.${SIGNATURE}`,
      ],
    }),
  ];
}

export function defaultSchedulerSettings(): Document {
  return {
    key: TG_SETTINGS_KEY,
    enabled: true,
    timezone: 'Africa/Lagos',
    bannersBaseUrl: '',
    footerEnabled: true,
    footerUrl: 'https://securerise.vercel.app',
    botState: null,
    workerId: null,
    workerUpdatedAt: null,
    updatedAt: new Date(),
    updatedBy: null,
  };
}

/** Insert default types/settings if missing. Never overwrites existing docs. */
export async function ensureDefaultMessageTypes(db: Db): Promise<void> {
  const types = db.collection(TG_MESSAGE_TYPES);
  for (const doc of defaultMessageTypes()) {
    await types.updateOne({ key: doc.key }, { $setOnInsert: doc }, { upsert: true });
  }
  const settingsCol = db.collection(TG_SCHEDULER_SETTINGS);
  await settingsCol.updateOne(
    { key: TG_SETTINGS_KEY },
    { $setOnInsert: defaultSchedulerSettings() },
    { upsert: true }
  );
  // Heal docs created by the worker before defaults existed — fill only
  // missing fields, never overwrite values the admin has set.
  const existing = await settingsCol.findOne({ key: TG_SETTINGS_KEY });
  if (existing) {
    const heal: Record<string, unknown> = {};
    if (existing.enabled === undefined || existing.enabled === null) heal.enabled = true;
    if (!existing.timezone) heal.timezone = 'Africa/Lagos';
    if (existing.footerEnabled === undefined || existing.footerEnabled === null) heal.footerEnabled = true;
    if (!existing.footerUrl) heal.footerUrl = 'https://securerise.vercel.app';
    if (Object.keys(heal).length) {
      await settingsCol.updateOne({ key: TG_SETTINGS_KEY }, { $set: heal });
    }
  }

  // Heal message types seeded before the footer field existed.
  const LOGIN_URL = 'https://securerise.vercel.app/auth-page/login';
  const greetingKeys = ['morning_greeting', 'afternoon_greeting', 'evening_greeting'];
  await types.updateMany(
    { footer: { $exists: false }, key: { $in: greetingKeys } },
    { $set: { footer: { mode: 'custom', url: LOGIN_URL } } }
  );
  await types.updateMany(
    { footer: { $exists: false }, key: { $nin: greetingKeys } },
    { $set: { footer: { mode: 'global' } } }
  );
}
