"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { motion } from "framer-motion"
import { format } from "date-fns"
import { ArrowLeft, CalendarDays, Clock, LayoutGrid, ListOrdered, MapPin, Users } from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { MatchActions } from "@/components/match/match-actions"
import { ApiProblem } from "@/components/match/api-down"
import { PitchLineup, SquadList, SquadSwitcher } from "@/components/match/lineup"
import { liveMinute, StatusBadge } from "@/components/match/status-badge"
import { TeamCrest, teamColor } from "@/components/match/team-crest"
import { type ApiMatchDetail, type TeamSummary, useApi, useMyTeams, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const EVENT_LABEL: Record<string, string> = {
  created: "Challenge created",
  accepted: "Challenge accepted",
  declined: "Challenge declined",
  rescheduled: "New time proposed",
  cancelled: "Match cancelled",
  started: "Kick-off",
  score_reported: "Score reported",
  completed: "Full time — result confirmed",
  disputed: "Scores don't match — disputed",
}

function TeamHead({ team, side }: { team: TeamSummary | null; side: "home" | "away" }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: side === "home" ? -40 : 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex flex-1 flex-col items-center gap-3 text-center"
    >
      {team ? (
        <>
          <TeamCrest team={team} className="h-20 w-20 sm:h-28 sm:w-28" />
          <div>
            <p className="font-display text-lg font-bold sm:text-2xl">{team.name}</p>
            <p className="text-xs text-white/50 sm:text-sm">
              {team.city ? `${team.city} · ` : ""}
              {team.wins}W {team.draws}D {team.losses}L
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-dashed border-white/30 text-3xl text-white/50 sm:h-28 sm:w-28">?</div>
          <p className="font-display text-lg font-bold text-white/60">Open to any team</p>
        </>
      )}
    </motion.div>
  )
}

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data, error, loading, reload } = useApi<{ data: ApiMatchDetail }>(`/matches/${id}`)
  const [view, setView] = useState<"pitch" | "list">("pitch")
  const { signedIn } = useSignedIn()
  const mine = useMyTeams()
  const m = data?.data
  const hasScore = m && m.homeScore != null && ["live", "completed", "disputed"].includes(m.status)

  return (
    <AppPage>

      <section className="noise relative overflow-hidden bg-pitch-night pb-16 pt-28 text-white">
        {m && (
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              background: `radial-gradient(600px circle at 15% 60%, ${teamColor(m.homeTeam)}55, transparent 60%), radial-gradient(600px circle at 85% 60%, ${m.awayTeam ? teamColor(m.awayTeam) : "#64748b"}55, transparent 60%)`,
            }}
          />
        )}
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-5xl px-4 md:px-6">
          <Link href="/matches" className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All matches
          </Link>

          {loading && <div className="mt-10 h-48 animate-pulse rounded-3xl bg-white/5" />}

          {m && (
            <>
              <div className="mt-6 flex justify-center">
                <StatusBadge status={m.status} />
              </div>
              <div className="mt-8 flex items-center gap-4">
                <TeamHead team={m.homeTeam} side="home" />
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.3 }}
                  className="flex flex-col items-center"
                >
                  {hasScore ? (
                    <p className="font-display text-5xl font-extrabold tabular-nums sm:text-7xl">
                      {m.homeScore}
                      <span className="mx-2 text-white/30">:</span>
                      {m.awayScore}
                    </p>
                  ) : (
                    <p className="font-display text-4xl font-extrabold text-white/40 sm:text-5xl">VS</p>
                  )}
                  {m.status === "live" && <p className="mt-2 font-mono font-bold text-red-400">{liveMinute(m.startedAt, m.durationMinutes)}</p>}
                  {!hasScore && <p className="mt-2 text-sm text-lime">{format(new Date(m.kickoffAt), "h:mm a")}</p>}
                </motion.div>
                <TeamHead team={m.awayTeam} side="away" />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-10 flex flex-wrap justify-center gap-2 text-sm"
              >
                {[
                  { icon: CalendarDays, text: format(new Date(m.kickoffAt), "EEEE d MMMM yyyy") },
                  { icon: Clock, text: `${format(new Date(m.kickoffAt), "h:mm a")} · ${m.durationMinutes} min` },
                  { icon: MapPin, text: m.venue },
                  { icon: Users, text: m.format },
                ].map(({ icon: I, text }) => (
                  <span key={text} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-white/80">
                    <I className="h-4 w-4 text-lime" /> {text}
                  </span>
                ))}
              </motion.div>
            </>
          )}
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 md:px-6">
        {error && <ApiProblem error={error} onRetry={reload} />}

        {m && (
          <>
            <div className="mb-12">
              <h2 className="mb-3 font-display text-lg font-bold">Match actions</h2>
              <MatchActions match={m} myTeams={mine.teams} signedIn={signedIn} onChanged={reload} />
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight">Line-ups</h2>
                <p className="text-muted-foreground">Players, shirt numbers and positions for both teams.</p>
              </div>
              <div className="flex rounded-xl border bg-card p-1">
                {[
                  { id: "pitch" as const, label: "Pitch", icon: LayoutGrid },
                  { id: "list" as const, label: "Squads", icon: ListOrdered },
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setView(v.id)}
                    className={cn("relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold", view === v.id ? "text-white dark:text-pitch-night" : "text-muted-foreground")}
                  >
                    {view === v.id && <motion.span layoutId="lineup-view" className="absolute inset-0 rounded-lg bg-pitch-night dark:bg-lime" />}
                    <v.icon className="relative h-4 w-4" />
                    <span className="relative">{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <motion.div key={view} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mt-6">
              {view === "pitch" ? (
                <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                  <PitchLineup home={m.homeTeam} away={m.awayTeam} homePlayers={m.lineups.home} awayPlayers={m.lineups.away} format={m.format} />
                  <div className="space-y-6">
                    <SquadSwitcher home={m.homeTeam} away={m.awayTeam} homePlayers={m.lineups.home} awayPlayers={m.lineups.away} format={m.format} />
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  <SquadList team={m.homeTeam} players={m.lineups.home} format={m.format} />
                  {m.awayTeam ? (
                    <SquadList team={m.awayTeam} players={m.lineups.away} format={m.format} />
                  ) : (
                    <div className="flex items-center justify-center rounded-3xl border border-dashed p-10 text-muted-foreground">Waiting for an opponent</div>
                  )}
                </div>
              )}
            </motion.div>

            {m.events.length > 0 && (
              <section className="mt-14">
                <h2 className="font-display text-2xl font-extrabold tracking-tight">Timeline</h2>
                <ol className="relative mt-6 space-y-4 border-l-2 border-border pl-6">
                  {m.events.map((e, i) => (
                    <motion.li
                      key={e.id}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="relative"
                    >
                      <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-background bg-lime" />
                      <p className="font-semibold">{EVENT_LABEL[e.type] ?? e.type}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(e.createdAt), "EEE d MMM, h:mm a")}</p>
                    </motion.li>
                  ))}
                </ol>
              </section>
            )}
          </>
        )}
      </main>
    </AppPage>
  )
}
