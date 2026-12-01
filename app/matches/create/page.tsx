"use client"

import { RequireAuth } from "@/components/auth/require-auth"
import { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { addDays, format, setHours, setMinutes } from "date-fns"
import { Check, Globe2, Loader2, Search, Swords } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, PageHeader, Panel, PrimaryButton } from "@/components/app/page-header"
import { TeamCrest } from "@/components/match/team-crest"
import { type ApiMatch, FORMATS, MANAGER_ROLES, post, type TeamSummary, useApi, useMyTeams, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

function defaultKickoff() {
  const d = setMinutes(setHours(addDays(new Date(), 3), 16), 0)
  return format(d, "yyyy-MM-dd'T'HH:mm")
}

function ChallengeForm() {
  const router = useRouter()
  const params = useSearchParams()
  const { signedIn, ready } = useSignedIn()
  const mine = useMyTeams()
  const all = useApi<{ data: TeamSummary[] }>("/teams?limit=50")
  const managed = mine.teams.filter((t) => MANAGER_ROLES.includes(t.myRole))

  const [homeId, setHomeId] = useState("")
  const [mode, setMode] = useState<"team" | "open">("team")
  const [awayId, setAwayId] = useState(params.get("opponent") ?? "")
  const [q, setQ] = useState("")
  const [fmt, setFmt] = useState<string>("11-a-side")
  const [kickoff, setKickoff] = useState(defaultKickoff())
  const [venue, setVenue] = useState("")
  const [duration, setDuration] = useState(90)
  const [notes, setNotes] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!homeId && managed[0]) setHomeId(managed[0].id)
  }, [managed, homeId])

  const opponents = useMemo(
    () => (all.data?.data ?? []).filter((t) => t.id !== homeId && t.name.toLowerCase().includes(q.toLowerCase())),
    [all.data, homeId, q],
  )
  const home = managed.find((t) => t.id === homeId)
  const away = (all.data?.data ?? []).find((t) => t.id === awayId)

  async function submit() {
    if (!homeId) return toast.error("Pick your team")
    if (mode === "team" && !awayId) return toast.error("Pick an opponent, or post an open match")
    if (venue.trim().length < 2) return toast.error("Add a venue")
    setBusy(true)
    try {
      const res = await post<{ data: ApiMatch }>("/matches", {
        homeTeamId: homeId,
        awayTeamId: mode === "team" ? awayId : undefined,
        kickoffAt: new Date(kickoff).toISOString(),
        venue,
        format: fmt,
        durationMinutes: duration,
        notes: notes || undefined,
      })
      toast.success(mode === "team" ? "Challenge sent!" : "Open match posted!")
      router.push(`/matches/${res.data.id}`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create the match")
      setBusy(false)
    }
  }

  if (ready && !signedIn) {
    return (
      <Panel className="text-center">
        <p className="font-display text-xl font-bold">Sign in to challenge a team</p>
        <Link href="/login?next=/matches/create" className="mt-4 inline-flex">
          <PrimaryButton>Sign in</PrimaryButton>
        </Link>
      </Panel>
    )
  }

  if (!mine.loading && signedIn && managed.length === 0) {
    return (
      <Panel className="text-center">
        <p className="font-display text-xl font-bold">You need a team first</p>
        <p className="mt-2 text-muted-foreground">Create your team, then come back to send a challenge.</p>
        <Link href="/teams/create" className="mt-4 inline-flex">
          <PrimaryButton>Create a team</PrimaryButton>
        </Link>
      </Panel>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-6">
        <Panel title="1 · Your team">
          <div className="grid gap-3 sm:grid-cols-2">
            {mine.loading && <div className="h-16 animate-pulse rounded-2xl bg-muted" />}
            {managed.map((t) => (
              <button
                key={t.id}
                onClick={() => setHomeId(t.id)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
                  homeId === t.id ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted",
                )}
              >
                <TeamCrest team={t} className="h-10 w-10" />
                <span className="flex-1 font-semibold">{t.name}</span>
                {homeId === t.id && <Check className="h-5 w-5 text-turf" />}
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="2 · Opponent">
          <div className="mb-4 inline-flex rounded-xl border p-1">
            {[
              { id: "team" as const, label: "Challenge a team", icon: Swords },
              { id: "open" as const, label: "Open match", icon: Globe2 },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => setMode(o.id)}
                className={cn("relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold", mode === o.id ? "text-white" : "text-muted-foreground")}
              >
                {mode === o.id && <motion.span layoutId="opp-mode" className="absolute inset-0 rounded-lg bg-pitch-night" />}
                <o.icon className="relative h-4 w-4" />
                <span className="relative">{o.label}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {mode === "team" ? (
              <motion.div key="team" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <label className="relative block">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input className={cn(fieldClass, "pl-9")} placeholder="Search teams" value={q} onChange={(e) => setQ(e.target.value)} />
                </label>
                <div className="mt-3 grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {opponents.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setAwayId(t.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
                        awayId === t.id ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted",
                      )}
                    >
                      <TeamCrest team={t} className="h-9 w-9" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{t.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {t.city ?? "—"} · {t.wins}W {t.draws}D {t.losses}L
                        </span>
                      </span>
                      {awayId === t.id && <Check className="h-5 w-5 text-turf" />}
                    </button>
                  ))}
                  {!all.loading && opponents.length === 0 && <p className="text-sm text-muted-foreground">No teams found.</p>}
                </div>
              </motion.div>
            ) : (
              <motion.p key="open" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="text-sm text-muted-foreground">
                Your match will be listed under <b>Open challenges</b>. The first team to accept gets the fixture.
              </motion.p>
            )}
          </AnimatePresence>
        </Panel>

        <Panel title="3 · Details">
          <div className="space-y-4">
            <div>
              <span className="text-sm font-semibold">Format</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {FORMATS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFmt(f)}
                    className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition-colors", fmt === f ? "border-pitch-night bg-pitch-night text-white" : "hover:bg-muted")}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kick-off">
                <input type="datetime-local" className={fieldClass} value={kickoff} onChange={(e) => setKickoff(e.target.value)} />
              </Field>
              <Field label="Duration (minutes)">
                <input type="number" min={10} max={180} className={fieldClass} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
              </Field>
            </div>
            <Field label="Venue">
              <input className={fieldClass} placeholder="e.g. Teslim Balogun Stadium" value={venue} onChange={(e) => setVenue(e.target.value)} />
            </Field>
            <Field label="Message (optional)">
              <textarea className={cn(fieldClass, "h-24 py-2")} placeholder="Bring your A-game." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
          </div>
        </Panel>
      </div>

      {/* live preview */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="noise relative overflow-hidden rounded-3xl bg-pitch-night p-6 text-white shadow-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-lime">Preview</p>
          <div className="mt-6 flex items-center justify-between gap-2">
            <div className="flex flex-1 flex-col items-center gap-2 text-center">
              {home ? <TeamCrest team={home} className="h-16 w-16" /> : <div className="h-16 w-16 rounded-2xl bg-white/10" />}
              <p className="text-sm font-semibold">{home?.name ?? "Your team"}</p>
            </div>
            <p className="font-display text-2xl font-extrabold text-white/40">VS</p>
            <div className="flex flex-1 flex-col items-center gap-2 text-center">
              {mode === "team" && away ? (
                <TeamCrest team={away} className="h-16 w-16" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-white/30 text-2xl text-white/50">?</div>
              )}
              <p className="text-sm font-semibold">{mode === "open" ? "Any team" : (away?.name ?? "Opponent")}</p>
            </div>
          </div>
          <div className="mt-6 space-y-2 text-sm text-white/70">
            <p>📅 {kickoff ? format(new Date(kickoff), "EEE d MMM yyyy, h:mm a") : "—"}</p>
            <p>📍 {venue || "Venue"}</p>
            <p>👥 {fmt} · {duration} min</p>
          </div>
          <PrimaryButton className="mt-6 w-full" disabled={busy} onClick={submit}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "team" ? "Send challenge" : "Post open match"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}

function CreateMatchPageContent() {
  return (
    <AppPage>
      <PageHeader eyebrow="New match" title="Challenge a team" subtitle="Pick your side, choose an opponent, and agree a time and place." />
      <main className="relative z-10 mx-auto -mt-12 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        <Suspense>
          <ChallengeForm />
        </Suspense>
      </main>
    </AppPage>
  )
}

export default function CreateMatchPage() {
  return (
    <RequireAuth>
      <CreateMatchPageContent />
    </RequireAuth>
  )
}
