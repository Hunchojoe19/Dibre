"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { AuthLoading, RequireAuth } from "@/components/auth/require-auth"
import { GrassrootsPanel } from "@/components/grassroots/grassroots-panel"
import { PartnerDashboard } from "@/components/grassroots/partner-dashboard"
import { useAccounts } from "@/lib/account"
import { motion } from "framer-motion"
import { differenceInSeconds, format } from "date-fns"
import { ArrowRight, Bell, CalendarClock, MapPin, Plus, Shield, Swords, Target, Trophy, UserPlus } from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { Panel } from "@/components/app/page-header"
import { PitchLines } from "@/components/landing/pitch-lines"
import { ApiProblem } from "@/components/match/api-down"
import { kickoffLabel } from "@/components/match/match-card"
import { liveMinute, StatusBadge } from "@/components/match/status-badge"
import { TeamCrest } from "@/components/match/team-crest"
import { TournamentStatus } from "@/components/tournament/parts"
import { type ApiMatch, MANAGER_ROLES, type TournamentListItem, useApi, useMyTeams, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  let s = Math.max(0, differenceInSeconds(new Date(to), now))
  const d = Math.floor(s / 86400)
  s -= d * 86400
  const h = Math.floor(s / 3600)
  s -= h * 3600
  const m = Math.floor(s / 60)
  s -= m * 60
  return (
    <div className="flex gap-2">
      {[
        [d, "days"],
        [h, "hrs"],
        [m, "min"],
        [s, "sec"],
      ].map(([v, l]) => (
        <div key={l} className="min-w-[56px] rounded-2xl bg-white/10 px-2 py-2 text-center">
          <motion.p key={v} initial={{ y: -6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="font-display text-2xl font-extrabold tabular-nums">
            {String(v).padStart(2, "0")}
          </motion.p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">{l}</p>
        </div>
      ))}
    </div>
  )
}

function Ring({ value }: { value: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
      <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeWidth="7" className="text-muted" />
      <motion.circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="#84CC16"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - (value / 100) * c }}
        transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
      />
    </svg>
  )
}

function StatCard({ icon: I, label, value, sub, children, delay }: { icon: typeof Trophy; label: string; value: React.ReactNode; sub?: string; children?: React.ReactNode; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className="group flex items-center gap-4 rounded-3xl border bg-card p-5 shadow-lg transition-transform hover:-translate-y-1"
    >
      <div className="flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <I className="h-4 w-4 text-turf transition-transform group-hover:scale-110" /> {label}
        </div>
        <p className="mt-2 font-display text-3xl font-extrabold">{value}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </motion.div>
  )
}

