"use client";

import React, { useEffect, useState } from "react";
import {
  Copy,
  Check,
  Link as LinkIcon,
  Mail,
  Share2,
  UserPlus,
  Users,
  Star,
  HeartHandshake,
  Lock,
  Info,
  Heart,
  Ticket,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

// ─── DESIGN TOKENS (same family as gift-member / my-investments) ─────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "bg-muted/50 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-2xl";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 " +
  "bg-[#0d3b2e] text-emerald-100 border border-emerald-400/30 text-xs font-bold " +
  "hover:bg-emerald-800/60 transition-colors cursor-pointer";

const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 " +
  "bg-muted/40 dark:bg-white/[0.04] border border-border dark:border-white/[0.08] " +
  "text-foreground text-xs font-semibold hover:bg-muted dark:hover:bg-white/[0.08] " +
  "transition-colors cursor-pointer";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── DATA (fetched from /api/user-dashboard/referrals) ───────────────────────
type Referral = {
  id: string;
  name: string;
  avatar?: string;
  note: string;
  status: "Qualified" | "Verified" | "Invited";
};

type ApiMilestone = {
  id: string;
  title: string;
  referrals: number;
  lp: number;
  entries: number;
  icon: string;
  unlocked: boolean;
};

type ReferralData = {
  referralLink: string;
  qrCode: string;
  stats: { invited: number; verified: number; qualified: number };
  milestones: ApiMilestone[];
  referrals: Referral[];
};

type Milestone = {
  id: string;
  title: string;
  referrals: number;
  lp: number;
  entries: number;
  icon: React.ElementType;
};

const DEFAULT_MILESTONES: Milestone[] = [
  { id: "m1", title: "First Milestone", referrals: 3, lp: 100, entries: 3, icon: UserPlus },
  { id: "m2", title: "Building Momentum", referrals: 5, lp: 200, entries: 5, icon: Users },
  { id: "m3", title: "Referral Pro", referrals: 10, lp: 500, entries: 15, icon: Star },
  { id: "m4", title: "Prestige Ambassador", referrals: 25, lp: 1500, entries: 50, icon: HeartHandshake },
];

const MILESTONE_ICONS: Record<string, React.ElementType> = {
  "user-plus": UserPlus,
  users: Users,
  star: Star,
  "heart-handshake": HeartHandshake,
};

const STEPS = [
  {
    icon: UserPlus,
    text: (
      <>
        Your friend creates their account with your link <b className="text-foreground">(invited)</b>
      </>
    ),
  },
  {
    icon: Mail,
    text: (
      <>
        They verify their email address <b className="text-foreground">(verified)</b>
      </>
    ),
  },
  {
    icon: Check,
    text: (
      <>
        They finish onboarding and become an active member <b className="text-foreground">(qualified)</b>
      </>
    ),
  },
];

// ─── SMALL PIECES ────────────────────────────────────────────────────────────
function XLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function ProgressRing({ value, total }: { value: number; total: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, total ? value / total : 0);
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg viewBox="0 0 44 44" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" strokeWidth="3" className="stroke-emerald-500/15" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-emerald-400"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <UserPlus className={`h-4 w-4 ${ACCENT}`} />
    </div>
  );
}

function RewardChips({ lp, entries }: { lp: number; entries: number }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-foreground ${TILE}`}>
        <Heart className={`h-3 w-3 ${ACCENT}`} />+{lp.toLocaleString()} LP
      </span>
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-foreground ${TILE}`}>
        <Ticket className="h-3 w-3 text-muted-foreground" />+{entries} entries
      </span>
    </div>
  );
}

