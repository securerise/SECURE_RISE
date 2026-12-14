"use client";

import GiveAway from "@/components/landing-page/GiveAway";
import Header from "@/components/landing-page/Header";
import Footer from "@/components/landing-page/Footer";
import CookieConsent from "@/components/landing-page/CookieConsent";
import ThemeAndScroll from "@/components/landing-page/ThemeAndScroll";
import FloatingSidebar from "@/components/landing-page/FloatingSidebar";
import TradingPlatforms from "@/components/landing-page/TradingPlatforms";
import AskSecureRise from "@/components/landing-page/AskSecureRise";
import BotTools from "@/components/landing-page/BotTools";
import EverythingStacked from "@/components/landing-page/EverythingStacked";
import FAQ from "@/components/landing-page/faq";
import HeroSection from "@/components/landing-page/hero-section";
import Promo from "@/components/landing-page/promo";
import HowItWorks from "@/components/landing-page/how-It-works";
import CoreCapabilities from "@/components/landing-page/CoreCapabilities";
import Payouts from "@/components/landing-page/Payouts";
import ProfitBlueprint from "@/components/landing-page/profit-blueprint";
import JoinTelegram from "@/components/landing-page/JoinTelegram";


export default function HomePage() {
  return (
    <>
      <GiveAway />
      <ThemeAndScroll />
      <Header />

      <main className="min-h-screen pt-0 md:pt-10">
        <HeroSection />
        <Promo />
        <HowItWorks />
        <CoreCapabilities />
        <ProfitBlueprint />
        <TradingPlatforms />
        <BotTools />
        <div className="hidden md:block">
          <EverythingStacked />
        </div>
        <Payouts />
        <AskSecureRise />
        <FAQ />
        <JoinTelegram />
      </main>

      <FloatingSidebar />
      <Footer />
      <CookieConsent />
    </>
  );
}
