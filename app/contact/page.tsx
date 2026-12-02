"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { CheckCircle2, Handshake, HelpCircle, Loader2, Lock, MessageSquare, Newspaper, Send, Video } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, PageHeader, Panel, PrimaryButton } from "@/components/app/page-header"
import { useAuthStore } from "@/lib/auth-store"
import { post } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const TOPICS = [
  { id: "general", label: "General", icon: MessageSquare },
  { id: "support", label: "Help & support", icon: HelpCircle },
  { id: "partnership", label: "Partnerships", icon: Handshake },
  { id: "grassroots", label: "Grassroots", icon: Video },
  { id: "privacy", label: "Privacy & data", icon: Lock },
  { id: "press", label: "Press", icon: Newspaper },
] as const

type Topic = (typeof TOPICS)[number]["id"]

function ContactForm() {
  const params = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const initialTopic = (TOPICS.find((t) => t.id === params.get("topic"))?.id ?? "general") as Topic
  const [topic, setTopic] = useState<Topic>(initialTopic)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [website, setWebsite] = useState("") // honeypot
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (user) {
      setName((n) => n || user.name)
      setEmail((e) => e || user.email)
    }
  }, [user])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await post("/contact", { name, email, topic, message, website })
      setSent(true)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't send your message")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel>
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lime text-pitch-night">
              <CheckCircle2 className="h-8 w-8" />
            </motion.span>
            <p className="mt-5 font-display text-2xl font-bold">Message sent</p>
            <p className="mt-2 text-muted-foreground">Thanks, {name.split(" ")[0]}. We&apos;ll reply to {email}.</p>
            <button onClick={() => (setSent(false), setMessage(""))} className="mt-6 text-sm font-semibold underline underline-offset-4">
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div>
              <span className="text-sm font-semibold">What&apos;s it about?</span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TOPICS.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setTopic(t.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border p-3 text-left text-sm font-semibold transition-all",
                      topic === t.id ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted",
                    )}
                  >
                    <t.icon className={cn("h-4 w-4", topic === t.id ? "text-turf" : "text-muted-foreground")} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name">
                <input required minLength={2} className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Email">
                <input required type="email" className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
            </div>
            <Field label="Message">
              <textarea required minLength={10} maxLength={3000} className={cn(fieldClass, "h-40 py-2")} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" />
            </Field>
            {/* Honeypot: hidden from people, bots fill it in */}
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
            <PrimaryButton type="submit" className="w-full sm:w-auto" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send message
            </PrimaryButton>
            <p className="text-xs text-muted-foreground">
              We use your details only to reply. See our <Link href="/privacy" className="underline">privacy policy</Link>.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </Panel>
  )
}

export default function ContactPage() {
  return (
    <AppPage>
      <PageHeader eyebrow="Contact" title="Get in touch" subtitle="Questions, partnerships, feedback or a problem with your account — we read every message." />
      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Suspense>
            <ContactForm />
          </Suspense>
          <div className="space-y-4">
            {[
              {
                icon: Handshake,
                title: "Club, academy or scout?",
                body: "Create a partner account to start shortlisting players straight away.",
                link: { href: "/partners/new", label: "Create partner account" },
              },
              {
                icon: Video,
                title: "Want to get scouted?",
                body: "Build your talent profile and upload skill clips.",
                link: { href: "/grassroots/profile", label: "Showcase your talent" },
              },
              {
                icon: HelpCircle,
                title: "Quick answers",
                body: "How challenges, results and tournaments work.",
                link: { href: "/#faq", label: "Read the FAQ" },
              },
            ].map((c, i) => (
              <motion.div key={c.title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08 }} className="rounded-3xl border bg-card p-5">
                <c.icon className="h-6 w-6 text-turf" />
                <p className="mt-3 font-semibold">{c.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
                <Link href={c.link.href} className="mt-3 inline-flex text-sm font-semibold text-turf hover:underline">
                  {c.link.label} →
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </AppPage>
  )
}
