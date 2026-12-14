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
  Brain,
  Dices,
  MessagesSquare,
  ChartCandlestick,
  Bot,
  ChartColumnBig,
  UsersRound ,
  Landmark,
  ArrowRightLeft,
  ReceiptText,
  BanknoteArrowUp,
  TrendingUp,
  ChartSpline,
  Smile,
  WalletMinimal,
  ChartNoAxesCombined,
  Award,
  CandlestickChart,
  Bitcoin,
  Wallet,
  Info,
  Lightbulb,
  Gift,
  History,
  Crown,
  ArrowUpRight,
  PieChart,
  Gem,
  Users,
  Lock,
  HeadphonesIcon,
  Bell,
  Settings,
  LogOut,
  BadgeDollarSign,
  ChevronDown,
  PartyPopper,
  MessageSquare,
  Image as ImageIcon,
  X,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black + dark-green glow from the top edge) ──────────
// Sidebar surface: near-black in dark mode, faint green glow fading from the top
const SIDEBAR_SURFACE =
  "bg-background border-border " +
  "dark:bg-[#070908] dark:border-white/[0.07] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.09)_0%,rgba(16,185,129,0.02)_25%,rgba(0,0,0,0)_50%)]";

// Mint accent text (like "View all", "5 days remaining")
const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Divider lines
const DIVIDER = "border-border dark:border-white/[0.07]";

// Active nav item: dark green fill, thin mint border, mint text
const NAV_ACTIVE =
  "bg-emerald-900/10 border border-emerald-500/30 text-emerald-700 " +
  "dark:bg-[#0d3b2e] dark:border-emerald-400/30 dark:text-emerald-100";

// Idle nav item
const NAV_IDLE =
  "border border-transparent text-muted-foreground " +
  "hover:bg-emerald-500/[0.06] hover:text-emerald-600 dark:hover:bg-white/[0.04] dark:hover:text-emerald-300";

// Group header that contains the active child
const GROUP_ACTIVE =
  "border border-transparent bg-emerald-500/[0.06] dark:bg-white/[0.04] " + ACCENT;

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

