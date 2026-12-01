"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, ChevronDown, Crown } from "lucide-react"
import { type Player, POSITION_LABEL, positionGroup, type PositionGroup, type TeamSummary } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"
import { TeamCrest, teamColor } from "./team-crest"

const GROUPS: PositionGroup[] = ["Goalkeepers", "Defenders", "Midfielders", "Forwards"]

/** Starting players for the format (5/7/11-a-side): 1 GK, then fill lines. */
export function pickStarters(players: Player[], format: string) {
  const size = parseInt(format) || 11
  const by = (g: PositionGroup) =>
    players.filter((p) => positionGroup(p.position) === g).sort((a, b) => (a.jerseyNumber ?? 99) - (b.jerseyNumber ?? 99))
  const outfield = size - 1
  const quota: Record<PositionGroup, number> =
    size >= 11 ? { Goalkeepers: 1, Defenders: 4, Midfielders: 3, Forwards: 3 }
    : size >= 7 ? { Goalkeepers: 1, Defenders: 2, Midfielders: Math.max(outfield - 4, 1), Forwards: 2 }
    : { Goalkeepers: 1, Defenders: 1, Midfielders: Math.max(outfield - 2, 1), Forwards: 1 }
  const chosen: Player[] = []
  for (const g of GROUPS) chosen.push(...by(g).slice(0, quota[g]))
  // top up from whoever is left if a line is short
  for (const p of players) {
    if (chosen.length >= size) break
    if (!chosen.includes(p) && p.position !== "GK") chosen.push(p)
  }
  const starters = chosen.slice(0, size)
  return { starters, bench: players.filter((p) => !starters.includes(p)) }
}

const lateral: Record<string, number> = { RB: 0, RWB: 0, RM: 0, RW: 0, LB: 2, LWB: 2, LM: 2, LW: 2 }

/** Arrange a line of players left→right (right-sided positions first, from the team's view). */
function orderLine(line: Player[]) {
  return [...line].sort((a, b) => (lateral[a.position] ?? 1) - (lateral[b.position] ?? 1))
}

function Dot({ player, color, delay }: { player: Player; color: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.4, y: 10 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 260, damping: 18, delay }}
      className="group/dot flex w-16 flex-col items-center gap-0.5 sm:w-20 sm:gap-1"
      title={`${player.name} · ${POSITION_LABEL[player.position] ?? player.position}`}
    >
      <span
        className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold text-white shadow-lg transition-transform duration-300 group-hover/dot:scale-110 sm:h-10 sm:w-10 sm:text-sm"
        style={{ background: color }}
      >
        {player.jerseyNumber ?? "–"}
        {player.isCaptain && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-lime text-[9px] font-black text-pitch-night">C</span>
        )}
        {!player.isCaptain && player.isViceCaptain && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sky-400 text-[8px] font-black text-pitch-night">VC</span>
        )}
      </span>
      <span className="max-w-full truncate rounded-md bg-black/45 px-1.5 py-px text-[10px] font-semibold text-white backdrop-blur-sm sm:text-[11px]">
        {player.name.split(" ").slice(-1)[0]}
      </span>
      <span className="hidden text-[9px] font-bold uppercase tracking-wider text-white/70 sm:block">{player.position}</span>
    </motion.div>
  )
}

