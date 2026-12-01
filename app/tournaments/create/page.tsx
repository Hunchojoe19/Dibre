"use client"

import { RequireAuth } from "@/components/auth/require-auth"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { addDays, format } from "date-fns"
import { Check, Loader2, Trophy } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, PageHeader, Panel, PrimaryButton } from "@/components/app/page-header"
import { TeamCrest } from "@/components/match/team-crest"
import { FORMATS, post, type TeamSummary, type Tournament, useApi, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const ACCENTS = ["#C6F432", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#3B82F6", "#06B6D4", "#10B981"]

function CreateTournamentPageContent() {
  const router = useRouter()
  const { signedIn, ready } = useSignedIn()
  const teams = useApi<{ data: TeamSummary[] }>("/teams?limit=50")
  const [name, setName] = useState("")
  const [type, setType] = useState<"league" | "knockout">("league")
  const [fmt, setFmt] = useState<string>("11-a-side")
  const [location, setLocation] = useState("")
  const [start, setStart] = useState(format(addDays(new Date(), 7), "yyyy-MM-dd"))
  const [end, setEnd] = useState(format(addDays(new Date(), 49), "yyyy-MM-dd"))
  const [maxTeams, setMaxTeams] = useState(8)
  const [prize, setPrize] = useState("")
  const [description, setDescription] = useState("")
  const [accent, setAccent] = useState(ACCENTS[0])
  const [picked, setPicked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < maxTeams ? [...p, id] : p))

  async function submit() {
    setBusy(true)
    try {
      const res = await post<{ data: Tournament }>("/tournaments", {
        name,
        type,
        matchFormat: fmt,
        location: location || undefined,
        startDate: new Date(start).toISOString(),
        endDate: end ? new Date(end).toISOString() : undefined,
        maxTeams,
        prize: prize || undefined,
        description: description || undefined,
        accentColor: accent,
        teamIds: picked,
      })
      toast.success("Tournament created")
      router.push(`/tournaments/${res.data.id}`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create tournament")
      setBusy(false)
    }
  }

  return (
    <AppPage>
      <PageHeader eyebrow="New tournament" title="Start a tournament" subtitle="Set it up, add teams, then generate the fixtures in one click." accent={accent} />
      <main className="relative z-10 mx-auto -mt-12 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        {ready && !signedIn ? (
          <Panel className="text-center">
            <p className="font-display text-xl font-bold">Sign in to create a tournament</p>
            <Link href="/login?next=/tournaments/create" className="mt-4 inline-flex">
              <PrimaryButton>Sign in</PrimaryButton>
            </Link>
          </Panel>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div className="space-y-6">
              <Panel title="Basics">
                <div className="space-y-4">
                  <Field label="Name">
                    <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lagos Sunday League" />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        ["league", "League", "Everyone plays everyone. Points decide the winner."],
                        ["knockout", "Knockout", "Win or go home. Last team standing lifts the cup."],
                      ] as const
                    ).map(([id, label, desc]) => (
                      <button
                        key={id}
                        onClick={() => setType(id)}
                        className={cn("rounded-2xl border p-4 text-left transition-all", type === id ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted")}
                      >
                        <p className="font-semibold">{label}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
                      </button>
                    ))}
                  </div>
                  <div>
                    <span className="text-sm font-semibold">Match format</span>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {FORMATS.map((f) => (
                        <button
                          key={f}
                          onClick={() => setFmt(f)}
                          className={cn("rounded-full border px-4 py-2 text-sm font-semibold", fmt === f ? "border-pitch-night bg-pitch-night text-white" : "hover:bg-muted")}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Starts">
                      <input type="date" className={fieldClass} value={start} onChange={(e) => setStart(e.target.value)} />
                    </Field>
                    <Field label="Ends">
                      <input type="date" className={fieldClass} value={end} onChange={(e) => setEnd(e.target.value)} />
                    </Field>
                    <Field label="Max teams">
                      <input type="number" min={2} max={64} className={fieldClass} value={maxTeams} onChange={(e) => setMaxTeams(Number(e.target.value))} />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Location">
                      <input className={fieldClass} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Main venue" />
                    </Field>
                    <Field label="Prize (optional)">
                      <input className={fieldClass} value={prize} onChange={(e) => setPrize(e.target.value)} placeholder="Trophy + medals" />
                    </Field>
                  </div>
                  <Field label="Description (optional)">
                    <textarea className={cn(fieldClass, "h-20 py-2")} value={description} onChange={(e) => setDescription(e.target.value)} />
                  </Field>
                </div>
              </Panel>
              <Panel title={`Teams · ${picked.length}/${maxTeams}`}>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(teams.data?.data ?? []).map((tm) => {
                    const on = picked.includes(tm.id)
                    return (
                      <button
                        key={tm.id}
                        onClick={() => toggle(tm.id)}
                        className={cn("flex items-center gap-3 rounded-2xl border p-3 text-left transition-all", on ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted")}
                      >
                        <TeamCrest team={tm} className="h-9 w-9" />
                        <span className="flex-1 font-semibold">{tm.name}</span>
                        {on && <Check className="h-5 w-5 text-turf" />}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">You can add more teams later — teams can also enter themselves while registration is open.</p>
              </Panel>
            </div>

            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="noise relative overflow-hidden rounded-3xl bg-pitch-night p-6 text-white shadow-2xl">
                <div className="absolute inset-0 opacity-50" style={{ background: `radial-gradient(circle at 85% 10%, ${accent}, transparent 55%)` }} />
                <Trophy className="absolute -bottom-6 -right-4 h-36 w-36 rotate-12 text-white/10" />
                <div className="relative">
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: accent }}>
                    Preview
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-extrabold">{name || "Your tournament"}</h3>
                  <p className="mt-1 text-sm text-white/60">
                    {type === "league" ? "League" : "Knockout"} · {fmt}
                  </p>
                  <div className="mt-5 flex -space-x-2">
                    {picked.map((pid) => {
                      const tm = teams.data?.data.find((x) => x.id === pid)
                      return tm ? (
                        <motion.span key={pid} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                          <TeamCrest team={tm} className="h-9 w-9" />
                        </motion.span>
                      ) : null
                    })}
                  </div>
                  <div className="mt-6">
                    <span className="text-xs font-semibold text-white/60">Accent colour</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {ACCENTS.map((c) => (
                        <button key={c} onClick={() => setAccent(c)} className={cn("h-7 w-7 rounded-full transition-transform hover:scale-110", accent === c && "ring-2 ring-white ring-offset-2 ring-offset-pitch-night")} style={{ background: c }} aria-label={c} />
                      ))}
                    </div>
                  </div>
                  <PrimaryButton className="mt-6 w-full" disabled={busy || name.trim().length < 3} onClick={submit}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create tournament
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </AppPage>
  )
}

export default function CreateTournamentPage() {
  return (
    <RequireAuth>
      <CreateTournamentPageContent />
    </RequireAuth>
  )
}