function MatchRow({ m, myIds }: { m: ApiMatch; myIds: Set<string> }) {
  const mineHome = myIds.has(m.homeTeam.id)
  const opp = mineHome ? m.awayTeam : m.homeTeam
  const me = mineHome ? m.homeTeam : m.awayTeam
  let result: "W" | "D" | "L" | null = null
  if (m.status === "completed" && m.homeScore != null && m.awayScore != null) {
    const [a, b] = mineHome ? [m.homeScore, m.awayScore] : [m.awayScore, m.homeScore]
    result = a > b ? "W" : a === b ? "D" : "L"
  }
  return (
    <Link href={`/matches/${m.id}`} className="group flex items-center gap-3 rounded-2xl px-2 py-3 transition-colors hover:bg-muted/60">
      {me && <TeamCrest team={me} className="h-9 w-9" />}
      <span className="text-xs font-bold text-muted-foreground">vs</span>
      {opp ? <TeamCrest team={opp} className="h-9 w-9" /> : <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-dashed text-muted-foreground">?</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{opp?.name ?? "Any team"}</span>
        <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" /> {m.venue}
        </span>
      </span>
      {result ? (
        <span className="flex items-center gap-2">
          <span className="font-display font-extrabold tabular-nums">
            {m.homeScore}–{m.awayScore}
          </span>
          <span className={cn("flex h-6 w-6 items-center justify-center rounded-md text-xs font-extrabold text-white", result === "W" ? "bg-emerald-500" : result === "D" ? "bg-slate-400" : "bg-red-500")}>{result}</span>
        </span>
      ) : (
        <span className="text-right text-xs text-muted-foreground">{kickoffLabel(m.kickoffAt)}</span>
      )}
      <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
    </Link>
  )
}

function Dashboard() {
  const { user, ready, signedIn } = useSignedIn()
  const mine = useMyTeams()
  const matches = useApi<{ data: ApiMatch[] }>(signedIn ? "/matches?mine=true&limit=50" : null)
  const tours = useApi<{ data: TournamentListItem[] }>("/tournaments")

  const myIds = useMemo(() => new Set(mine.teams.map((t) => t.id)), [mine.teams])
  const managedIds = useMemo(() => new Set(mine.teams.filter((t) => MANAGER_ROLES.includes(t.myRole)).map((t) => t.id)), [mine.teams])
  const ms = matches.data?.data ?? []
  const live = ms.filter((m) => m.status === "live")
  const upcoming = ms.filter((m) => ["scheduled", "pending", "open"].includes(m.status)).sort((a, b) => +new Date(a.kickoffAt) - +new Date(b.kickoffAt))
  const results = ms.filter((m) => m.status === "completed").sort((a, b) => +new Date(b.kickoffAt) - +new Date(a.kickoffAt))
  const next =
    upcoming.find((m) => m.status === "scheduled" && new Date(m.kickoffAt).getTime() > Date.now()) ??
    upcoming.find((m) => m.status === "scheduled")
  const attention = ms.filter(
    (m) =>
      (m.status === "pending" && m.awaitingTeamId && managedIds.has(m.awaitingTeamId)) ||
      m.status === "disputed" ||
      (m.status === "scheduled" && Date.now() >= new Date(m.kickoffAt).getTime()) ||
      m.status === "live",
  )
  const totals = mine.teams.reduce((a, t) => ({ w: a.w + t.wins, d: a.d + t.draws, l: a.l + t.losses }), { w: 0, d: 0, l: 0 })
  const played = totals.w + totals.d + totals.l
  const winRate = played ? Math.round((totals.w / played) * 100) : 0
  const myTours = (tours.data?.data ?? []).filter((t) => t.organizerId === user?.id || t.teams.some((x) => myIds.has(x.id)))
  const apiError = mine.error ?? matches.error

  const attentionText = (m: ApiMatch) =>
    m.status === "pending" ? "Challenge waiting for your reply" : m.status === "disputed" ? "Scores don't match — re-report" : m.status === "live" ? "Live now — report the score at full time" : "Kick-off time — start the match"

  return (
    <AppPage>
      <section className="noise relative overflow-hidden bg-pitch-night pb-32 pt-32 text-white">
        <div className="absolute inset-0 opacity-40">
          <PitchLines ball={false} />
        </div>
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-lime/20 blur-[120px]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm font-semibold text-lime">{format(new Date(), "EEEE, d MMMM")}</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              {greeting()}, {ready ? (user?.name.split(" ")[0] ?? "captain") : "…"} 👋
            </h1>
            <p className="mt-2 text-white/60">
              {attention.length ? `${attention.length} thing${attention.length > 1 ? "s" : ""} need${attention.length > 1 ? "" : "s"} your attention.` : "You're all caught up."}
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-wrap gap-2">
            {[
              { href: "/matches/create", label: "Challenge a team", icon: Swords, primary: true },
              { href: "/teams/create", label: "New team", icon: Shield },
              { href: "/tournaments/create", label: "New tournament", icon: Trophy },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-transform hover:scale-[1.03]",
                  a.primary ? "bg-lime text-pitch-night" : "border border-white/15 bg-white/5 text-white hover:bg-white/10",
                )}
              >
                <a.icon className="h-4 w-4" /> {a.label}
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-20 w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 md:px-6">
        {apiError && <ApiProblem error={apiError} onRetry={() => (mine.reload(), matches.reload())} />}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Shield} label="My teams" value={mine.teams.length} sub={`${managedIds.size} as captain/manager`} delay={0} />
          <StatCard icon={CalendarClock} label="Upcoming" value={upcoming.length} sub={`${live.length} live now`} delay={0.05} />
          <StatCard icon={Trophy} label="Record" value={`${totals.w}-${totals.d}-${totals.l}`} sub="W - D - L across your teams" delay={0.1} />
          <StatCard icon={Target} label="Win rate" value={`${winRate}%`} sub={`${played} matches played`} delay={0.15}>
            <Ring value={winRate} />
          </StatCard>
        </div>

        {!mine.loading && signedIn && mine.teams.length === 0 && (
          <Panel title="Get started in 3 steps">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { n: 1, t: "Create your team", d: "Pick a name and colours.", href: "/teams/create", icon: Shield },
                { n: 2, t: "Add your players", d: "Names, numbers and positions.", href: "/teams/create", icon: UserPlus },
                { n: 3, t: "Challenge a team", d: "Agree a time and venue.", href: "/matches/create", icon: Swords },
              ].map((s) => (
                <Link key={s.n} href={s.href} className="group rounded-2xl border p-5 transition-all hover:-translate-y-1 hover:shadow-lg">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pitch-night text-lime">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 font-semibold">
                    {s.n}. {s.t}
                  </p>
                  <p className="text-sm text-muted-foreground">{s.d}</p>
                </Link>
              ))}
            </div>
          </Panel>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            {/* next match */}
            {next && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Link href={`/matches/${next.id}`} className="noise group relative block overflow-hidden rounded-3xl bg-pitch-night p-6 text-white shadow-xl">
                  <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(500px circle at 0% 100%, ${next.homeTeam.primaryColor ?? "#C6F432"}, transparent 60%), radial-gradient(500px circle at 100% 0%, ${next.awayTeam?.primaryColor ?? "#64748b"}, transparent 60%)` }} />
                  <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Next match</p>
                      <div className="mt-4 flex items-center gap-4">
                        <TeamCrest team={next.homeTeam} className="h-14 w-14" />
                        <span className="font-display text-xl font-extrabold text-white/40">VS</span>
                        {next.awayTeam && <TeamCrest team={next.awayTeam} className="h-14 w-14" />}
                      </div>
                      <p className="mt-3 font-display text-lg font-bold">
                        {next.homeTeam.name} vs {next.awayTeam?.name}
                      </p>
                      <p className="text-sm text-white/60">
                        {kickoffLabel(next.kickoffAt)} · {next.venue}
                      </p>
                    </div>
                    <Countdown to={next.kickoffAt} />
                  </div>
                </Link>
              </motion.div>
            )}

            <Panel
              title={
                <span className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-amber-500" /> Needs your attention
                </span>
              }
            >
              {attention.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing waiting on you. 🎉</p>
              ) : (
                <ul className="space-y-2">
                  {attention.map((m, i) => (
                    <motion.li key={m.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                      <Link href={`/matches/${m.id}`} className="flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-3 transition-colors hover:bg-amber-400/10">
                        <TeamCrest team={m.homeTeam} className="h-9 w-9" />
                        {m.awayTeam && <TeamCrest team={m.awayTeam} className="-ml-4 h-9 w-9" />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {m.homeTeam.name} vs {m.awayTeam?.name ?? "—"}
                          </span>
                          <span className="text-xs text-muted-foreground">{attentionText(m)}</span>
                        </span>
                        {m.status === "live" ? <span className="font-mono text-xs font-bold text-red-500">{liveMinute(m.startedAt, m.durationMinutes)}</span> : <StatusBadge status={m.status} />}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Upcoming fixtures" action={<Link href="/matches" className="text-sm font-semibold text-turf hover:underline">All matches →</Link>}>
              {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">No fixtures yet — send a challenge.</p> : <div className="divide-y">{upcoming.slice(0, 6).map((m) => <MatchRow key={m.id} m={m} myIds={myIds} />)}</div>}
            </Panel>

            <Panel title="Recent results">
              {results.length === 0 ? <p className="text-sm text-muted-foreground">No results yet.</p> : <div className="divide-y">{results.slice(0, 5).map((m) => <MatchRow key={m.id} m={m} myIds={myIds} />)}</div>}
            </Panel>
          </div>

          <div className="space-y-6">
            <GrassrootsPanel />
            <Panel title="My teams" action={<Link href="/teams/create" className="inline-flex items-center gap-1 text-sm font-semibold text-turf hover:underline"><Plus className="h-4 w-4" />New</Link>}>
              <div className="space-y-2">
                {mine.loading && <div className="h-16 animate-pulse rounded-2xl bg-muted" />}
                {mine.teams.map((t, i) => {
                  const p = t.wins + t.draws + t.losses
                  return (
                    <motion.div key={t.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                      <Link href={`/teams/${t.id}`} className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-muted/60">
                        <TeamCrest team={t} className="h-11 w-11 transition-transform group-hover:-rotate-6" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{t.name}</span>
                          <span className="text-xs capitalize text-muted-foreground">{t.myRole}</span>
                        </span>
                        <span className="flex h-2 w-24 overflow-hidden rounded-full bg-muted">
                          <span className="bg-emerald-500" style={{ width: `${p ? (t.wins / p) * 100 : 0}%` }} />
                          <span className="bg-slate-400" style={{ width: `${p ? (t.draws / p) * 100 : 0}%` }} />
                          <span className="bg-red-500" style={{ width: `${p ? (t.losses / p) * 100 : 0}%` }} />
                        </span>
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </Panel>

            <Panel title="My tournaments" action={<Link href="/tournaments" className="text-sm font-semibold text-turf hover:underline">Browse →</Link>}>
              {myTours.length === 0 ? (
                <p className="text-sm text-muted-foreground">Your teams aren&apos;t in any tournaments yet.</p>
              ) : (
                <div className="space-y-3">
                  {myTours.map((t) => {
                    const pct = t.matchCount ? Math.round((t.completedCount / t.matchCount) * 100) : 0
                    return (
                      <Link key={t.id} href={`/tournaments/${t.id}`} className="block rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-semibold">{t.name}</p>
                          <TournamentStatus status={t.status} />
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} className="h-full rounded-full" style={{ background: t.accentColor ?? "#C6F432" }} />
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {t.completedCount}/{t.matchCount} matches · {t.teamCount} teams{t.organizerId === user?.id ? " · You organise" : ""}
                        </p>
                      </Link>
                    )
                  })}
                </div>
              )}
            </Panel>
          </div>
        </div>
      </main>
    </AppPage>
  )
}

/** Personal dashboard, or the partner dashboard when acting as a partner account. */
function DashboardForAccount() {
  const { active, activePartner, loading } = useAccounts()
  if (activePartner) return <PartnerDashboard partner={activePartner} />
  if (active.kind === "partner" && loading) return <AuthLoading />
  return <Dashboard />
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardForAccount />
    </RequireAuth>
  )
}