/** Both starting line-ups drawn on one pitch (home bottom, away top). */
export function PitchLineup({
  home,
  away,
  homePlayers,
  awayPlayers,
  format,
}: {
  home: TeamSummary
  away: TeamSummary | null
  homePlayers: Player[]
  awayPlayers: Player[]
  format: string
}) {
  const h = pickStarters(homePlayers, format).starters
  const a = pickStarters(awayPlayers, format).starters
  const lines = (ps: Player[]) => GROUPS.map((g) => orderLine(ps.filter((p) => positionGroup(p.position) === g))).filter((l) => l.length)
  const hc = teamColor(home)
  const ac = away ? teamColor(away) : "#64748b"

  return (
    <div className="relative aspect-[9/16] self-start sm:aspect-[2/3] overflow-hidden rounded-3xl bg-gradient-to-b from-emerald-700 to-emerald-800 shadow-inner">
      {/* stripes + markings */}
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_48px,transparent_48px,transparent_96px)]" />
      <svg viewBox="0 0 100 150" preserveAspectRatio="none" className="pointer-events-none absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)]">
        <g fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" vectorEffect="non-scaling-stroke">
          <rect x="0.5" y="0.5" width="99" height="149" />
          <line x1="0" y1="75" x2="100" y2="75" />
          <circle cx="50" cy="75" r="12" />
          <rect x="22" y="0.5" width="56" height="22" />
          <rect x="36" y="0.5" width="28" height="8" />
          <rect x="22" y="127.5" width="56" height="22" />
          <rect x="36" y="141.5" width="28" height="8" />
        </g>
      </svg>

      <div className="absolute inset-3 flex flex-col justify-between py-3">
        {/* away: GK at top */}
        <div className="flex flex-1 flex-col justify-around">
          {away ? (
            lines(a).map((line, i) => (
              <div key={`a${i}`} className="flex justify-around">
                {[...line].reverse().map((p, j) => (
                  <Dot key={p.id} player={p} color={ac} delay={0.05 * (i * 3 + j)} />
                ))}
              </div>
            ))
          ) : (
            <p className="self-center rounded-xl bg-black/30 px-4 py-2 text-sm text-white/80">Waiting for an opponent</p>
          )}
        </div>
        <div className="my-2 flex items-center justify-between px-1 text-[11px] font-bold uppercase tracking-widest text-white/70">
          {away && (
            <span className="flex items-center gap-2">
              <TeamCrest team={away} className="h-5 w-5" /> {away.name}
            </span>
          )}
          <span className="ml-auto flex items-center gap-2">
            {home.name} <TeamCrest team={home} className="h-5 w-5" />
          </span>
        </div>
        {/* home: GK at bottom */}
        <div className="flex flex-1 flex-col-reverse justify-around">
          {lines(h).map((line, i) => (
            <div key={`h${i}`} className="flex justify-around">
              {line.map((p, j) => (
                <Dot key={p.id} player={p} color={hc} delay={0.05 * (i * 3 + j)} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Full squad list grouped by position. */
export function SquadList({
  team,
  players,
  format,
  header,
}: {
  team: TeamSummary
  players: Player[]
  format: string
  /** Replaces the default team header (used by SquadSwitcher). */
  header?: React.ReactNode
}) {
  const { starters } = pickStarters(players, format)
  const color = teamColor(team)
  return (
    <div className="rounded-3xl border bg-card">
      {header ?? (
        <div className="flex items-center gap-3 border-b p-5">
          <TeamCrest team={team} className="h-10 w-10" />
          <div>
            <p className="font-display text-lg font-bold">{team.name}</p>
            <p className="text-xs text-muted-foreground">{players.length} players</p>
          </div>
        </div>
      )}
      {players.length === 0 ? (
        <p className="p-5 text-sm text-muted-foreground">No players added yet.</p>
      ) : (
        <div className="pretty-scroll h-[30rem] divide-y overflow-y-auto overscroll-contain">
          {GROUPS.map((g) => {
            const list = players.filter((p) => positionGroup(p.position) === g)
            if (!list.length) return null
            return (
              <div key={g} className="px-5 py-3">
                <p className="sticky top-0 z-10 -mx-5 mb-2 bg-card px-5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{g}</p>
                <ul className="space-y-1">
                  {list.map((p, i) => (
                    <motion.li
                      key={p.id}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                        style={{ background: color }}
                      >
                        {p.jerseyNumber ?? "–"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 truncate text-sm font-semibold">
                          {p.name}
                          {p.isCaptain && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-label="Captain" />}
                          {!p.isCaptain && p.isViceCaptain && (
                            <span className="rounded bg-sky-400/20 px-1 py-0.5 text-[9px] font-extrabold text-sky-600 dark:text-sky-400" aria-label="Vice captain">
                              VC
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-muted-foreground">{POSITION_LABEL[p.position] ?? p.position}</span>
                      </span>
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[10px] font-bold",
                          starters.includes(p) ? "bg-lime/20 text-turf-600 dark:text-lime" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {starters.includes(p) ? "Starting" : "Bench"}
                      </span>
                      <span className="w-9 rounded-md bg-pitch-night py-0.5 text-center text-[10px] font-bold text-white dark:bg-white/10">{p.position}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/**
 * Squad list with a team picker in its header: click the team name to switch
 * between the home and away squads (used beside the pitch view).
 */
export function SquadSwitcher({
  home,
  away,
  homePlayers,
  awayPlayers,
  format,
}: {
  home: TeamSummary
  away: TeamSummary | null
  homePlayers: Player[]
  awayPlayers: Player[]
  format: string
}) {
  const [side, setSide] = useState<"home" | "away">("home")
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const options = [
    { side: "home" as const, team: home, players: homePlayers, label: "Home" },
    ...(away ? [{ side: "away" as const, team: away, players: awayPlayers, label: "Away" }] : []),
  ]
  const current = options.find((o) => o.side === side) ?? options[0]

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const header = (
    <div ref={ref} className="relative border-b p-3">
      <button
        type="button"
        onClick={() => options.length > 1 && setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors",
          options.length > 1 && "hover:bg-muted",
        )}
      >
        <TeamCrest team={current.team} className="h-10 w-10" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-lg font-bold">{current.team.name}</span>
          <span className="text-xs text-muted-foreground">
            {current.label} · {current.players.length} players
          </span>
        </span>
        {options.length > 1 && (
          <span className="flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold text-muted-foreground">
            Switch team
            <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-3 top-full z-30 mt-1 overflow-hidden rounded-2xl border bg-popover p-1.5 shadow-xl"
          >
            {options.map((o) => (
              <li key={o.side}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.side === current.side}
                  onClick={() => (setSide(o.side), setOpen(false))}
                  className={cn("flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-muted", o.side === current.side && "bg-muted")}
                >
                  <TeamCrest team={o.team} className="h-8 w-8" />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{o.team.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {o.label} · {o.players.length} players
                    </span>
                  </span>
                  {o.side === current.side && <Check className="h-4 w-4 text-turf" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )

  return (
    <AnimatePresence mode="wait">
      <motion.div key={current.side} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
        <SquadList team={current.team} players={current.players} format={format} header={header} />
      </motion.div>
    </AnimatePresence>
  )
}
