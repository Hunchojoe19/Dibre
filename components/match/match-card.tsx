"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { format, formatDistanceToNowStrict, isToday, isTomorrow } from "date-fns"
import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react"
import type { ApiMatch } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"
import { TeamCrest, teamColor } from "./team-crest"
import { liveMinute, StatusBadge } from "./status-badge"

export function kickoffLabel(iso: string) {
  const d = new Date(iso)
  if (isToday(d)) return `Today · ${format(d, "h:mm a")}`
  if (isTomorrow(d)) return `Tomorrow · ${format(d, "h:mm a")}`
  return format(d, "EEE d MMM · h:mm a")
}

function Side({ team, align, winner }: { team: ApiMatch["homeTeam"] | null; align: "left" | "right"; winner?: boolean }) {
  if (!team) {
    return (
      <div className={cn("flex flex-1 flex-col items-center gap-2 text-center")}>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/30 text-xl text-muted-foreground">?</div>
        <p className="text-sm font-semibold text-muted-foreground">Any team</p>
      </div>
    )
  }
  return (
    <div className={cn("flex flex-1 flex-col items-center gap-2 text-center", align === "right" && "")}>
      <TeamCrest team={team} className="h-14 w-14 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3" />
      <div>
        <p className={cn("line-clamp-1 text-sm font-bold", winner === false && "text-muted-foreground")}>{team.name}</p>
        <p className="text-[11px] text-muted-foreground">
          {team.wins}W · {team.draws}D · {team.losses}L
        </p>
      </div>
    </div>
  )
}

export function MatchCard({ match, index = 0 }: { match: ApiMatch; index?: number }) {
  const hasScore = match.homeScore != null && match.awayScore != null && ["live", "completed", "disputed"].includes(match.status)
  const homeWon = hasScore && match.status === "completed" ? match.homeScore! > match.awayScore! : undefined
  const awayWon = hasScore && match.status === "completed" ? match.awayScore! > match.homeScore! : undefined
  const upcoming = ["scheduled", "pending", "open"].includes(match.status)
  const home = teamColor(match.homeTeam)
  const away = match.awayTeam ? teamColor(match.awayTeam) : "#94a3b8"

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <Link
        href={`/matches/${match.id}`}
        className={cn(
          "group relative block overflow-hidden rounded-3xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
          match.status === "live" && "ring-2 ring-red-500/40",
        )}
      >
        {/* team colour wash */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-[0.12] transition-opacity duration-500 group-hover:opacity-25"
          style={{ background: `linear-gradient(90deg, ${home}, transparent 45%, transparent 55%, ${away})` }}
        />

        <div className="relative flex items-center justify-between">
          <StatusBadge status={match.status} />
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
            <Users className="h-3 w-3" /> {match.format}
          </span>
        </div>

        <div className="relative mt-5 flex items-center gap-2">
          <Side team={match.homeTeam} align="left" winner={homeWon} />
          <div className="flex min-w-[88px] flex-col items-center">
            {hasScore ? (
              <>
                <p className="font-display text-4xl font-extrabold tabular-nums tracking-tight">
                  {match.homeScore}
                  <span className="mx-1 text-muted-foreground/40">–</span>
                  {match.awayScore}
                </p>
                {match.status === "live" && <p className="mt-1 font-mono text-xs font-bold text-red-500">{liveMinute(match.startedAt, match.durationMinutes)}</p>}
              </>
            ) : (
              <>
                <p className="font-display text-xl font-extrabold text-muted-foreground/60">VS</p>
                {upcoming && (
                  <p className="mt-1 text-[11px] font-semibold text-turf">in {formatDistanceToNowStrict(new Date(match.kickoffAt))}</p>
                )}
              </>
            )}
          </div>
          <Side team={match.awayTeam} align="right" winner={awayWon} />
        </div>

        <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" /> {kickoffLabel(match.kickoffAt)}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{match.venue}</span>
          </span>
          <ArrowUpRight className="ml-auto h-4 w-4 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
        </div>
      </Link>
    </motion.div>
  )
}

export function MatchCardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border bg-card p-5">
      <div className="flex justify-between">
        <div className="h-6 w-24 rounded-full bg-muted" />
        <div className="h-6 w-16 rounded-full bg-muted" />
      </div>
      <div className="mt-6 flex items-center justify-between px-4">
        <div className="h-14 w-14 rounded-2xl bg-muted" />
        <div className="h-8 w-16 rounded bg-muted" />
        <div className="h-14 w-14 rounded-2xl bg-muted" />
      </div>
      <div className="mt-6 h-4 w-2/3 rounded bg-muted" />
    </div>
  )
}
