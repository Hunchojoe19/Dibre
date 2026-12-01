"use client"

import { MotionConfig } from "framer-motion"
import { StickyNavbar } from "@/components/sticky-navbar"
import { FooterSection } from "@/components/sections/footer-section"

export function AppPage({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-muted/30">
        <StickyNavbar />
        {children}
        <FooterSection />
      </div>
    </MotionConfig>
  )
}
