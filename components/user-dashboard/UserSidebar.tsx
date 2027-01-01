"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LayoutDashboard,
  BarChart3,
  BadgeCheck,
  Package,
  Dices,
  MessagesSquare,
  ChartCandlestick,
  Bot,
  UsersRound,
  Landmark,
  ArrowRightLeft,
  ReceiptText,
  ChartSpline,
  Smile,
  WalletMinimal,
  Wallet,
  Info,
  Lightbulb,
  ChartLine,
  Gift,
  ChartNoAxesColumn,
  History,
  ArrowUpRight,
  PieChart,
  Gem,
  Users,
  Lock,
  CircleDollarSign,
  Settings,
  LogOut,
  BadgeDollarSign,
  ChevronDown,
  PartyPopper,
  Image as ImageIcon,
  X,
  Zap,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black + dark-green glow from the top edge) ──────────
// Sidebar surface: near-black in dark mode, faint green glow fading from the top
const SIDEBAR_SURFACE =
  "bg-background border-border " +
  "dark:bg-[#070908] dark:border-white/[0.07] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.09)_0%,rgba(16,185,129,0.02)_25%,rgba(0,0,0,0)_50%)]";

// Mint accent (icons, section titles)
const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Main text: soft dark slate in light mode, soft light slate in dark mode
const TEXT = "text-slate-700 dark:text-slate-200";

// Divider lines
const DIVIDER = "border-border dark:border-white/[0.07]";

// Nav row base
const NAV_ROW =
  "group flex w-full items-center gap-3 border px-3 font-bold uppercase transition-colors duration-200 cursor-pointer " +
  TEXT;

// Current page
const NAV_ACTIVE =
  "rounded-lg bg-emerald-600/10 border-emerald-600/30 dark:bg-[#0d3b2e] dark:border-emerald-400/30";

// Other pages
const NAV_IDLE =
  "rounded-xl border-transparent hover:bg-emerald-500/[0.08] dark:hover:bg-white/[0.06]";

// Unread message badge
const BADGE =
  "min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center";

// Secondary pill button (like "Tap In" / "Vote")
const SECONDARY_BTN =
  "flex-1 px-6 py-3 rounded-full border border-border bg-muted/40 text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08]";

// Primary pill button: dark green fill, mint text
const PRIMARY_BTN =
  "flex-1 px-6 py-3 rounded-full border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm cursor-pointer " +
  "transition-all duration-200 hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98]";

// Main card (used by the logout modal)
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

type NavLink = { name: string; icon: React.ElementType; href: string };

type NavItem =
  | NavLink
  | { name: string; icon: React.ElementType; children: NavLink[] };

type NavSection = { title: string; items: NavItem[] };

