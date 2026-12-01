"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion"
import { Menu, X } from "lucide-react"
import { DibreLogo } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

const navItems = [
  { title: "How it works", href: "/#how-it-works" },
  { title: "Features", href: "/#features" },
  { title: "Matches", href: "/matches" },
  { title: "Tournaments", href: "/tournaments" },
  { title: "FAQ", href: "/#faq" },
]

export function StickyNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          "relative mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 transition-all duration-500 md:px-6",
          scrolled ? "border border-white/10 bg-pitch-night/80 shadow-2xl shadow-black/20 backdrop-blur-xl" : "border border-transparent",
        )}
      >
        <Link href="/" aria-label="Dibre home" className="transition-transform duration-300 hover:scale-[1.03]">
          <DibreLogo animated textClassName="text-white" markClassName="text-white" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative rounded-full px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:text-white"
            >
              <span className="absolute inset-0 scale-75 rounded-full bg-white/10 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100" />
              <span className="relative">{item.title}</span>
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:text-white">
            Log in
          </Link>
          <Link
            href="/signup"
            className="group relative overflow-hidden rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-pitch-night transition-transform duration-300 hover:scale-105"
          >
            <span className="absolute inset-0 -translate-x-full bg-white/50 transition-transform duration-500 group-hover:translate-x-full" />
            <span className="relative">Get started</span>
          </Link>
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl text-white md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {scrolled && (
          <motion.span
            className="absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-lime to-turf-400"
            style={{ scaleX: progress }}
          />
        )}
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/10 bg-pitch-night/95 p-4 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col">
              {navItems.map((item, i) => (
                <motion.div key={item.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-white/80 hover:bg-white/5 hover:text-white">
                    {item.title}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/login" className="rounded-xl border border-white/15 py-3 text-center text-sm font-semibold text-white">
                Log in
              </Link>
              <Link href="/signup" className="rounded-xl bg-lime py-3 text-center text-sm font-bold text-pitch-night">
                Get started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
