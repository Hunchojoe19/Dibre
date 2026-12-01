"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Plus } from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { PageHeader, PrimaryButton } from "@/components/app/page-header"
import { ApiProblem } from "@/components/match/api-down"
import { TournamentCard } from "@/components/tournament/parts"
import { type TournamentListItem, useApi } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const TABS = [
  { id: "all", label: "All", f: () => true },
  { id: "active", label: "In progress", f: (t: TournamentListItem) => t.status === "active" },
  { id: "registration", label: "Registration open", f: (t: TournamentListItem) => ["registration", "upcoming"].includes(t.status) },
  { id: "completed", label: "Completed", f: (t: TournamentListItem) => t.status === "completed" },
] as const

export default function TournamentsPage() {
  const { data, error, loading, reload } = useApi<{ data: TournamentListItem[] }>("/tournaments")
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all")
  const all = data?.data ?? []
  const list = all.filter(TABS.find((t) => t.id === tab)!.f)
  const featured = all.find((t) => t.status === "active")

  return (
    <AppPage>
      <PageHeader
        eyebrow="Leagues & cups"
        title="Tournaments"
        subtitle="Join a league, run a cup, and follow every table and fixture."
        actions={
          <Link href="/tournaments/create">
            <PrimaryButton className="h-12 rounded-2xl">
              <Plus className="h-5 w-5" /> New tournament
            </PrimaryButton>
          </Link>
        }
      >
        {featured && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-10">
            <Link
              href={`/tournaments/${featured.id}`}
              className="group flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl transition-colors hover:bg-white/[0.09] sm:flex-row sm:items-center"
            >
              <span className="w-fit rounded-full bg-lime px-3 py-1 text-xs font-bold uppercase tracking-wider text-pitch-night">Featured</span>
              <span className="font-display text-xl font-bold">{featured.name}</span>
              <span className="text-sm text-white/60">
                {featured.teamCount} teams · {featured.completedCount}/{featured.matchCount} played
              </span>
              <span className="text-sm text-lime transition-transform group-hover:translate-x-1 sm:ml-auto">View table →</span>
            </Link>
          </motion.div>
        )}
      </PageHeader>

      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        <div className="flex gap-1 overflow-x-auto rounded-2xl border bg-card p-2 shadow-lg">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn("relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold", tab === t.id ? "text-white" : "text-muted-foreground hover:text-foreground")}
            >
              {tab === t.id && <motion.span layoutId="tour-tab" className="absolute inset-0 rounded-xl bg-pitch-night" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative flex items-center gap-2">
                {t.label}
                {!loading && <span className={cn("rounded-md px-1.5 text-[11px]", tab === t.id ? "bg-white/15" : "bg-muted")}>{all.filter(t.f).length}</span>}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8">
          {error ? (
            <ApiProblem error={error} onRetry={reload} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {loading && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-3xl bg-card" />)}
              {list.map((t, i) => (
                <TournamentCard key={t.id} t={t} index={i} />
              ))}
            </div>
          )}
          {!loading && !error && list.length === 0 && (
            <div className="rounded-3xl border border-dashed bg-card p-12 text-center">
              <p className="font-display text-xl font-bold">Nothing here yet</p>
              <p className="mt-2 text-muted-foreground">Start the first one.</p>
            </div>
          )}
        </div>
      </main>
    </AppPage>
  )
}
