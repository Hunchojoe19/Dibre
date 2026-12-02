"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Building2, Check, Loader2, Megaphone, Search, ShieldCheck, Trophy, Users } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, PageHeader, Panel, PrimaryButton } from "@/components/app/page-header"
import { RequireAuth } from "@/components/auth/require-auth"
import { useAccountStore } from "@/lib/account"
import { type Partner, PARTNER_TYPE_LABEL, post } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const TYPES: { id: Partner["type"]; icon: typeof Building2; desc: string }[] = [
  { id: "club", icon: Trophy, desc: "Senior or amateur football club" },
  { id: "academy", icon: Users, desc: "Youth or development academy" },
  { id: "scout", icon: Search, desc: "Independent or club scout" },
  { id: "agency", icon: Building2, desc: "Player agency or management" },
  { id: "brand", icon: Megaphone, desc: "Brand or sponsor" },
]

function NewPartner() {
  const router = useRouter()
  const setActive = useAccountStore((s) => s.setActive)
  const addPartner = useAccountStore((s) => s.addPartner)
  const [type, setType] = useState<Partner["type"]>("academy")
  const [name, setName] = useState("")
  const [city, setCity] = useState("")
  const [website, setWebsite] = useState("")
  const [about, setAbout] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await post<{ data: Partner }>("/grassroots/partners", {
        name,
        type,
        city: city || null,
        website: website ? (website.startsWith("http") ? website : `https://${website}`) : null,
        about: about || null,
      })
      addPartner(res.data)
      setActive({ kind: "partner", partnerId: res.data.id })
      toast.success(res.data.status === "verified" ? `${res.data.name} is ready — start scouting` : `${res.data.name} created — we'll verify it shortly`)
      router.push("/dashboard")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't create the partner account")
      setBusy(false)
    }
  }

  return (
    <AppPage>
      <PageHeader
        eyebrow="Grassroots · Partners"
        title="Create a partner account"
        subtitle="Scout talent for your club, academy, agency or brand. It's a separate account you can switch to from your profile menu."
        accent="#8B5CF6"
      />
      <main className="relative z-10 mx-auto -mt-12 w-full max-w-5xl flex-1 px-4 pb-24 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Panel>
            <form onSubmit={submit} className="space-y-5">
              <div>
                <span className="text-sm font-semibold">What kind of partner are you?</span>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setType(t.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
                        type === t.id ? "border-violet-500 bg-violet-500/10 ring-2 ring-violet-500/30" : "hover:bg-muted",
                      )}
                    >
                      <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", type === t.id ? "bg-violet-500 text-white" : "bg-muted")}>
                        <t.icon className="h-5 w-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold">{PARTNER_TYPE_LABEL[t.id]}</span>
                        <span className="text-xs text-muted-foreground">{t.desc}</span>
                      </span>
                      {type === t.id && <Check className="h-4 w-4 text-violet-500" />}
                    </button>
                  ))}
                </div>
              </div>
              <Field label="Organisation name">
                <input required minLength={2} className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lagos Talent Academy" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="City">
                  <input className={fieldClass} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lagos" />
                </Field>
                <Field label="Website (optional)">
                  <input className={fieldClass} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="example.com" />
                </Field>
              </div>
              <Field label="About (optional)" hint="Shown to players when you ask to contact them.">
                <textarea className={cn(fieldClass, "h-24 py-2")} maxLength={600} value={about} onChange={(e) => setAbout(e.target.value)} />
              </Field>
              <PrimaryButton type="submit" className="w-full bg-violet-500 text-white" disabled={busy || name.trim().length < 2}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create partner account
              </PrimaryButton>
            </form>
          </Panel>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="noise relative self-start overflow-hidden rounded-3xl bg-pitch-night p-6 text-white">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/40 blur-[70px]" />
            <ShieldCheck className="relative h-8 w-8 text-violet-300" />
            <p className="relative mt-4 font-display text-xl font-bold">How partner accounts work</p>
            <ul className="relative mt-4 space-y-3 text-sm text-white/75">
              {[
                "Search players by position, skill, age and area, and watch their clips",
                "Shortlist players and keep private notes",
                "Once we've verified your organisation, request contact; players choose whether to share their details",
                "Switch between your personal and partner accounts from the profile menu",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime" /> {t}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </main>
    </AppPage>
  )
}

export default function NewPartnerPage() {
  return (
    <RequireAuth>
      <NewPartner />
    </RequireAuth>
  )
}
