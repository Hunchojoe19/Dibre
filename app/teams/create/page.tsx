"use client"

import { RequireAuth } from "@/components/auth/require-auth"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Check, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, PageHeader, Panel, PrimaryButton } from "@/components/app/page-header"
import { TeamCrest } from "@/components/match/team-crest"
import { post, type TeamSummary, uploadTeamLogo, useSignedIn } from "@/lib/dibre-api"
import { LogoDropzone } from "@/components/team/logo-upload"
import { cn } from "@/lib/utils"

const COLORS = ["#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#3B82F6", "#06B6D4", "#10B981", "#84CC16", "#0F172A", "#78716C"]

function CreateTeamPageContent() {
  const router = useRouter()
  const { signedIn, ready } = useSignedIn()
  const [name, setName] = useState("")
  const [shortName, setShortName] = useState("")
  const [city, setCity] = useState("")
  const [color, setColor] = useState(COLORS[0])
  const [busy, setBusy] = useState(false)
  const [logo, setLogo] = useState<{ blob: Blob; url: string } | null>(null)

  const preview = { name: name || "Your Team", shortName: shortName || null, primaryColor: color, logoUrl: logo?.url ?? null }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await post<{ data: TeamSummary }>("/teams", {
        name,
        shortName: shortName || undefined,
        city: city || undefined,
        primaryColor: color,
      })
      if (logo) {
        try {
          await uploadTeamLogo(res.data.id, logo.blob)
        } catch (err) {
          toast.warning(`Team created, but the logo didn't upload: ${err instanceof Error ? err.message : "unknown error"}. You can add it from the team page.`)
        }
      }
      toast.success(`${res.data.name} created — now add your players`)
      router.push(`/teams/${res.data.id}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't create team")
      setBusy(false)
    }
  }

  return (
    <AppPage>
      <PageHeader eyebrow="New team" title="Create your team" subtitle="You'll be the captain. Add players and positions next." />
      <main className="relative z-10 mx-auto -mt-12 w-full max-w-4xl flex-1 px-4 pb-24 md:px-6">
        {ready && !signedIn ? (
          <Panel className="text-center">
            <p className="font-display text-xl font-bold">Sign in to create a team</p>
            <Link href="/login?next=/teams/create" className="mt-4 inline-flex">
              <PrimaryButton>Sign in</PrimaryButton>
            </Link>
          </Panel>
        ) : (
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
            <Panel>
              <form onSubmit={submit} className="space-y-4">
                <Field label="Team name">
                  <input required minLength={2} className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lekki Lions" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Short name" hint="2–5 letters, shown on the badge">
                    <input maxLength={5} className={cn(fieldClass, "uppercase")} value={shortName} onChange={(e) => setShortName(e.target.value)} placeholder="LKL" />
                  </Field>
                  <Field label="City / area">
                    <input className={fieldClass} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lekki" />
                  </Field>
                </div>
                <LogoDropzone value={logo} onChange={setLogo} />
                <div>
                  <span className="text-sm font-semibold">Team colour</span>
                  {logo && <span className="ml-2 text-xs text-muted-foreground">Used for cards, highlights and shirt numbers</span>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setColor(c)}
                        className={cn("flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110", color === c && "ring-2 ring-offset-2 ring-pitch-night")}
                        style={{ background: c }}
                        aria-label={c}
                      >
                        {color === c && <Check className="h-4 w-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
                <PrimaryButton type="submit" className="w-full" disabled={busy || name.trim().length < 2}>
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create team
                </PrimaryButton>
              </form>
            </Panel>
            <div className="noise relative flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-pitch-night p-8 text-white">
              <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(circle at 50% 40%, ${color}, transparent 65%)` }} />
              <motion.div key={color + shortName} initial={{ scale: 0.8, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
                <TeamCrest team={preview} className="relative h-36 w-36" />
              </motion.div>
              <p className="relative mt-6 font-display text-2xl font-extrabold">{preview.name}</p>
              <p className="relative text-sm text-white/60">{city || "Your city"}</p>
            </div>
          </div>
        )}
      </main>
    </AppPage>
  )
}

export default function CreateTeamPage() {
  return (
    <RequireAuth>
      <CreateTeamPageContent />
    </RequireAuth>
  )
}
