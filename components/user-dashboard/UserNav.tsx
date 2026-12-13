"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  CreditCard,
  Wallet,
  ChartSpline,
  CandlestickChart,
  ChartNoAxesCombined,
  ChartCandlestick,
  Gift,
  Settings,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black + dark-green glow from the top edge) ──────────
const NAV_SURFACE =
  "bg-background/95 border-t border-border " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.10)_0%,rgba(16,185,129,0.02)_45%,rgba(0,0,0,0)_100%)]";

// Active tile: dark green fill, thin mint border, mint icon
const TILE_ACTIVE =
  "border-emerald-500/30 bg-emerald-900/10 text-emerald-700 " +
  "dark:border-emerald-400/30 dark:bg-[#0d3b2e] dark:text-emerald-200";

// Idle tile
const TILE_IDLE =
  "border-border bg-muted/30 dark:border-white/[0.08] dark:bg-white/[0.03] " +
  "group-hover:border-emerald-400/30 group-hover:bg-emerald-500/10";

export default function UserNav() {
  const pathname = usePathname();
  const basePath = "/user-dashboard";

  const navItems = [
    { name: "Home", icon: LayoutDashboard, href: `${basePath}/dashboard` },
    { name: "Deposit", icon: CreditCard, href: `${basePath}/FUND_ACCOUNT/deposit` },
    { name: "Invest", icon: BarChart3, href: `${basePath}/invest` },
    { name: "Payout", icon: Wallet, href: `${basePath}/PAYOUT/withdraw` },
    { name: "Trading", icon: ChartCandlestick, href: `${basePath}/OPTIONS_TRADING/portfolio` },
    { name: "Settings", icon: Settings, href: `${basePath}/user-settings` },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <nav
      className={`
        fixed bottom-0 left-0 right-0 z-50
        flex justify-around items-center
        backdrop-blur-xl
        py-2 pb-2
        lg:hidden
        ${NAV_SURFACE}
      `}
    >
      {navItems.map(({ name, href, icon: Icon }) => {
        const active = isActive(href);

        return (
          <Link
            key={name}
            href={href}
            className={`
              group flex flex-col items-center transition-all duration-300
              ${
                active
                  ? "text-emerald-700 dark:text-emerald-300 scale-105"
                  : "text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-300"
              }
            `}
          >
             <div
              className={`
                mb-1.5 flex h-11 w-11 items-center justify-center rounded-xl border
                transition-all duration-300
                ${
                  active
                    ? "border-emerald-400/40 bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 text-emerald-50"
                    : "border-border bg-muted/30 group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10"
                }
              `}
            >
              <Icon className={`w-5 h-5 transition-transform ${active ? "scale-110" : ""}`} />
            </div>

            <span className={`text-[10px] font-semibold ${active ? "opacity-100" : "opacity-70"}`}>
              {name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}