export default function UserSidebar({
  sidebarOpen,
  setSidebarOpen,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [userRole, setUserRole] = useState<string[]>([]);
  const [countdown, setCountdown] = useState(10);
  const [unreadCount, setUnreadCount] = useState(0);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Fund Account": false,
    "Earn Free USDT": false,
    "Option Trading": false,
    Account: false,
    Withdrawals: false,
    Community: false,
  });

  const basePath = "/user-dashboard";

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/user-dashboard/profile");
        const data = await response.json();
        if (data.success && data.user.role) {
          setUserRole(data.user.role);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await fetch("/api/chat/messages");
        const data = await response.json();
        if (data.success && data.messages) {
          const unread = data.messages.filter(
            (msg: any) => msg.sender === 'admin' && !msg.read
          ).length;
          setUnreadCount(unread);
        }
      } catch (error) {
        console.error("Error fetching unread count:", error);
      }
    };
    fetchUnreadCount();
    // Poll every 20 seconds
    const interval = setInterval(fetchUnreadCount, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showLogoutConfirm && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      setShowLogoutConfirm(false);
      setCountdown(10);
    }
    return () => clearTimeout(timer);
  }, [showLogoutConfirm, countdown]);



  const topLink: NavLink = { name: "My Dashboard", icon: LayoutDashboard, href: `${basePath}/dashboard` };

  const navSections: NavSection[] = [
    {
      title: "Trading",
      items: [
        {
          name: "Option Trading",
          icon: BarChart3,
          children: [
            { name: "Get Trading Bot", icon: Bot, href: `${basePath}/OPTIONS_TRADING/bot` },
            { name: "Auto Bot Config", icon: Zap, href: `${basePath}/OPTIONS_TRADING/auto-bot` },
            { name: "Web Trading Terminal", icon: ChartCandlestick, href: `${basePath}/OPTIONS_TRADING/terminal` },
            { name: "Trading Portfolio", icon: WalletMinimal, href: `${basePath}/OPTIONS_TRADING/portfolio` },
            { name: "Trading Report Library", icon: ImageIcon, href: `${basePath}/OPTIONS_TRADING/library` },
            { name: "Trading Transactions", icon: PieChart, href: `${basePath}/OPTIONS_TRADING/transactions` },
          ],
        },
      ],
    },
    {
      title: "Investments",
      items: [
        { name: "Start Investing", icon: Package, href: `${basePath}/invest` },
        { name: "Investment Portfolio", icon: ChartNoAxesColumn, href: `${basePath}/my-investments` },
        { name: "Investment Analytics", icon: PieChart, href: `${basePath}/analytics` },
        { name: "Gift a Member", icon: Smile, href: `${basePath}/gift-member` },
      ],
    },
    {
      title: "Wallet Hub",
      items: [
        {
          name: "Fund Account",
          icon: Wallet,
          children: [
            { name: "Crypto Deposit", icon: BadgeDollarSign, href: `${basePath}/FUND_ACCOUNT/deposit` },
            // { name: "Gift Card Deposit", icon: Gift, href: `${basePath}/FUND_ACCOUNT/gift-card` },
          ],
        },
        {
          name: "Request Payout",
          icon: ArrowUpRight,
          children: [
            { name: "Crypto Payouts", icon: Wallet, href: `${basePath}/PAYOUT/withdraw` },
            { name: "Other Payouts", icon: Landmark, href: `${basePath}/PAYOUT/other-withdrawals` },
          ],
        },
        { name: "Overall Transactions", icon: History, href: `${basePath}/transactions` },
      ],
    },
    {
      title: "Rewards & Support",
      items: [
        {
          name: "Earn Free USD",
          icon: CircleDollarSign,
          children: [
            { name: "Daily Streak", icon: PartyPopper, href: `${basePath}/FREE_USD/daily-streak` },
            { name: "My Achievements", icon: Gem, href: `${basePath}/FREE_USD/achievements` },
            { name: "Refer And Earn", icon: UsersRound, href: `${basePath}/FREE_USD/referrals` },
            { name: "Redeem Earned XP", icon: ArrowRightLeft, href: `${basePath}/FREE_USD/redeem-xp` },
          ],
        },
        {
          name: "Community Center",
          icon: Users,
          children: [
            { name: "Chat with Agent", icon: MessagesSquare, href: `${basePath}/live-chat` },
            { name: "Discover More Info", icon: Lightbulb, href: `${basePath}/learn-more` },
          ],
        },
      ],
    },
    {
      title: "Account & Security",
      items: [
        {
          name: "Account Management",
          icon: Settings,
          children: [
            { name: "Settings & Profile", icon: Settings, href: `${basePath}/user-settings` },
            { name: "KYC Verification", icon: BadgeCheck, href: `${basePath}/kyc` },
            ...(userRole.includes("admin")
              ? [{ name: "Switch to Admin", icon: Lock, href: `/admin-dashboard/dashboard` }]
              : []),
          ],
        },
      ],
    },
  ];

  useEffect(() => {
    navSections.flatMap((section) => section.items).forEach((item) => {
      if ("children" in item) {
        const hasActive = item.children.some(
          (child) => pathname === child.href,
        );
        if (hasActive) {
          setOpenGroups((prev) => ({ ...prev, [item.name]: true }));
        }
      }
    });
  }, [pathname]);

  const toggleGroup = (name: string) => {
    setOpenGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const closeLogout = () => {
    setShowLogoutConfirm(false);
    setCountdown(10);
  };

  const renderLink = (link: NavLink, mobile: boolean, child = false) => {
    const active = pathname === link.href;
    return (
      <Link
        key={link.name}
        href={link.href}
        onClick={mobile ? () => setSidebarOpen(false) : undefined}
        aria-current={active ? "page" : undefined}
        className={`${NAV_ROW} ${child ? "py-2 text-xs" : mobile ? "py-2.5 text-sm" : "py-2 text-[13px]"} ${
          active ? NAV_ACTIVE : NAV_IDLE
        }`}
      >
        <link.icon
          className={`shrink-0 ${child ? "w-4 h-4" : "w-[18px] h-[18px]"} ${active ? ACCENT : ""}`}
        />
        <span className="flex-1">{link.name}</span>
        {link.name === "Chat with Agent" && unreadCount > 0 && (
          <span className={BADGE}>{unreadCount}</span>
        )}
      </Link>
    );
  };

  const renderNav = (mobile: boolean) => (
    <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-2.5 scrollbar-hide">
      <div className="space-y-0.5">{renderLink(topLink, mobile)}</div>
      {navSections.map((section) => (
        <div key={section.title} className="space-y-0.5">
          <p className={`px-3 pb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] ${ACCENT}`}>
            {section.title}
          </p>
          {section.items.map((item) => {
            if ("href" in item) return renderLink(item, mobile);

            const isOpen = !!openGroups[item.name];
            const hiddenUnread =
              !isOpen && unreadCount > 0 && item.children.some((c) => c.name === "Chat with Agent");

            return (
              <div key={item.name}>
                <button
                  onClick={() => toggleGroup(item.name)}
                  aria-expanded={isOpen}
                  className={`${NAV_ROW} ${mobile ? "py-2.5 text-sm" : "py-2 text-[13px]"} ${NAV_IDLE}`}
                >
                  <item.icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="flex-1 text-left">{item.name}</span>
                  {hiddenUnread && <span className={BADGE}>{unreadCount}</span>}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="ml-[21px] mt-0.5 pl-2 border-l border-black/10 dark:border-white/15 space-y-0">
                    {item.children.map((child) => renderLink(child, mobile, true))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const brand = (
    <div className="flex flex-col">
      <h1 className={`text-lg font-extrabold uppercase tracking-tight ${TEXT}`}>
        Trading <span className={ACCENT}>Broker</span>
      </h1>
      <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
        Your Investments, Our Traders
      </p>
    </div>
  );

  const logoutButton = (mobile: boolean) => (
    <div className={`flex-shrink-0 border-t ${DIVIDER} px-3 py-2`}>
      <button
        onClick={() => {
          if (mobile) setSidebarOpen(false);
          setShowLogoutConfirm(true);
        }}
        className="flex items-center gap-3 cursor-pointer w-full px-3 py-3 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors rounded-xl"
      >
        <LogOut className="w-[18px] h-[18px]" />
        Logout My Account
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex w-70 border-r h-screen sticky top-0 flex-col ${SIDEBAR_SURFACE}`}>
        <div className={`flex-shrink-0 flex items-center h-15 px-5 border-b ${DIVIDER}`}>
          {brand}
        </div>
        {renderNav(false)}
        {logoutButton(false)}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            className={`fixed top-0 left-0 w-full h-dvh z-100 flex flex-col md:hidden ${SIDEBAR_SURFACE}`}
          >
            <div className={`flex-shrink-0 flex items-center justify-between h-15 px-5 border-b ${DIVIDER}`}>
              {brand}
              <button
                className={`rounded-full p-1.5 cursor-pointer hover:bg-muted dark:hover:bg-white/[0.06] ${TEXT}`}
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNav(true)}
            {logoutButton(true)}
          </aside>
        </>
      )}

      {/* Logout Modal */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={closeLogout}
        >
          <div
            className={`${CARD} w-full max-w-sm p-8 text-center`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <LogOut className="w-6 h-6 text-red-500" />
            </div> */}
            <h2 className="text-xl font-extrabold tracking-tight text-foreground mb-2">
              Logout?
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Are you sure you want to sign out? You'll need to log in again to
              access your account.
            </p>

            {/* Countdown Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>Auto-closing in...</span>
                <span className={`${ACCENT} font-semibold`}>{countdown}s</span>
              </div>
              <div className="w-full bg-muted dark:bg-white/[0.06] rounded-full h-2">
                <div
                  className="bg-emerald-400 h-2 rounded-full transition-all duration-1000 ease-linear"
                  style={{ width: `${(countdown / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex sm:flex-row gap-3 mt-6">
              <button
                onClick={closeLogout}
                className={SECONDARY_BTN}
              >
                Stay
              </button>
              <button
                onClick={() => {
                  router.push("/auth-page/login");
                  toast.success("Successfully signed out");
                  setShowLogoutConfirm(false);
                  setCountdown(10);
                }}
                className={PRIMARY_BTN}
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}