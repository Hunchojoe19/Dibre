"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { DibreLogo } from "@/components/brand/logo"
import { PitchLines } from "@/components/landing/pitch-lines"

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer: React.ReactNode
}) {
  // The form appears once the page knows who's signed in, so signed-in visitors
  // never see it flash before being sent on.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-pitch-night text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 opacity-60">
          <PitchLines />
        </div>
        <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-lime/20 blur-[120px]" />
        <Link href="/" className="relative z-10">
          <DibreLogo animated textClassName="text-white" markClassName="text-white h-9 w-9" />
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative z-10 max-w-md"
        >
          <p className="font-display text-4xl font-extrabold leading-tight tracking-tight">
            Your team. Their team.
            <span className="block text-lime">One pitch.</span>
          </p>
          <p className="mt-4 text-white/60">
            Challenge teams, lock in kick-off, and keep every score — all in one place.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="relative z-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime" />
          </span>
          <span className="text-sm text-white/80">Match challenges, rosters and results — kept in sync for both teams.</span>
        </motion.div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-background px-4 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="w-full max-w-md"
        >
          <Link href="/" className="mb-10 inline-flex lg:hidden">
            <DibreLogo textClassName="text-pitch-night dark:text-white" markClassName="text-pitch-night dark:text-white" />
          </Link>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{mounted ? children : <FormSkeleton />}</div>
          <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
        </motion.div>
      </div>
    </div>
  )
}

function FormSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-4" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted/70" />
    </div>
  )
}

export function AuthRedirecting({ title = "You're signed in" }: { title?: string }) {
  return (
    <AuthShell title={title} subtitle="Taking you to your dashboard…" footer={null}>
      <div className="flex items-center gap-3 rounded-2xl border bg-muted/30 p-5 text-sm text-muted-foreground">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-lime border-t-transparent" />
        One moment…
      </div>
    </AuthShell>
  )
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
      role="alert"
    >
      {message}
    </motion.div>
  )
}
