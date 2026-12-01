"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { format } from "date-fns"
import { CalendarDays, MapPin, Swords, Trophy, Users } from "lucide-react"
import { TeamCrest } from "@/components/match/team-crest"
import type { StandingRow, Tournament, TournamentListItem } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

export const TOURNAMENT_STATUS: Record<Tournament["status"], { label: string; cls: string }> = {
  registration: { label: "Registration open", cls: "bg-sky-400/15 text-sky-500 ring-1 ring-sky-400/40" },
  upcoming: { label: "Upcoming", cls: "bg-amber-400/15 text-amber-500 ring-1 ring-amber-400/40" },
  active: { label: "In progress", cls: "bg-lime text-pitch-night" },
  completed: { label: "Completed", cls: "bg-slate-500/15 text-slate-500 ring-1 ring-slate-400/30" },
  cancelled: { label: "Cancelled", cls: "bg-slate-500/10 text-slate-400" },
}

export function TournamentStatus({ status, className }: { status: Tournament["status"]; className?: string }) {
  const s = TOURNAMENT_STATUS[status]
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider", s.cls, className)}>{s.label}</span>
}

export const dateRange = (t: Tournament) =>
  t.endDate ? `${format(new Date(t.startDate), "d MMM")} – ${format(new Date(t.endDate), "d MMM yyyy")}` : `From ${format(new Date(t.startDate), "d MMM yyyy")}`

export function TournamentCard({ t, index = 0 }: { t: TournamentListItem; index?: number }) {
  const accent = t.accentColor ?? "#C6F432"
  const pct = t.matchCount ? Math.round((t.completedCount / t.matchCount) * 100) : 0
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.06 }}>
      <Link href={`/tournaments/${t.id}`} className="group relative block overflow-hidden rounded-3xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        {/* banner */}
        <div className="noise relative h-32 overflow-hidden bg-pitch-night p-5 text-white">
          <div className="absolute inset-0 opacity-60 transition-transform duration-700 group-hover:scale-110" style={{ background: `radial-gradient(circle at 85% 20%, ${accent}, transparent 55%)` }} />
          <Trophy className="absolute -bottom-4 -right-2 h-28 w-28 rotate-12 text-white/10 transition-transform duration-700 group-hover:rotate-0 group-hover:scale-110" />
          <div className="relative flex items-center gap-2">
            <TournamentStatus status={t.status} />
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">{t.type}</span>
          </div>
          <h3 className="relative mt-4 font-display text-xl font-extrabold leading-tight">{t.name}</h3>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" /> {dateRange(t)}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> {t.matchFormat}
            </span>
            {t.location && (
              <span className="col-span-2 flex items-center gap-1.5 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0" /> {t.location}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex -space-x-2">
              {t.teams.slice(0, 6).map((tm) => (
                <TeamCrest key={tm.id} team={tm} className="h-8 w-8 transition-transform group-hover:translate-x-0.5" />
              ))}
              {t.teamCount === 0 && <span className="text-xs text-muted-foreground">No teams yet</span>}
            </div>
            <span className="text-right text-xs font-semibold text-muted-foreground">
              {t.teamCount}/{t.maxTeams} teams
              {t.pendingCount > 0 && <span className="block text-amber-600">{t.pendingCount} pending</span>}
              {t.status === "registration" && t.maxTeams - t.teamCount - t.pendingCount > 0 && (
                <span className="block text-turf">{t.maxTeams - t.teamCount - t.pendingCount} spots open</span>
              )}
            </span>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted-foreground">
              <span>
                <Swords className="mr-1 inline h-3 w-3" />
                {t.completedCount}/{t.matchCount} matches played
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }} className="h-full rounded-full" style={{ background: accent }} />
            </div>
          </div>
          {t.prize && <p className="text-xs font-semibold">🏆 {t.prize}</p>}
        </div>
      </Link>
    </motion.div>
  )
}

export function FormChips({ form }: { form: StandingRow["form"] }) {
  return (
    <span className="flex gap-1">
      {form.map((f, i) => (
        <span
          key={i}
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-extrabold text-white",
            f === "W" ? "bg-emerald-500" : f === "D" ? "bg-slate-400" : "bg-red-500",
          )}
        >
          {f}
        </span>
      ))}
    </span>
  )
}

export function StandingsTable({ rows, accent }: { rows: StandingRow[]; accent: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-sm">
        <thead>
          <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <th className="w-10 py-3 pl-3">#</th>
            <th className="py-3">Team</th>
            {["P", "W", "D", "L", "GF", "GA", "GD"].map((h) => (
              <th key={h} className="w-10 py-3 text-center">
                {h}
              </th>
            ))}
            <th className="w-14 py-3 text-center">Pts</th>
            <th className="py-3 pr-3">Form</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <motion.tr
              key={r.team.id}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="border-t transition-colors hover:bg-muted/50"
            >
              <td className="py-3 pl-3">
                <span
                  className={cn("flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold", i === 0 ? "text-pitch-night" : "bg-muted")}
                  style={i === 0 ? { background: accent } : undefined}
                >
                  {r.position}
                </span>
              </td>
              <td className="py-3">
                <Link href={`/teams/${r.team.id}`} className="flex items-center gap-3 font-semibold hover:underline">
                  <TeamCrest team={r.team} className="h-8 w-8" />
                  {r.team.name}
                </Link>
              </td>
              {[r.played, r.won, r.drawn, r.lost, r.goalsFor, r.goalsAgainst].map((v, j) => (
                <td key={j} className="py-3 text-center tabular-nums text-muted-foreground">
                  {v}
                </td>
              ))}
              <td className={cn("py-3 text-center font-semibold tabular-nums", r.goalDifference > 0 ? "text-emerald-600" : r.goalDifference < 0 ? "text-red-500" : "")}>
                {r.goalDifference > 0 ? `+${r.goalDifference}` : r.goalDifference}
              </td>
              <td className="py-3 text-center font-display text-base font-extrabold tabular-nums">{r.points}</td>
              <td className="py-3 pr-3">
                <FormChips form={r.form} />
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
