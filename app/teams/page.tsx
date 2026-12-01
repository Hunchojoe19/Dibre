"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { Plus, Search } from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { PageHeader, PrimaryButton } from "@/components/app/page-header"
import { ApiProblem } from "@/components/match/api-down"
import { TeamCrest, teamColor } from "@/components/match/team-crest"
import { type TeamSummary, useApi, useMyTeams, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

function TeamsGrid() {
  const params = useSearchParams()
  const { signedIn } = useSignedIn()
  const [onlyMine, setOnlyMine] = useState(params.get("mine") === "1")
  const [q, setQ] = useState("")
  const all = useApi<{ data: TeamSummary[] }>(`/teams?limit=50${q ? `&q=${encodeURIComponent(q)}` : ""}`)
  const mine = useMyTeams()
  const mineIds = new Set(mine.teams.map((t) => t.id))
  const list = (all.data?.data ?? []).filter((t) => !onlyMine || mineIds.has(t.id))

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-2 shadow-lg sm:flex-row sm:items-center">
        <div className="flex gap-1">
          {[
            { id: false, label: "All teams" },
            ...(signedIn ? [{ id: true, label: "My teams" }] : []),
          ].map((t) => (
            <button
              key={String(t.id)}
              onClick={() => setOnlyMine(t.id)}
              className={cn("relative rounded-xl px-4 py-2.5 text-sm font-semibold", onlyMine === t.id ? "text-white" : "text-muted-foreground")}
            >
              {onlyMine === t.id && <motion.span layoutId="team-tab" className="absolute inset-0 rounded-xl bg-pitch-night" />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
        <label className="relative sm:ml-auto sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teams" className="h-11 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none ring-lime/50 focus:ring-2" />
        </label>
      </div>

      <div className="mt-8">
        {all.error ? (
          <ApiProblem error={all.error} onRetry={all.reload} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {all.loading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-card" />)}
            {list.map((t, i) => {
              const played = t.wins + t.draws + t.losses
              const rate = played ? Math.round((t.wins / played) * 100) : 0
              return (
                <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Link href={`/teams/${t.id}`} className="group relative block overflow-hidden rounded-3xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                    <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: teamColor(t) }} />
                    <div className="flex items-center gap-4">
                      <TeamCrest team={t} className="h-14 w-14 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-bold">{t.name}</p>
                        <p className="text-sm text-muted-foreground">{t.city ?? "—"}</p>
                      </div>
                      {mineIds.has(t.id) && <span className="ml-auto rounded-full bg-lime/20 px-2 py-0.5 text-[10px] font-bold uppercase text-turf-600">Yours</span>}
                    </div>
                    <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                      {[
                        ["W", t.wins],
                        ["D", t.draws],
                        ["L", t.losses],
                        ["Win %", `${rate}%`],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-xl bg-muted/60 py-2">
                          <p className="font-display text-lg font-extrabold">{v}</p>
                          <p className="text-[10px] font-semibold uppercase text-muted-foreground">{k}</p>
                        </div>
                      ))}
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}
        {!all.loading && !all.error && list.length === 0 && (
          <div className="rounded-3xl border border-dashed bg-card p-12 text-center text-muted-foreground">No teams yet.</div>
        )}
      </div>
    </>
  )
}

export default function TeamsPage() {
  return (
    <AppPage>
      <PageHeader
        eyebrow="Clubs & squads"
        title="Teams"
        subtitle="Every side on Dibre — their records, squads and fixtures."
        actions={
          <Link href="/teams/create">
            <PrimaryButton className="h-12 rounded-2xl">
              <Plus className="h-5 w-5" /> Create team
            </PrimaryButton>
          </Link>
        }
      />
      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        <Suspense>
          <TeamsGrid />
        </Suspense>
      </main>
    </AppPage>
  )
}
