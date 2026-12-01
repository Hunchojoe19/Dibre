"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, Crown, Loader2, Swords, Trash2, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, Panel, PrimaryButton } from "@/components/app/page-header"
import { ApiProblem } from "@/components/match/api-down"
import { MatchCard } from "@/components/match/match-card"
import { TeamCrest, teamColor } from "@/components/match/team-crest"
import { PitchLines } from "@/components/landing/pitch-lines"
import {
  type ApiMatch,
  del,
  MANAGER_ROLES,
  type Player,
  POSITION_LABEL,
  POSITIONS,
  positionGroup,
  post,
  type TeamDetail,
  useApi,
  useMyTeams,
} from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const GROUPS = ["Goalkeepers", "Defenders", "Midfielders", "Forwards"] as const

function AddPlayer({ teamId, onAdded }: { teamId: string; onAdded: () => void }) {
  const [name, setName] = useState("")
  const [position, setPosition] = useState("CM")
  const [num, setNum] = useState("")
  const [captain, setCaptain] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        try {
          await post(`/teams/${teamId}/players`, { name, position, jerseyNumber: num ? Number(num) : undefined, isCaptain: captain })
          toast.success(`${name} added`)
          setName("")
          setNum("")
          setCaptain(false)
          onAdded()
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Couldn't add player")
        } finally {
          setBusy(false)
        }
      }}
      className="grid gap-3 sm:grid-cols-[2fr_1.4fr_0.8fr_auto] sm:items-end"
    >
      <Field label="Player name">
        <input required minLength={2} className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
      </Field>
      <Field label="Position">
        <select className={fieldClass} value={position} onChange={(e) => setPosition(e.target.value)}>
          {POSITIONS.map((p) => (
            <option key={p} value={p}>
              {p} — {POSITION_LABEL[p]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="No.">
        <input type="number" min={0} max={99} className={fieldClass} value={num} onChange={(e) => setNum(e.target.value)} placeholder="10" />
      </Field>
      <PrimaryButton type="submit" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Add
      </PrimaryButton>
      <label className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-4">
        <input type="checkbox" checked={captain} onChange={(e) => setCaptain(e.target.checked)} className="h-4 w-4 accent-lime" /> Team captain
      </label>
    </form>
  )
}

export default function TeamPage() {
  const { id } = useParams<{ id: string }>()
  const team = useApi<{ data: TeamDetail }>(`/teams/${id}`)
  const matches = useApi<{ data: ApiMatch[] }>(`/matches?teamId=${id}&limit=12`)
  const mine = useMyTeams()
  const t = team.data?.data
  const myRole = mine.teams.find((x) => x.id === id)?.myRole
  const canManage = !!myRole && MANAGER_ROLES.includes(myRole)
  const canChallenge = !canManage && mine.teams.some((x) => x.id !== id && MANAGER_ROLES.includes(x.myRole))

  async function remove(p: Player) {
    try {
      await del(`/teams/${id}/players/${p.id}`)
      toast.success(`${p.name} removed`)
      team.reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't remove player")
    }
  }

  const played = t ? t.wins + t.draws + t.losses : 0
  const ms = matches.data?.data ?? []
  const upcoming = ms.filter((m) => ["live", "scheduled", "pending", "open"].includes(m.status))
  const results = ms.filter((m) => m.status === "completed")

  return (
    <AppPage>
      <section className="noise relative overflow-hidden bg-pitch-night pb-20 pt-28 text-white">
        <div className="absolute inset-0 opacity-30">
          <PitchLines ball={false} />
        </div>
        {t && <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: `radial-gradient(700px circle at 20% 50%, ${teamColor(t)}66, transparent 60%)` }} />}
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <Link href="/teams" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All teams
          </Link>
          {t && (
            <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
              <motion.div initial={{ scale: 0.6, rotate: -15, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14 }}>
                <TeamCrest team={t} className="h-32 w-32 md:h-40 md:w-40" />
              </motion.div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="flex-1">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime">{t.city ?? "Team"}</p>
                <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{t.name}</h1>
                <div className="mt-5 flex flex-wrap gap-3">
                  {[
                    ["Played", played],
                    ["Won", t.wins],
                    ["Drawn", t.draws],
                    ["Lost", t.losses],
                    ["Goals", `${t.goalsFor}:${t.goalsAgainst}`],
                    ["Squad", t.players.length],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2">
                      <p className="font-display text-xl font-extrabold">{v}</p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">{k}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
              {canChallenge && (
                <Link href={`/matches/create?opponent=${t.id}`}>
                  <PrimaryButton className="h-12 rounded-2xl">
                    <Swords className="h-5 w-5" /> Challenge {t.shortName ?? "them"}
                  </PrimaryButton>
                </Link>
              )}
            </div>
          )}
          {team.loading && <div className="mt-8 h-40 animate-pulse rounded-3xl bg-white/5" />}
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 md:px-6">
        {team.error && <ApiProblem error={team.error} onRetry={team.reload} />}
        {t && (
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div className="space-y-6">
              {canManage && (
                <Panel title="Add a player">
                  <AddPlayer teamId={t.id} onAdded={team.reload} />
                </Panel>
              )}
              <Panel title={`Squad · ${t.players.length}`}>
                {t.players.length === 0 && <p className="text-sm text-muted-foreground">No players yet{canManage ? " — add your first above." : "."}</p>}
                <div className="space-y-5">
                  {GROUPS.map((g) => {
                    const list = t.players.filter((p) => positionGroup(p.position) === g)
                    if (!list.length) return null
                    return (
                      <div key={g}>
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{g}</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <AnimatePresence>
                            {list.map((p) => (
                              <motion.div
                                key={p.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="group flex items-center gap-3 rounded-2xl border p-3 transition-colors hover:bg-muted/60"
                              >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold text-white" style={{ background: teamColor(t) }}>
                                  {p.jerseyNumber ?? "–"}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5 truncate font-semibold">
                                    {p.name}
                                    {p.isCaptain && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                                  </span>
                                  <span className="text-xs text-muted-foreground">{POSITION_LABEL[p.position]}</span>
                                </span>
                                <span className="rounded-md bg-pitch-night px-2 py-0.5 text-[10px] font-bold text-white">{p.position}</span>
                                {canManage && (
                                  <button onClick={() => remove(p)} className="rounded-lg p-1.5 text-muted-foreground opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100" aria-label={`Remove ${p.name}`}>
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Panel>
            </div>
            <div className="space-y-6">
              <Panel title="Staff">
                <ul className="space-y-2">
                  {t.members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-xs font-extrabold text-pitch-night">
                        {m.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                      </span>
                      <span className="flex-1 text-sm font-semibold">{m.name}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", m.role === "player" ? "bg-muted text-muted-foreground" : "bg-pitch-night text-lime")}>{m.role}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title="Fixtures">
                <div className="space-y-4">
                  {upcoming.slice(0, 3).map((m, i) => (
                    <MatchCard key={m.id} match={m} index={i} />
                  ))}
                  {!matches.loading && upcoming.length === 0 && <p className="text-sm text-muted-foreground">No upcoming matches.</p>}
                </div>
              </Panel>
              <Panel title="Recent results">
                <div className="space-y-4">
                  {results.slice(0, 3).map((m, i) => (
                    <MatchCard key={m.id} match={m} index={i} />
                  ))}
                  {!matches.loading && results.length === 0 && <p className="text-sm text-muted-foreground">No results yet.</p>}
                </div>
              </Panel>
            </div>
          </div>
        )}
      </main>
    </AppPage>
  )
}
