"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, Crown, Loader2, Pencil, Shield, Swords, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, Panel, PrimaryButton } from "@/components/app/page-header"
import { ApiProblem } from "@/components/match/api-down"
import { MatchCard } from "@/components/match/match-card"
import { TeamCrest, teamColor } from "@/components/match/team-crest"
import { PitchLines } from "@/components/landing/pitch-lines"
import { EditPlayerDialog } from "@/components/team/player-dialog"
import { EditableTeamCrest } from "@/components/team/logo-upload"
import {
  type ApiMatch,
  MANAGER_ROLES,
  patch,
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

function AddPlayer({
  teamId,
  hasCaptain,
  currentViceCaptain,
  onAdded,
}: {
  teamId: string
  hasCaptain: boolean
  currentViceCaptain?: Player
  onAdded: () => void
}) {
  const [name, setName] = useState("")
  const [position, setPosition] = useState("CM")
  const [num, setNum] = useState("")
  const [assignRole, setAssignRole] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        try {
          await post(`/teams/${teamId}/players`, {
            name,
            position,
            jerseyNumber: num ? Number(num) : undefined,
            ...(hasCaptain ? { isViceCaptain: assignRole } : { isCaptain: assignRole }),
          })
          toast.success(`${name} added`)
          setName("")
          setNum("")
          setAssignRole(false)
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
        <input type="checkbox" checked={assignRole} onChange={(e) => setAssignRole(e.target.checked)} className="h-4 w-4 accent-lime" />
        {hasCaptain ? (
          <span>
            Vice captain
            {currentViceCaptain && <span className="ml-1 text-xs opacity-70">(replaces {currentViceCaptain.name})</span>}
          </span>
        ) : (
          "Team captain"
        )}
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

  const [editing, setEditing] = useState<Player | null>(null)
  const captain = t?.players.find((p) => p.isCaptain)
  const viceCaptain = t?.players.find((p) => p.isViceCaptain)

  async function makeCaptain(p: Player) {
    try {
      await patch(`/teams/${id}/players/${p.id}`, { isCaptain: true })
      toast.success(
        captain && captain.id !== p.id ? `${p.name} is now captain · ${captain.name} is vice captain` : `${p.name} is now captain`,
      )
      team.reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update captain")
    }
  }

  async function makeViceCaptain(p: Player) {
    try {
      await patch(`/teams/${id}/players/${p.id}`, { isViceCaptain: true })
      toast.success(`${p.name} is now vice captain`)
      team.reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update vice captain")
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
                <EditableTeamCrest team={t} canEdit={canManage} onChanged={team.reload} className="h-32 w-32 md:h-40 md:w-40" />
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
                  <AddPlayer teamId={t.id} hasCaptain={!!captain} currentViceCaptain={viceCaptain} onAdded={team.reload} />
                </Panel>
              )}
              <Panel
                title={`Squad · ${t.players.length}`}
                action={canManage && t.players.length > 0 ? <span className="text-xs text-muted-foreground">Tap a player to edit</span> : undefined}
              >
                {(captain || viceCaptain) && (
                  <div className={cn("mb-5 grid gap-2.5", captain && viceCaptain && "sm:grid-cols-2")}>
                    {captain && (
                      <div className="flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-400/15 to-transparent p-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-pitch-night">
                          <Crown className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-bold uppercase tracking-widest text-amber-600">Captain</span>
                          <span className="block truncate font-semibold">
                            {captain.name}
                            {captain.jerseyNumber != null && <span className="text-muted-foreground"> · #{captain.jerseyNumber}</span>}
                          </span>
                        </span>
                      </div>
                    )}
                    {viceCaptain && (
                      <div className="flex items-center gap-3 rounded-2xl border border-sky-400/40 bg-gradient-to-r from-sky-400/15 to-transparent p-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-400 text-pitch-night">
                          <Shield className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">Vice captain</span>
                          <span className="block truncate font-semibold">
                            {viceCaptain.name}
                            {viceCaptain.jerseyNumber != null && <span className="text-muted-foreground"> · #{viceCaptain.jerseyNumber}</span>}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                )}
                {/* Fixed-height, scrollable squad list so the card doesn't grow with the roster */}
                <div className="-mx-2 h-[30rem] space-y-5 overflow-y-auto overscroll-contain px-2 pb-2 pretty-scroll">
                  {t.players.length === 0 && (
                    <p className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
                      No players yet{canManage ? " — add your first above." : "."}
                    </p>
                  )}
                  {GROUPS.map((g) => {
                    const list = t.players.filter((p) => positionGroup(p.position) === g)
                    if (!list.length) return null
                    return (
                      <div key={g}>
                        <p className="sticky top-0 z-10 -mx-2 mb-2 bg-card px-2 py-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{g}</p>
                        <div className="grid gap-2">
                          <AnimatePresence>
                            {list.map((p) => (
                              <motion.div
                                key={p.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                role={canManage ? "button" : undefined}
                                tabIndex={canManage ? 0 : undefined}
                                onClick={() => canManage && setEditing(p)}
                                onKeyDown={(e) => canManage && e.key === "Enter" && setEditing(p)}
                                className={cn(
                                  "group relative flex items-center gap-3 rounded-2xl border p-3 transition-all",
                                  canManage && "cursor-pointer hover:-translate-y-0.5 hover:border-lime hover:shadow-md",
                                  p.isCaptain && "border-amber-400/60 bg-amber-400/[0.06]",
                                  !p.isCaptain && p.isViceCaptain && "border-sky-400/60 bg-sky-400/[0.06]",
                                )}
                              >
                                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold text-white" style={{ background: teamColor(t) }}>
                                  {p.jerseyNumber ?? "–"}
                                  {p.isCaptain && (
                                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-black text-pitch-night ring-2 ring-card">C</span>
                                  )}
                                  {!p.isCaptain && p.isViceCaptain && (
                                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-400 text-[9px] font-black text-pitch-night ring-2 ring-card">VC</span>
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-semibold">{p.name}</span>
                                  <span className="text-xs text-muted-foreground">{POSITION_LABEL[p.position]}</span>
                                </span>
                                <span className="rounded-md bg-pitch-night px-2 py-0.5 text-[10px] font-bold text-white">{p.position}</span>
                                {canManage && (
                                  <span className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                                    {!p.isCaptain && (
                                      <button
                                        onClick={(e) => (e.stopPropagation(), makeCaptain(p))}
                                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-amber-400/15 hover:text-amber-600"
                                        title={captain ? `Make captain (${captain.name} becomes vice captain)` : "Make captain"}
                                        aria-label={`Make ${p.name} captain`}
                                      >
                                        <Crown className="h-4 w-4" />
                                      </button>
                                    )}
                                    {!p.isCaptain && !p.isViceCaptain && (
                                      <button
                                        onClick={(e) => (e.stopPropagation(), makeViceCaptain(p))}
                                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-sky-400/15 hover:text-sky-600"
                                        title="Make vice captain"
                                        aria-label={`Make ${p.name} vice captain`}
                                      >
                                        <Shield className="h-4 w-4" />
                                      </button>
                                    )}
                                    <span className="rounded-lg p-1.5 text-muted-foreground" aria-hidden>
                                      <Pencil className="h-4 w-4" />
                                    </span>
                                  </span>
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
      {t && (
        <EditPlayerDialog
          teamId={t.id}
          player={editing}
          color={teamColor(t)}
          currentCaptain={captain}
          currentViceCaptain={viceCaptain}
          onClose={() => setEditing(null)}
          onSaved={team.reload}
        />
      )}
    </AppPage>
  )
}
