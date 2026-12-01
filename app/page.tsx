"use client"

import { MotionConfig } from "framer-motion"
import { StickyNavbar } from "@/components/sticky-navbar"
import { HeroSection } from "@/components/landing/hero"
import { Ticker } from "@/components/landing/ticker"
import { HowItWorks } from "@/components/landing/how-it-works"
import { Features } from "@/components/landing/features"
import { Matchup } from "@/components/landing/matchup"
import { Stats } from "@/components/landing/stats"
import { FAQ } from "@/components/landing/faq"
import { CTA } from "@/components/landing/cta"
import { FooterSection } from "@/components/sections/footer-section"

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col overflow-x-clip">
        <StickyNavbar />
        <main className="flex-1">
          <HeroSection />
          <Ticker />
          <HowItWorks />
          <Features />
          <Matchup />
          <Stats />
          <FAQ />
          <CTA />
        </main>
        <FooterSection />
      </div>
    </MotionConfig>
  )
}
