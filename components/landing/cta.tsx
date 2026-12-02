"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { DibreMark } from "@/components/brand/logo"
import { useStartHref } from "@/lib/dibre-api"

export function CTA() {
  const startHref = useStartHref("/dashboard")
  return (
    <section className="bg-background px-4 pb-24 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className="noise relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-pitch-night px-6 py-20 text-center text-white md:px-16"
      >
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute -right-24 -top-24 opacity-10"
        >
          <DibreMark className="h-96 w-96 text-white" />
        </motion.div>
        <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-lime/30 blur-[120px]" />

        <div className="relative">
          <h2 className="mx-auto max-w-3xl font-display text-4xl font-extrabold tracking-tight md:text-6xl">
            Your next match is <span className="text-gradient-lime">one challenge</span> away.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/60">
            Create your team, invite your squad and send your first challenge today.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={startHref}
              className="group inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-lime px-8 font-bold text-pitch-night transition-transform duration-300 hover:scale-[1.04]"
            >
              Get started free
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/matches"
              className="inline-flex h-14 items-center justify-center rounded-2xl border border-white/15 px-8 font-semibold transition-colors duration-300 hover:bg-white/5"
            >
              Browse matches
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
