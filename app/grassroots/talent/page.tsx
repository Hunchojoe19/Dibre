"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Handshake, Search, SlidersHorizontal, Video, X } from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { PageHeader, PrimaryButton } from "@/components/app/page-header"
import { ProfileCard } from "@/components/grassroots/profile-card"
import { ApiProblem } from "@/components/match/api-down"
import { useAccounts } from "@/lib/account"
import { POSITION_LABEL, POSITIONS, SKILL_TAGS, type TalentProfile, useApi, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const AGE_BANDS = [
  { id: "", label: "Any age" },
  { id: "18-20", label: "18–20" },
  { id: "21-23", label: "21–23" },
  { id: "24-99", label: "24+" },
]

export default function DiscoverTalentPage() {
  const { signedIn } = useSignedIn()
  const { activePartner, isPartner } = useAccounts()
  const [q, setQ] = useState("")
  const [position, setPosition] = useState("")
  const [skill, setSkill] = useState("")
  const [city, setCity] = useState("")
  const [age, setAge] = useState("")

  const query = useMemo(() => {
    const p = new URLSearchParams()
    if (q) p.set("q", q)
    if (position) p.set("position", position)
    if (skill) p.set("skill", skill)
    if (city) p.set("city", city)
    if (age) {
      const [a, b] = age.split("-")
      p.set("minAge", a)
      p.set("maxAge", b)
    }
    if (activePartner) p.set("partnerId", activePartner.id)
    return p.toString()
  }, [q, position, skill, city, age, activePartner])

  const { data, error, loading, reload } = useApi<{ data: TalentProfile[] }>(`/grassroots/talent?${query}`)
  const list = data?.data ?? []
  const filtersOn = !!(position || skill || city || age || q)

  return (
    <AppPage>
      <PageHeader
        eyebrow={isPartner ? `Scouting as ${activePartner!.name}` : "Grassroots"}
        title="Discover talent"
        subtitle="Grassroots players showing what they can do. Filter by position, skill, age and area."
        accent={isPartner ? "#8B5CF6" : undefined}
        actions={
          isPartner ? undefined : signedIn ? (
            <Link href="/grassroots/profile">
              <PrimaryButton className="h-12 rounded-2xl">
                <Video className="h-5 w-5" /> My talent profile
              </PrimaryButton>
            </Link>
          ) : (
            <Link href="/signup?next=/grassroots/profile">
              <PrimaryButton className="h-12 rounded-2xl">
                <Video className="h-5 w-5" /> Showcase your talent
              </PrimaryButton>
            </Link>
          )
        }
      />
      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        {/* filters */}
        <div className="rounded-2xl border bg-card p-3 shadow-lg">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search players" className="h-11 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none ring-lime/50 focus:ring-2" />
            </label>
            <select value={position} onChange={(e) => setPosition(e.target.value)} className="h-11 rounded-xl border bg-background px-3 text-sm">
              <option value="">All positions</option>
              {POSITIONS.map((p) => (
                <option key={p} value={p}>
                  {POSITION_LABEL[p]}
                </option>
              ))}
            </select>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Area / city" className="h-11 rounded-xl border bg-background px-3 text-sm lg:w-40" />
            <div className="flex rounded-xl border p-1">
              {AGE_BANDS.map((b) => (
                <button key={b.id} onClick={() => setAge(b.id)} className={cn("relative rounded-lg px-3 py-1.5 text-xs font-semibold", age === b.id ? "text-white" : "text-muted-foreground")}>
                  {age === b.id && <motion.span layoutId="age-band" className="absolute inset-0 rounded-lg bg-pitch-night" />}
                  <span className="relative">{b.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            {SKILL_TAGS.map((s) => (
              <button
                key={s}
                onClick={() => setSkill(skill === s ? "" : s)}
                className={cn("rounded-full border px-3 py-1 text-xs font-semibold transition-colors", skill === s ? "border-lime bg-lime text-pitch-night" : "hover:bg-muted")}
              >
                {s}
              </button>
            ))}
            {filtersOn && (
              <button
                onClick={() => (setQ(""), setPosition(""), setSkill(""), setCity(""), setAge(""))}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" /> Clear filters
              </button>
            )}
          </div>
        </div>

        {signedIn && !isPartner && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4 text-sm">
            <Handshake className="h-5 w-5 text-violet-500" />
            <span className="flex-1">Scouting for a club, academy or brand? Switch to a partner account to shortlist players and request contact.</span>
            <Link href="/partners/new" className="font-semibold text-violet-600 hover:underline">
              Create partner account →
            </Link>
          </div>
        )}

        <div className="mt-8">
          {error ? (
            <ApiProblem error={error} onRetry={reload} />
          ) : loading && !data ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-3xl bg-card" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <div className="rounded-3xl border border-dashed bg-card p-12 text-center">
              <p className="font-display text-xl font-bold">No players match yet</p>
              <p className="mt-2 text-muted-foreground">Try fewer filters, or check back as more players join.</p>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-muted-foreground">
                {list.length} player{list.length === 1 ? "" : "s"}
              </p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p, i) => (
                  <ProfileCard key={p.userId} p={p} index={i} partnerId={activePartner?.id} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </AppPage>
  )
}
