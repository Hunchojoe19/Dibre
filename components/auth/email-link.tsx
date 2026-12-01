"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { KeyRound, Loader2, Mail, MailCheck, Wand2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/lib/auth-store"
import { cn } from "@/lib/utils"
import { FormError } from "./auth-shell"

export type AuthMethod = "password" | "link"

/** "Password | Email link" switch shown above the email form. */
export function MethodToggle({ value, onChange }: { value: AuthMethod; onChange: (m: AuthMethod) => void }) {
  return (
    <div className="mb-5 grid grid-cols-2 rounded-xl border bg-muted/40 p-1" role="tablist">
      {(
        [
          ["password", "Password", KeyRound],
          ["link", "Email link", Wand2],
        ] as const
      ).map(([id, label, Icon]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={cn("relative flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors", value === id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {value === id && <motion.span layoutId="auth-method" className="absolute inset-0 rounded-lg bg-background shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
          <Icon className="relative h-4 w-4" />
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * Passwordless sign-in / sign-up: we email a one-time link, the user clicks it
 * and lands on /auth/email-link, which finishes signing them in.
 */
export function EmailLinkForm({ mode, next = "/dashboard", initialEmail = "" }: { mode: "login" | "signup"; next?: string; initialEmail?: string }) {
  const { sendSignInLink, isLoading, error } = useAuthStore()
  const [email, setEmail] = useState(initialEmail)
  const [name, setName] = useState("")
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  async function send(e?: React.FormEvent) {
    e?.preventDefault()
    if (await sendSignInLink(email.trim(), { name: mode === "signup" ? name.trim() : undefined, next })) {
      setSentTo(email.trim())
      setCooldown(30)
    }
  }

  return (
    <AnimatePresence mode="wait">
      {sentTo ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="rounded-2xl border bg-lime/5 p-6 text-center"
        >
          <motion.div
            initial={{ y: 10, rotate: -10 }}
            animate={{ y: [10, -4, 0], rotate: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lime text-pitch-night"
          >
            <MailCheck className="h-7 w-7" />
          </motion.div>
          <p className="mt-4 font-display text-xl font-bold">Check your inbox</p>
          <p className="mt-1 text-sm text-muted-foreground">
            We sent a sign-in link to <b className="text-foreground">{sentTo}</b>. Open it on this device to {mode === "signup" ? "finish creating your account" : "sign in"} — no password needed.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">Can&apos;t see it? Check spam or promotions.</p>
          <FormError message={error} />
          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={cooldown > 0 || isLoading}
              onClick={() => send()}
              className="text-sm font-semibold underline-offset-4 hover:underline disabled:text-muted-foreground disabled:no-underline"
            >
              {isLoading ? "Sending…" : cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend link"}
            </button>
            <button type="button" onClick={() => setSentTo(null)} className="text-xs text-muted-foreground hover:text-foreground">
              Use a different email
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.form key="form" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} onSubmit={send} className="space-y-4">
          <FormError message={error} />
          {mode === "signup" && (
            <div className="space-y-2">
              <Label htmlFor="link-name">Full name</Label>
              <Input id="link-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" placeholder="Ada Okafor" className="h-12 rounded-xl" />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="link-email">Email</Label>
            <Input id="link-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" className="h-12 rounded-xl" />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-pitch-night font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(198,244,50,0.6)] disabled:opacity-60 dark:bg-lime dark:text-pitch-night"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Email me a sign-in link
          </button>
          <p className="text-center text-xs text-muted-foreground">We&apos;ll email you a magic link. It works once and expires after a while.</p>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
