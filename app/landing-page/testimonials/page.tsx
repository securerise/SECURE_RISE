"use client";

import React from "react";
import GiveAway from "@/components/landing-page/GiveAway";
import Header from "@/components/landing-page/Header";
import ThemeAndScroll from "@/components/landing-page/ThemeAndScroll";
import Footer from "@/components/landing-page/Footer";
import Testimonials from "@/components/landing-page/Testimonials";


export default function TestimonialPage() {
  return (
    <main className="min-h-screen bg-background text-foreground overflow-hidden flex flex-col">
      <GiveAway />
      <Header />
      
      <Testimonials />

      <ThemeAndScroll />
      
      <Footer />

      {/* Tailwind Animation Injections */}
      <style jsx global>{`
        @keyframes marquee-up {
          from { transform: translateY(0); }
          to { transform: translateY(-50%); }
        }
        @keyframes marquee-down {
          from { transform: translateY(-50%); }
          to { transform: translateY(0); }
        }
        .animate-marquee-up {
          animation: marquee-up 30s linear infinite;
        }
        .animate-marquee-down {
          animation: marquee-down 30s linear infinite;
        }
      `}</style>
    </main>
  );
}