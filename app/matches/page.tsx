"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { Plus, Search } from "lucide-react"
import { StickyNavbar } from "@/components/sticky-navbar"
import { FooterSection } from "@/components/sections/footer-section"
import { PitchLines } from "@/components/landing/pitch-lines"
import { MatchCard, MatchCardSkeleton } from "@/components/match/match-card"
import { ApiProblem } from "@/components/match/api-down"
import { TeamCrest } from "@/components/match/team-crest"
import { liveMinute } from "@/components/match/status-badge"
import { type ApiMatch, useApi } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const TABS = [
  { id: "all", label: "All", match: () => true },
  { id: "live", label: "Live", match: (m: ApiMatch) => m.status === "live" },
  { id: "upcoming", label: "Upcoming", match: (m: ApiMatch) => ["scheduled", "pending"].includes(m.status) },
  { id: "open", label: "Open challenges", match: (m: ApiMatch) => m.status === "open" },
  { id: "results", label: "Results", match: (m: ApiMatch) => ["completed", "disputed"].includes(m.status) },
] as const

function LiveBanner({ match }: { match: ApiMatch }) {
  return (
    <Link
      href={`/matches/${match.id}`}
      className="group relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-5 text-white backdrop-blur-xl transition-colors hover:bg-white/[0.09] sm:flex-row sm:gap-6"
    >
      <span className="inline-flex items-center gap-2 rounded-full bg-red-500 px-3 py-1 text-xs font-bold uppercase tracking-wider">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Live now
      </span>
      <div className="flex flex-1 items-center justify-center gap-4 sm:justify-start">
        <TeamCrest team={match.homeTeam} className="h-10 w-10" />
        <span className="font-semibold">{match.homeTeam.name}</span>
        <span className="font-display text-3xl font-extrabold tabular-nums">
          {match.homeScore}–{match.awayScore}
        </span>
        <span className="font-semibold">{match.awayTeam?.name}</span>
        {match.awayTeam && <TeamCrest team={match.awayTeam} className="h-10 w-10" />}
      </div>
      <span className="font-mono text-sm font-bold text-red-400">{liveMinute(match.startedAt, match.durationMinutes)}</span>
      <span className="text-sm text-lime transition-transform group-hover:translate-x-1">Watch line-ups →</span>
    </Link>
  )
}

export default function MatchesPage() {
  const { data, error, loading, reload } = useApi<{ data: ApiMatch[] }>("/matches?limit=50")
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all")
  const [q, setQ] = useState("")

  const matches = data?.data ?? []
  const live = matches.filter((m) => m.status === "live")
  const filtered = useMemo(() => {
    const t = TABS.find((x) => x.id === tab)!
    const needle = q.trim().toLowerCase()
    const rank = (m: ApiMatch) => (m.status === "live" ? 0 : ["scheduled", "pending", "open"].includes(m.status) ? 1 : 2)
    const t0 = (m: ApiMatch) => new Date(m.kickoffAt).getTime()
    return [...matches]
      // live first, then upcoming (soonest first), then results (latest first)
      .sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? t0(b) - t0(a) : t0(a) - t0(b)))
      .filter(t.match)
      .filter(
        (m) =>
          !needle ||
          [m.homeTeam.name, m.awayTeam?.name, m.venue].some((s) => s?.toLowerCase().includes(needle)),
      )
  }, [matches, tab, q])

  const counts = Object.fromEntries(TABS.map((t) => [t.id, matches.filter(t.match).length]))

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <StickyNavbar />

      {/* header band */}
      <section className="noise relative overflow-hidden bg-pitch-night pb-24 pt-32 text-white">
        <div className="absolute inset-0 opacity-50">
          <PitchLines ball={false} />
        </div>
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-lime/20 blur-[120px]" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime">Fixtures & results</p>
              <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight md:text-6xl">Matches</h1>
              <p className="mt-3 max-w-lg text-white/60">Live games, upcoming fixtures, open challenges and results — tap any match for line-ups.</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <Link
                href="/matches/create"
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-lime px-5 font-bold text-pitch-night transition-transform hover:scale-105"
              >
                <Plus className="h-5 w-5" /> Challenge a team
              </Link>
            </motion.div>
          </div>
          {live[0] && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-10">
              <LiveBanner match={live[0]} />
            </motion.div>
          )}
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        {/* filter bar */}
        <div className="flex flex-col gap-3 rounded-2xl border bg-card p-2 shadow-lg md:flex-row md:items-center">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                  tab === t.id ? "text-white dark:text-pitch-night" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab === t.id && (
                  <motion.span layoutId="match-tab" className="absolute inset-0 rounded-xl bg-pitch-night dark:bg-lime" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative flex items-center gap-2">
                  {t.label}
                  {!loading && (
                    <span className={cn("rounded-md px-1.5 text-[11px]", tab === t.id ? "bg-white/15" : "bg-muted")}>{counts[t.id]}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
          <label className="relative md:ml-auto md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search team or venue"
              className="h-11 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none ring-lime/50 focus:ring-2"
            />
          </label>
        </div>

        <div className="mt-8">
          {error ? (
            <ApiProblem error={error} onRetry={reload} />
          ) : loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <MatchCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed bg-card p-12 text-center">
              <p className="font-display text-xl font-bold">No matches here yet</p>
              <p className="mt-2 text-muted-foreground">Challenge a team to get the first one on the board.</p>
            </div>
          ) : (
            <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((m, i) => (
                  <MatchCard key={m.id} match={m} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>
      <FooterSection />
    </div>
  )
}