const initials = (name: string) =>
  name
    .replace(/[^a-zA-Z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// ─── PAGE ────────────────────────────────────────────────────────────────────
const ReferralPage = () => {
  const [copied, setCopied] = useState(false);
  const [data, setData] = useState<ReferralData | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>(DEFAULT_MILESTONES);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user-dashboard/referrals")
      .then((res) => res.json())
      .then((json) => {
        if (cancelled || !json.success) return;
        setData(json.data);
        if (Array.isArray(json.data.milestones)) {
          setMilestones(
            json.data.milestones.map((m: ApiMilestone) => ({
              id: m.id,
              title: m.title,
              referrals: m.referrals,
              lp: m.lp,
              entries: m.entries,
              icon: MILESTONE_ICONS[m.icon] ?? UserPlus,
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const referralLink = data?.referralLink ?? "";
  const stats = data?.stats ?? { invited: 0, verified: 0, qualified: 0 };
  const referrals = data?.referrals ?? [];
  const { invited, verified, qualified } = stats;

  // Next milestone that isn't unlocked yet
  const nextIdx = milestones.findIndex((m) => qualified < m.referrals);
  const next = nextIdx === -1 ? null : milestones[nextIdx];
  const remaining = next ? next.referrals - qualified : 0;

  const qrSrc =
    data?.qrCode ??
    `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(
      referralLink
    )}`;

  const shareText = "Join me and start trading — use my invite link:";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleMore = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Join me", text: shareText, url: referralLink });
        return;
      } catch {}
    }
    handleCopy();
  };

  const openUrl = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

  const shareButtons = [
    {
      label: "WhatsApp",
      icon: <MessageCircle className="h-3.5 w-3.5" />,
      onClick: () => openUrl(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${referralLink}`)}`),
    },
    {
      label: "Email",
      icon: <Mail className="h-3.5 w-3.5" />,
      onClick: () => {
        window.location.href = `mailto:?subject=${encodeURIComponent("Join me")}&body=${encodeURIComponent(
          `${shareText} ${referralLink}`
        )}`;
      },
    },
    {
      label: "Post on X",
      icon: <XLogo className="h-3.5 w-3.5" />,
      onClick: () =>
        openUrl(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(
            referralLink
          )}`
        ),
    },
    { label: "More", icon: <Share2 className="h-3.5 w-3.5" />, onClick: handleMore },
  ];

  return (
    <div className="w-full pt-4 md:pt-8">
      <div className="mx-auto mb-5 max-w-5xl space-y-5 lg:mb-0">
        {/* ───────── Referral link card ───────── */}
        <section className={`${CARD} p-5 md:p-6`}>
          <div className="flex flex-col gap-6 md:flex-row md:items-stretch md:justify-between">
            <div className="min-w-0 flex-1">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${GREEN_TILE} ${ACCENT}`}
              >
                <Users className="h-3 w-3" />
                Your referral link
              </span>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground md:text-[26px]">
                Refer friends &amp; unlock achievements
              </h1>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
                Every genuine friend who joins with your link and becomes an active member counts toward your
                referral rewards.
              </p>

              {/* Link row */}
              <div className={`${TILE} mt-5 flex items-center gap-3 p-1.5 pl-4`}>
                <LinkIcon className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block" />
                <p className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">{referralLink}</p>
                <button onClick={handleCopy} className={`${PRIMARY_BTN} shrink-0 !px-4 !py-2`}>
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              {/* Share buttons */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {shareButtons.map((b) => (
                  <button key={b.label} onClick={b.onClick} className={SECONDARY_BTN}>
                    {b.icon}
                    {b.label}
                  </button>
                ))}
              </div>

              <button onClick={handleMore} className={`${PRIMARY_BTN} mt-3`}>
                <UserPlus className="h-3.5 w-3.5" />
                Invite a trader
              </button>
            </div>

            {/* QR */}
            <div
              className={`${TILE} flex shrink-0 flex-col items-center justify-center gap-3 p-4 md:w-[190px]`}
            >
              <div className="rounded-xl bg-white p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrSrc} alt="Referral QR code" className="h-32 w-32 object-contain" />
              </div>
              <p className="max-w-[140px] text-center text-[10px] leading-relaxed text-muted-foreground">
                Friend nearby? Let them scan your code
              </p>
            </div>
          </div>
        </section>

        {/* ───────── Stats + up next ───────── */}
        <section className={`${CARD} p-4 md:p-5`}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.1fr_1fr]">
            <div className={`${TILE} grid grid-cols-3 divide-x divide-border dark:divide-white/[0.07]`}>
              {[
                { label: "Invited", value: invited, info: false },
                { label: "Verified", value: verified, info: true },
                { label: "Qualified", value: qualified, info: true },
              ].map((s) => (
                <div key={s.label} className="px-4 py-4">
                  <p className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                    {s.label}
                    {s.info && <Info className="h-3 w-3" />}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold tabular-nums tracking-tight text-foreground">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className={`${GREEN_TILE} flex items-center gap-4 rounded-2xl p-4`}>
              <ProgressRing value={Math.min(qualified, next?.referrals ?? qualified)} total={next?.referrals ?? 1} />
              <div className="min-w-0">
                {next ? (
                  <>
                    <p className="text-[10px] font-semibold text-muted-foreground">
                      Up next · {qualified} of {next.referrals} referrals
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold tracking-tight text-foreground">{next.title}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                      Refer {remaining} more to unlock it: +{next.lp.toLocaleString()} LP and +{next.entries}{" "}
                      giveaway entries.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-extrabold tracking-tight text-foreground">All milestones unlocked</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      You&apos;ve reached every referral reward. Thank you!
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Referral rewards ───────── */}
        <section className={`${CARD} p-5 md:p-6`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold tracking-tight text-foreground">Referral Rewards</h2>
            <p className="text-[11px] font-semibold text-muted-foreground">
              <span className="font-extrabold text-foreground">{qualified}</span> referral
              {qualified === 1 ? "" : "s"} so far
            </p>
          </div>

          {/* Stepper */}
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4">
            {milestones.map((m, i) => {
              const unlocked = qualified >= m.referrals;
              const current = i === nextIdx;
              const Icon = m.icon;
              return (
                <div key={m.id} className="relative hidden justify-center md:flex">
                  <span
                    className={`absolute top-1/2 h-px bg-border dark:bg-white/[0.1] ${
                      i === 0 ? "left-1/2" : "left-0"
                    } ${i === milestones.length - 1 ? "right-1/2" : "right-0"}`}
                  />
                  <span
                    className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 ${
                      current
                        ? "border-amber-300/70 bg-amber-300/10 text-amber-200"
                        : unlocked
                        ? "border-emerald-400/40 bg-[#0d3b2e] text-emerald-100"
                        : "border-border bg-card text-muted-foreground dark:border-white/[0.08] dark:bg-[#0b0d0c]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
              );
            })}
          </div>

          {/* Milestone cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {milestones.map((m, i) => {
              const unlocked = qualified >= m.referrals;
              const current = i === nextIdx;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col items-center rounded-2xl border p-3.5 text-center ${
                    current
                      ? "border-amber-300/40 bg-amber-300/[0.04]"
                      : "border-border bg-muted/30 dark:border-white/[0.07] dark:bg-white/[0.02]"
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold ${
                      current
                        ? "border-amber-300/40 bg-amber-300/10 text-amber-200"
                        : unlocked
                        ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                        : "border-border bg-muted/50 text-muted-foreground dark:border-white/[0.08] dark:bg-white/[0.04]"
                    }`}
                  >
                    {current ? (
                      `${m.referrals - qualified} more to go`
                    ) : unlocked ? (
                      <>
                        <Check className="h-2.5 w-2.5" /> Unlocked
                      </>
                    ) : (
                      <>
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </>
                    )}
                  </span>
                  <p className="mt-3 text-xs font-extrabold tracking-tight text-foreground">{m.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{m.referrals} referrals</p>
                  <div className="mt-3">
                    <RewardChips lp={m.lp} entries={m.entries} />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mx-auto mt-4 max-w-xl text-center text-[10px] leading-relaxed text-muted-foreground">
            Rewards shown are incremental bonuses unlocked at each milestone, not the cumulative total. Rewards are
            subject to our Terms.
          </p>
        </section>

        {/* ───────── Your referrals ───────── */}
        <section className={`${CARD} p-5 md:p-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${GREEN_TILE}`}>
                <Users className={`h-3.5 w-3.5 ${ACCENT}`} />
              </span>
              <h2 className="text-sm font-extrabold tracking-tight text-foreground">Your referrals</h2>
            </div>
            <button onClick={handleMore} className={`${PRIMARY_BTN} !px-4 !py-1.5`}>
              Invite
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {referrals.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">No referrals yet</p>
            ) : (
              referrals.map((r) => (
                <div key={r.id} className={`${TILE} flex items-center justify-between gap-3 px-3 py-2.5`}>
                  <div className="flex min-w-0 items-center gap-3">
                    {r.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.avatar}
                        alt={r.name}
                        className="h-7 w-7 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${GREEN_TILE} ${ACCENT}`}
                      >
                        {initials(r.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold tracking-tight text-foreground">{r.name}</p>
                      <p className="truncate text-[10px] text-muted-foreground">{r.note}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      r.status === "Qualified"
                        ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-600 dark:bg-[#0d3b2e] dark:text-emerald-200"
                        : "border-border bg-muted text-muted-foreground"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>

          <p className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground">
            <Info className="h-3 w-3 shrink-0" />
            Invite someone with their own email and device; your own test sign-ups don&apos;t count.
          </p>
        </section>

        {/* ───────── How it works ───────── */}
        <section className={`${CARD} p-5 md:p-6`}>
          <h2 className="text-sm font-extrabold tracking-tight text-foreground">How it works</h2>

          {/* Numbered connector */}
          <div className="mt-5 hidden grid-cols-3 gap-3 md:grid">
            {STEPS.map((_, i) => (
              <div key={i} className="relative flex justify-center">
                <span
                  className={`absolute top-1/2 h-px bg-emerald-400/30 ${i === 0 ? "left-1/2" : "left-0"} ${
                    i === STEPS.length - 1 ? "right-1/2" : "right-0"
                  }`}
                />
                <span
                  className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold ${GREEN_TILE} ${ACCENT}`}
                >
                  {i + 1}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={i}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-muted/30 px-4 py-4 text-center dark:border-white/[0.07] dark:bg-white/[0.02]"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-extrabold md:hidden ${GREEN_TILE} ${ACCENT}`}
                  >
                    {i + 1}
                  </span>
                  <Icon className={`h-3.5 w-3.5 ${ACCENT}`} />
                  <p className="text-[11px] leading-snug text-muted-foreground">{s.text}</p>
                </div>
              );
            })}
          </div>

          <p className="mx-auto mt-4 max-w-2xl text-center text-[10px] leading-relaxed text-muted-foreground">
            A referral counts once your friend creates their account (invited), verifies their email (verified) and
            becomes an active member (qualified). Some referrals go through additional checks, which can take up to 14
            days. Let them know, and they get LP for joining too. referrals from fake or duplicate accounts don&apos;t
            count.
          </p>
        </section>
      </div>
    </div>
  );
};

export default ReferralPage;