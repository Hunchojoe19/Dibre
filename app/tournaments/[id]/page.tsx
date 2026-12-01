"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Loader2, MapPin, Plus, Shuffle, Trophy, UserPlus, Users } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, Panel, PrimaryButton } from "@/components/app/page-header"
import { PitchLines } from "@/components/landing/pitch-lines"
import { ApiProblem } from "@/components/match/api-down"
import { MatchCard } from "@/components/match/match-card"
import { TeamCrest } from "@/components/match/team-crest"
import { dateRange, StandingsTable, TournamentStatus } from "@/components/tournament/parts"
import { JoinDialog, spotBlocker, TournamentSpots } from "@/components/tournament/spots"
import { post, type TeamSummary, type TournamentDetail, useApi, useMyTeams, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

function OrganizerTools({ t, onChanged }: { t: TournamentDetail; onChanged: () => void }) {
  const all = useApi<{ data: TeamSummary[] }>("/teams?limit=50")
  const inIds = new Set([...t.teams, ...t.applications].map((x) => x.id))
  const options = (all.data?.data ?? []).filter((x) => !inIds.has(x.id))
  const [teamId, setTeamId] = useState("")
  const [venue, setVenue] = useState(t.location ?? "")
  const [busy, setBusy] = useState<string | null>(null)

  async function go(key: string, path: string, body: unknown, msg: string) {
    setBusy(key)
    try {
      await post(path, body)
      toast.success(msg)
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setBusy(null)
    }
  }

  return (
    <Panel
      title="Organiser tools"
      className="border-lime/40"
      action={
        t.applications.length > 0 ? (
          <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-600">
            {t.applications.length} application{t.applications.length > 1 ? "s" : ""} to review in Teams
          </span>
        ) : undefined
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <Field label="Add a team">
            <select className={fieldClass} value={teamId} onChange={(e) => setTeamId(e.target.value)}>
              <option value="">Choose a team…</option>
              {options.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </Field>
          <PrimaryButton disabled={!teamId || !!busy} onClick={() => go("add", `/tournaments/${t.id}/teams`, { teamId }, "Team added")}>
            {busy === "add" ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Add team
          </PrimaryButton>
        </div>
        <div className="space-y-3">
          <Field label="Generate fixtures" hint={t.type === "league" ? "Every team plays every other team once, a week apart." : "Random first-round pairings."}>
            <input className={fieldClass} placeholder="Venue" value={venue} onChange={(e) => setVenue(e.target.value)} />
          </Field>
          <PrimaryButton
            disabled={!!busy || t.matches.length > 0 || t.teams.length < 2 || venue.length < 2}
            onClick={() => go("fix", `/tournaments/${t.id}/fixtures`, { venue }, "Fixtures generated — the tournament is live!")}
          >
            {busy === "fix" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shuffle className="h-4 w-4" />}
            {t.matches.length > 0 ? "Fixtures already generated" : "Generate fixtures"}
          </PrimaryButton>
        </div>
      </div>
    </Panel>
  )
}

export default function TournamentPage() {
  const { id } = useParams<{ id: string }>()
  const { data, error, loading, reload } = useApi<{ data: TournamentDetail }>(`/tournaments/${id}`)
  const mine = useMyTeams()
  const { signedIn } = useSignedIn()
  const t = data?.data
  const [tab, setTab] = useState<"table" | "fixtures" | "teams">("table")
  const [tabChosen, setTabChosen] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)
  const accent = t?.accentColor ?? "#C6F432"

  // While registration is open, start on the teams/spots tab
  useEffect(() => {
    if (t && !tabChosen && t.status === "registration") setTab("teams")
  }, [t, tabChosen])

  const upcoming = t?.matches.filter((m) => ["live", "scheduled", "pending"].includes(m.status)) ?? []
  const results = (t?.matches.filter((m) => ["completed", "disputed"].includes(m.status)) ?? []).reverse()
  const blocker = t ? spotBlocker(t, mine.teams, signedIn) : null
  const myEntryTeam = t?.myEntry ? [...t.teams, ...t.applications].find((x) => x.id === t.myEntry!.teamId) : undefined

  const tabs = [
    { id: "table" as const, label: t?.type === "knockout" ? "Bracket" : "Table" },
    { id: "fixtures" as const, label: `Fixtures & results` },
    { id: "teams" as const, label: `Teams${t ? ` · ${t.teams.length}/${t.maxTeams}` : ""}`, badge: t?.applications.length || 0 },
  ]

  return (
    <AppPage>
      <section className="noise relative overflow-hidden bg-pitch-night pb-24 pt-28 text-white">
        <div className="absolute inset-0 opacity-30">
          <PitchLines ball={false} />
        </div>
        <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: `radial-gradient(800px circle at 80% 0%, ${accent}55, transparent 60%)` }} />
        <Trophy className="pointer-events-none absolute -right-10 top-16 h-80 w-80 rotate-12 text-white/[0.04]" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <Link href="/tournaments" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All tournaments
          </Link>
          {loading && <div className="mt-8 h-40 animate-pulse rounded-3xl bg-white/5" />}
          {t && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
              <div className="flex flex-wrap items-center gap-2">
                <TournamentStatus status={t.status} />
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">{t.type}</span>
              </div>
              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{t.name}</h1>
              {t.description && <p className="mt-3 max-w-2xl text-white/60">{t.description}</p>}
              <div className="mt-6 flex flex-wrap gap-2 text-sm">
                {[
                  { i: CalendarDays, v: dateRange(t) },
                  { i: MapPin, v: t.location },
                  { i: Users, v: `${t.matchFormat} · ${t.teams.length}/${t.maxTeams} teams` },
                  { i: Trophy, v: t.prize },
                ]
                  .filter((x) => x.v)
                  .map(({ i: I, v }) => (
                    <span key={v} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-white/80">
                      <I className="h-4 w-4" style={{ color: accent }} /> {v}
                    </span>
                  ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {t.myEntry?.status === "approved" && myEntryTeam && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-sm font-bold text-pitch-night">
                    <CheckCircle2 className="h-4 w-4" /> {myEntryTeam.name} is in
                  </span>
                )}
                {t.myEntry?.status === "pending" && myEntryTeam && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-2 text-sm font-semibold text-amber-300 ring-1 ring-amber-400/40">
                    <Clock className="h-4 w-4" /> {myEntryTeam.name}&apos;s application is pending
                  </span>
                )}
                {!blocker && (t.status === "registration" || t.isOrganizer) && t.spotsLeft > 0 && (
                  <button
                    onClick={() => setApplyOpen(true)}
                    className="group inline-flex h-12 items-center gap-2 rounded-2xl px-5 font-bold text-pitch-night transition-transform hover:scale-[1.03]"
                    style={{ background: accent }}
                  >
                    <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />
                    {t.isOrganizer ? "Add a team" : "Apply to join"}
                    <span className="rounded-lg bg-pitch-night/15 px-2 py-0.5 text-xs">{t.spotsLeft} spots left</span>
                  </button>
                )}
                {t.status === "registration" && t.spotsLeft === 0 && !t.myEntry && <span className="text-sm text-white/60">All spots are taken.</span>}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 md:px-6">
        {error && <ApiProblem error={error} onRetry={reload} />}
        {t && (
          <>
            <div className="flex gap-1 overflow-x-auto rounded-2xl border bg-card p-2 shadow-lg">
              {tabs.map((x) => (
                <button
                  key={x.id}
                  onClick={() => (setTab(x.id), setTabChosen(true))}
                  className={cn("relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold", tab === x.id ? "text-white" : "text-muted-foreground hover:text-foreground")}
                >
                  {tab === x.id && <motion.span layoutId="tdetail-tab" className="absolute inset-0 rounded-xl bg-pitch-night" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative flex items-center gap-2">
                    {x.label}
                    {"badge" in x && !!x.badge && (
                      <span className="rounded-md bg-amber-400 px-1.5 text-[11px] font-bold text-pitch-night">{x.badge} pending</span>
                    )}
                  </span>
                </button>
              ))}
            </div>

            {t.isOrganizer && <OrganizerTools t={t} onChanged={reload} />}
            {applyOpen && (
              <JoinDialog
                t={t}
                myTeams={mine.teams}
                signedIn={signedIn}
                onChanged={() => (reload(), mine.reload())}
                spot={t.teams.length + t.applications.length + 1}
                open
                onOpenChange={(o) => !o && setApplyOpen(false)}
              />
            )}

            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                {tab === "table" &&
                  (t.type === "league" ? (
                    <Panel title="League table">
                      {t.standings.length ? <StandingsTable rows={t.standings} accent={accent} /> : <p className="text-sm text-muted-foreground">Add teams to see the table.</p>}
                    </Panel>
                  ) : (
                    <Panel title="Knockout bracket">
                      {t.matches.length === 0 ? (
                        <p className="text-sm text-muted-foreground">The draw hasn&apos;t been made yet. {t.teams.length} teams entered.</p>
                      ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                          {t.matches.map((m, i) => (
                            <MatchCard key={m.id} match={m} index={i} />
                          ))}
                        </div>
                      )}
                    </Panel>
                  ))}

                {tab === "fixtures" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="mb-4 font-display text-xl font-bold">Upcoming</h2>
                      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {upcoming.map((m, i) => (
                          <MatchCard key={m.id} match={m} index={i} />
                        ))}
                      </div>
                      {upcoming.length === 0 && <p className="text-sm text-muted-foreground">No upcoming fixtures.</p>}
                    </div>
                    <div>
                      <h2 className="mb-4 font-display text-xl font-bold">Results</h2>
                      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {results.map((m, i) => (
                          <MatchCard key={m.id} match={m} index={i} />
                        ))}
                      </div>
                      {results.length === 0 && <p className="text-sm text-muted-foreground">No results yet.</p>}
                    </div>
                  </div>
                )}

                {tab === "teams" && (
                  <TournamentSpots t={t} myTeams={mine.teams} signedIn={signedIn} onChanged={() => (reload(), mine.reload())} />
                )}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </main>
    </AppPage>
  )
}
