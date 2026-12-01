"use client"

import { motion } from "framer-motion"
import { PitchLines } from "@/components/landing/pitch-lines"
import { cn } from "@/lib/utils"

/** Dark band at the top of app pages (sits under the floating navbar). */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
  className,
  accent,
}: {
  eyebrow?: string
  title: React.ReactNode
  subtitle?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
  className?: string
  accent?: string
}) {
  return (
    <section className={cn("noise relative overflow-hidden bg-pitch-night pb-24 pt-32 text-white", className)}>
      <div className="absolute inset-0 opacity-40">
        <PitchLines ball={false} />
      </div>
      <div
        className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full blur-[120px]"
        style={{ background: `${accent ?? "#C6F432"}33` }}
      />
      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {eyebrow && (
              <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: accent ?? "#C6F432" }}>
                {eyebrow}
              </p>
            )}
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{title}</h1>
            {subtitle && <div className="mt-3 max-w-xl text-white/60">{subtitle}</div>}
          </motion.div>
          {actions && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="flex flex-wrap gap-2">
              {actions}
            </motion.div>
          )}
        </div>
        {children}
      </div>
    </section>
  )
}

export function PrimaryButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-lime px-5 text-sm font-bold text-pitch-night transition-all duration-200 hover:scale-[1.03] disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    />
  )
}

export function DarkButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-pitch-night px-5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:pointer-events-none disabled:opacity-50 dark:bg-white dark:text-pitch-night",
        className,
      )}
    />
  )
}

export function GhostButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-card px-5 text-sm font-semibold transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    />
  )
}

export const fieldClass =
  "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none ring-lime/50 transition-shadow focus:ring-2"

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

export function Panel({ title, action, children, className }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn("rounded-3xl border bg-card p-5 shadow-sm md:p-6", className)}
    >
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-lg font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </motion.section>
  )
}
