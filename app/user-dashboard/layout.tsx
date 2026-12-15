"use client";

import { useState, useEffect, useCallback, Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import SR_Loader from "@/components/SR_Loader";
import UserNav from "@/components/user-dashboard/UserNav";
import UserSidebar from "@/components/user-dashboard/UserSidebar";
import UserHeader from "@/components/user-dashboard/UserHeader";
import ActivityTracker from "@/components/user-dashboard/ActivityTracker";
import { MainContentLoadingContext } from "@/components/user-dashboard/MainContentLoading";

const MIN_LOADER_MS = 3500;

function SuspenseFallback({
  onPending,
}: {
  onPending: (pending: boolean) => void;
}) {
  useEffect(() => {
    onPending(true);
    return () => onPending(false);
  }, [onPending]);

  return (
    <div className="flex h-full min-h-[60vh] items-center justify-center">
      <SR_Loader className="w-full max-w-md" label="Loading page" />
    </div>
  );
}

export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [minLoading, setMinLoading] = useState(true);
  const [contentPending, setContentPending] = useState(false);

  const pathname = usePathname();

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMinLoading(true);
  }

  useEffect(() => {
    const timer = setTimeout(() => setMinLoading(false), MIN_LOADER_MS);
    return () => clearTimeout(timer);
  }, [pathname]);

  const handlePendingChange = useCallback((pending: boolean) => {
    setContentPending(pending);
  }, []);

  // Trading terminal renders fullscreen — no dashboard shell
  if (pathname.includes("/OPTIONS_TRADING/terminal")) {
    return (
      <MainContentLoadingContext.Provider value={handlePendingChange}>
        <ActivityTracker />
        {children}
      </MainContentLoadingContext.Provider>
    );
  }

  // Live chat renders like WhatsApp — no header/bottom-nav chrome on small screens
  const isChatPage = pathname.includes("/live-chat");

  return (
    <MainContentLoadingContext.Provider value={handlePendingChange}>
      <ActivityTracker />
      {/*
        MOBILE FIX: on mobile the root is pinned to the *visible* viewport
        (fixed inset-0) instead of h-screen / 100vh, which is taller than the
        visible area while Chrome's address bar + bottom bar are showing.
        That mismatch let the document scroll, sliding the page under the
        fixed header and bottom nav. From md: up, the original desktop
        sizing (h-screen / h-dvh) is restored exactly.
      */}
      <div className="fixed inset-0 flex w-full overflow-hidden bg-background md:static md:inset-auto md:h-screen md:supports-[height:100dvh]:h-dvh">
        {/* 1. Left Sidebar (Takes full screen height on desktop) */}
        <UserSidebar
          sidebarOpen={leftSidebarOpen}
          setSidebarOpen={setLeftSidebarOpen}
        />

        {/* 2. Main Area Wrapper (Holds Header + Page Content) */}
        {/* pt-15 reserves space for the fixed mobile header (below md) */}
        <div className={`flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${isChatPage ? "pt-0" : "pt-15 md:pt-0"}`}>
          {/* Header - Always stays visible */}
          <div className={`relative z-40 w-full shrink-0 ${isChatPage ? "max-lg:hidden" : ""}`}>
            <UserHeader
              sidebarOpen={leftSidebarOpen}
              setSidebarOpen={setLeftSidebarOpen}
            />
          </div>

          {/* Only this section scrolls */}
          <main className={`relative flex-1 min-h-0 min-w-0 overflow-y-auto overscroll-contain px-4 scrollbar-hide lg:px-6 ${isChatPage ? "pb-6" : "pb-24 lg:pb-6"}`}>
            {/* Fixed animated ambient shadows */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
              <div className="absolute -bottom-32 -right-32 h-[450px] w-[450px] animate-glow-secondary rounded-full bg-emerald-500/15 blur-[120px]" />
            </div>

            <div className="relative">
              <Suspense
                fallback={<SuspenseFallback onPending={handlePendingChange} />}
              >
                {children}
              </Suspense>
            </div>

            {(minLoading || contentPending) && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-background">
                <SR_Loader
                  className="w-full max-w-md"
                  label="Loading page"
                />
              </div>
            )}
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        {!isChatPage && <UserNav />}
      </div>
    </MainContentLoadingContext.Provider>
  );
}