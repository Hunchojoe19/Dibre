"use client"

import Link from "next/link"
import { Bookmark, Eye, Film, Video } from "lucide-react"
import { Panel } from "@/components/app/page-header"
import { type MyGrassroots, useApi } from "@/lib/dibre-api"
import { ContactRequests } from "./contact-requests"

/** Grassroots summary on the personal dashboard. */
export function GrassrootsPanel() {
  const { data, reload } = useApi<{ data: MyGrassroots }>("/grassroots/me")
  const g = data?.data
  if (!g) return <div className="h-40 animate-pulse rounded-3xl bg-card" />

  if (!g.profile) {
    return (
      <div className="noise relative overflow-hidden rounded-3xl bg-pitch-night p-6 text-white">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-lime/30 blur-[60px]" />
        <Video className="relative h-7 w-7 text-lime" />
        <p className="relative mt-3 font-display text-xl font-bold">Get scouted on Grassroots</p>
        <p className="relative mt-1 text-sm text-white/60">Create a talent profile and upload clips of your best skills. Clubs and academies are watching.</p>
        <Link href="/grassroots/profile" className="relative mt-4 inline-flex h-10 items-center rounded-xl bg-lime px-4 text-sm font-bold text-pitch-night">
          Create talent profile
        </Link>
      </div>
    )
  }

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Video className="h-4 w-4 text-turf" /> Grassroots
        </span>
      }
      action={
        <Link href="/grassroots/profile" className="text-sm font-semibold text-turf hover:underline">
          Manage →
        </Link>
      }
    >
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { icon: Film, v: g.profile.clipCount, k: "Clips" },
          { icon: Eye, v: g.stats.views, k: "Views" },
          { icon: Bookmark, v: g.stats.shortlistedBy, k: "Shortlisted" },
        ].map((s) => (
          <div key={s.k} className="rounded-2xl bg-muted/60 py-3">
            <s.icon className="mx-auto h-4 w-4 text-turf" />
            <p className="mt-1 font-display text-xl font-extrabold">{s.v}</p>
            <p className="text-[10px] font-semibold uppercase text-muted-foreground">{s.k}</p>
          </div>
        ))}
      </div>
      {g.profile.clipCount === 0 && (
        <p className="mt-4 rounded-2xl bg-amber-400/10 p-3 text-sm">
          You haven&apos;t uploaded any clips yet. <Link href="/grassroots/profile" className="font-semibold underline">Upload your first one</Link>.
        </p>
      )}
      {g.requests.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Contact requests</p>
          <ContactRequests requests={g.requests} onChange={reload} limit={2} />
        </div>
      )}
    </Panel>
  )
}