type NavItem =
  | { name: string; icon: React.ElementType; href: string }
  | {
      name: string;
      icon: React.ElementType;
      children: { name: string; icon: React.ElementType; href: string }[];
    };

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
    "Option Trading": true,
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



  const navItems: NavItem[] = [
  { name: "Dashboard Overview", icon: LayoutDashboard, href: `${basePath}/dashboard` },

  {
    name: "Fund Account",
    icon: Wallet,
    children: [
      {
        name: "Crypto Deposit",
        icon: BadgeDollarSign,
        href: `${basePath}/FUND_ACCOUNT/deposit`,
      },
      {
        name: "Gift Card Deposit",
        icon: Gift,
        href: `${basePath}/FUND_ACCOUNT/gift-card`,
      },
    ],
  },

  { name: "Start Investing", icon: BarChart3, href: `${basePath}/invest` },


   {
    name: "Option Trading",
    icon: Dices,
    children: [
      {
        name: "Get Trading Bot",
        icon: Bot,
        href: `${basePath}/OPTIONS_TRADING/bot`,
      },
      {
        name: "Trading Terminal",
        icon: ChartCandlestick ,
        href: `${basePath}/OPTIONS_TRADING/terminal`,
      },
      {
        name: "Trading Portfolio",
        icon: WalletMinimal  ,
        href: `${basePath}/OPTIONS_TRADING/portfolio`,
      },
      {
        name: "Trading Transactions",
        icon: ReceiptText,
        href: `${basePath}/OPTIONS_TRADING/transactions`,
      },
      {
        name: "Report Library",
        icon: ImageIcon,
        href: `${basePath}/OPTIONS_TRADING/library`,
      },
    ],
  },

  { name: "Gift a Member", icon: Smile, href: `${basePath}/gift-member` },
  
  
  {
    name: "Investment Portfolio",
    icon: Package,
    href: `${basePath}/my-investments`,
  },
  
  
  { name: "Investment Analytics", icon: PieChart, href: `${basePath}/analytics` },
  {
    name: "Request Payout",
    icon: ArrowUpRight,
    children: [
      {
        name: "Crypto Payouts",
        icon: Wallet,
        href: `${basePath}/PAYOUT/withdraw`,
      },
      {
        name: "Other Payouts",
        icon: Landmark,
        href: `${basePath}/PAYOUT/other-withdrawals`,
      },
    ],
  },


  { name: "Overall Transactions", icon: History, href: `${basePath}/transactions` },

  {
    name: "Earn Free USDT",
    icon: ChartSpline,
    children: [
      {
        name: "Daily Streak",
        icon: PartyPopper,
        href: `${basePath}/FREE_USD/daily-streak`,
      },
      { name: "My Achievements", icon: Gem, href: `${basePath}/FREE_USD/achievements` },
      { name: "Refer Traders", icon: UsersRound , href: `${basePath}/FREE_USD/referrals` },
      {
        name: "Redeem Earned XP",
        icon: ArrowRightLeft,
        href: `${basePath}/FREE_USD/redeem-xp`,
      },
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

  {
    name: "Account Management",
    icon: Settings,
    children: [
      {
        name: "Settings & Profile",
        icon: Settings,
        href: `${basePath}/user-settings`,
      },
      { name: "KYC Verification", icon: BadgeCheck, href: `${basePath}/kyc` },
      ...(userRole.includes("admin")
        ? [
            {
              name: "Switch to Admin",
              icon: Lock,
              href: `/admin-dashboard/dashboard`,
            },
          ]
        : []),
    ],
  },
];




  useEffect(() => {
    navItems.forEach((item) => {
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

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex w-65 border-r h-screen sticky top-0 flex-col ${SIDEBAR_SURFACE}`}>
        {/* Header */}
        <div className={`flex-shrink-0 flex items-center justify-between h-15 px-6 border-b ${DIVIDER}`}>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold uppercase tracking-tight text-foreground">
              TRADING <span className={ACCENT}> BROKER</span>
            </h1>
            <p className="text-[8px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Your Investments, Our Traders
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-0 scrollbar-hide">
          {navItems.map((item) => {
            if ("href" in item) {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-3 py-2 rounded-xl transition-all duration-200 ${
                    active ? NAV_ACTIVE : NAV_IDLE
                  }`}
                >
                  <item.icon
                    className={`w-4 h-4 mr-3 transition-transform ${
                      active ? "scale-110" : "group-hover:scale-110"
                    }`}
                  />
                  <span className="text-[13px] font-semibold">
                    {item.name}
                  </span>
                </Link>
              );
            }

            const isOpen = !!openGroups[item.name];
            const hasActiveChild = item.children.some(
              (c) => pathname === c.href,
            );

            return (
              <div key={item.name} className="flex flex-col">
                <button
                  onClick={() => toggleGroup(item.name)}
                  className={`group w-full flex items-center px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer ${
                    hasActiveChild ? GROUP_ACTIVE : NAV_IDLE
                  }`}
                >
                  <item.icon
                    className={`w-4 h-4 mr-3 transition-transform ${
                      hasActiveChild ? "scale-110" : "group-hover:scale-110"
                    }`}
                  />
                  <span className="flex-1 text-left text-[13px] font-semibold">
                    {item.name}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`${isOpen ? "block" : "hidden"} transition-all duration-300 ease-in-out`}
                >
                  <div className="ml-4 pl-2 border-l border-border dark:border-white/10">
                    {item.children.map((child) => {
                      const childActive = pathname === child.href;
                      const isChatWithAgent = child.name === "Chat with Agent";
                      return (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={`group flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                            childActive ? NAV_ACTIVE : NAV_IDLE
                          }`}
                        >
                          <child.icon
                            className={`w-4 h-4 flex-shrink-0 transition-transform ${
                              childActive
                                ? "scale-110"
                                : "group-hover:scale-110"
                            }`}
                          />
                          <span className="text-[12.5px] font-semibold">
                            {child.name}
                          </span>
                          {isChatWithAgent && unreadCount > 0 && (
                            <span className="ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-[#0d3b2e] border border-emerald-400/30 text-emerald-200 text-[9px] font-bold flex items-center justify-center">
                              {unreadCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Logout */}
        <div className={`flex-shrink-0 border-t ${DIVIDER} px-4 py-2`}>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center cursor-pointer w-full px-3 py-3 text-red-500 hover:bg-red-500/10 transition-all rounded-xl group"
          >
            <LogOut className="w-5 h-5 mr-3 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-semibold">
              Logout My Account
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            className={`fixed top-0 left-0 w-full h-full z-100 flex flex-col lg:hidden ${SIDEBAR_SURFACE}`}
          >
            {/* Mobile Header */}
            <div className={`flex-shrink-0 flex items-center justify-between h-15 px-6 border-b ${DIVIDER}`}>
              <div className="flex flex-col">
                <h1 className="text-xl font-extrabold uppercase tracking-tight text-foreground">
                  SECURE<span className={ACCENT}> TRADING BROKER</span>
                </h1>
                <p className="text-[8px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Your Investments, Our Traders
                </p>
              </div>
              <button
                className="rounded-full p-1.5 text-foreground hover:bg-muted dark:hover:bg-white/[0.06] transition-colors"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Nav */}
            <nav className="flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-1 scrollbar-hide">
              {navItems.map((item) => {
                if ("href" in item) {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`group flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 ${
                        active ? NAV_ACTIVE : NAV_IDLE
                      }`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon
                        className={`w-5 h-5 mr-5 transition-transform ${
                          active ? "scale-110" : "group-hover:scale-110"
                        }`}
                      />
                      <span className="text-sm font-semibold">
                        {item.name}
                      </span>
                    </Link>
                  );
                }

                const isOpen = !!openGroups[item.name];
                const hasActiveChild = item.children.some(
                  (c) => pathname === c.href,
                );

                return (
                  <div key={item.name} className="flex flex-col">
                    <button
                      onClick={() => toggleGroup(item.name)}
                      className={`group w-full flex items-center px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer ${
                        hasActiveChild ? GROUP_ACTIVE : NAV_IDLE
                      }`}
                    >
                      <item.icon
                        className={`w-5 h-5 mr-5 transition-transform ${
                          hasActiveChild ? "scale-110" : "group-hover:scale-110"
                        }`}
                      />
                      <span className="flex-1 text-left text-sm font-semibold">
                        {item.name}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`${isOpen ? "block" : "hidden"} transition-all duration-300 ease-in-out`}
                    >
                      <div className="ml-4 pl-4 border-l border-border dark:border-white/10 space-y-0.5">
                        {item.children.map((child) => {
                          const childActive = pathname === child.href;
                          const isChatWithAgent = child.name === "Chat with Agent";
                          return (
                            <Link
                              key={child.name}
                              href={child.href}
                              className={`group flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                                childActive ? NAV_ACTIVE : NAV_IDLE
                              }`}
                              onClick={() => setSidebarOpen(false)}
                            >
                              <child.icon
                                className={`w-4 h-4 flex-shrink-0 transition-transform ${
                                  childActive
                                    ? "scale-110"
                                    : "group-hover:scale-110"
                                }`}
                              />
                              <span className="text-[13px] font-semibold">
                                {child.name}
                              </span>
                              {isChatWithAgent && unreadCount > 0 && (
                                <span className="ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-[#0d3b2e] border border-emerald-400/30 text-emerald-200 text-[9px] font-bold flex items-center justify-center">
                                  {unreadCount}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>

            {/* Mobile Logout */}
            <div className={`flex-shrink-0 border-t ${DIVIDER} px-4 py-2`}>
              <button
                onClick={() => {
                  setSidebarOpen(false);
                  setShowLogoutConfirm(true);
                }}
                className="flex items-center cursor-pointer w-full px-4 py-3 text-red-500 hover:bg-red-500/10 transition-all rounded-xl group"
              >
                <LogOut className="w-5 h-5 mr-3 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm font-semibold">
                  Logout My Account
                </span>
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Logout Modal */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowLogoutConfirm(false)}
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
                onClick={() => {
                  setShowLogoutConfirm(false);
                  setCountdown(10);
                }}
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