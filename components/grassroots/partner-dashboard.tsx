"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import { BadgeCheck, Bookmark, CheckCircle2, Clock, Mail, MapPin, MessageSquare, Search, ShieldAlert, XCircle } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Panel } from "@/components/app/page-header"
import { PitchLines } from "@/components/landing/pitch-lines"
import { ApiProblem } from "@/components/match/api-down"
import { del, type Partner, type PartnerDetail, PARTNER_TYPE_LABEL, POSITION_LABEL, useApi } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"
import { gradientFor, initialsOf } from "./profile-card"

function Avatar({ id, name, className }: { id: string; name: string; className?: string }) {
  const [a, b] = gradientFor(id)
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-2xl font-display font-extrabold text-white", className)} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
      {initialsOf(name)}
    </span>
  )
}

/** Dashboard shown when the user is acting as a partner (club, academy, scout…). */
export function PartnerDashboard({ partner }: { partner: Partner }) {
  const { data, error, reload } = useApi<{ data: PartnerDetail }>(`/grassroots/partners/${partner.id}`)
  const d = data?.data
  const pending = d?.requests.filter((r) => r.status === "pending").length ?? 0
  const accepted = d?.requests.filter((r) => r.status === "accepted").length ?? 0

  async function unshortlist(id: string) {
    try {
      await del(`/grassroots/partners/${partner.id}/shortlist/${id}`)
      toast.success("Removed from shortlist")
      reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't remove")
    }
  }

  return (
    <AppPage>
      <section className="noise relative overflow-hidden bg-pitch-night pb-32 pt-32 text-white">
        <div className="absolute inset-0 opacity-40">
          <PitchLines ball={false} />
        </div>
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-violet-500/30 blur-[120px]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300">
              Partner account · {PARTNER_TYPE_LABEL[partner.type]}
              {partner.status === "verified" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-xs text-violet-200">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified
                </span>
              ) : (
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs text-amber-200">{partner.status === "pending" ? "Awaiting verification" : "Not approved"}</span>
              )}
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-5xl">{partner.name}</h1>
            <p className="mt-2 text-white/60">Find, shortlist and contact grassroots talent.</p>
          </motion.div>
          <Link href="/grassroots/talent" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-violet-500 px-5 font-bold text-white transition-transform hover:scale-[1.03]">
            <Search className="h-5 w-5" /> Discover talent
          </Link>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-20 w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 md:px-6">
        {error && <ApiProblem error={error} onRetry={reload} />}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Bookmark, k: "Shortlisted players", v: d?.shortlist.length ?? "–" },
            { icon: Clock, k: "Requests awaiting reply", v: d ? pending : "–" },
            { icon: CheckCircle2, k: "Players who shared contact", v: d ? accepted : "–" },
          ].map((s, i) => (
            <motion.div
              key={s.k}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-3xl border bg-card p-5 shadow-lg"
            >
              <s.icon className="h-5 w-5 text-violet-500" />
              <p className="mt-3 font-display text-3xl font-extrabold">{s.v}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{s.k}</p>
            </motion.div>
          ))}
        </div>

        {partner.status !== "verified" && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm">
            <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-600" />
            <p>
              We&apos;re verifying <b>{partner.name}</b>. You can search and shortlist players now; contact requests unlock once you&apos;re verified.
            </p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Panel title="Shortlist" action={<Link href="/grassroots/talent" className="text-sm font-semibold text-violet-600 hover:underline">Find more →</Link>}>
            {!d ? (
              <div className="h-40 animate-pulse rounded-2xl bg-muted" />
            ) : d.shortlist.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No players shortlisted yet. Tap the bookmark on any player in <Link href="/grassroots/talent" className="font-semibold underline">Discover talent</Link>.
              </div>
            ) : (
              <ul className="divide-y">
                {d.shortlist.map(({ talent: t, note }) => (
                  <li key={t.userId} className="flex items-center gap-3 py-3">
                    <Avatar id={t.userId} name={t.displayName} className="h-12 w-12 text-sm" />
                    <Link href={`/grassroots/talent/${t.userId}`} className="min-w-0 flex-1">
                      <span className="block truncate font-semibold hover:underline">{t.displayName}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        {POSITION_LABEL[t.position]} · {t.age}
                        {t.city && (
                          <>
                            {" "}
                            · <MapPin className="h-3 w-3" /> {t.city}
                          </>
                        )}{" "}
                        · {t.clipCount} clips
                      </span>
                      {note && <span className="mt-1 block truncate text-xs italic text-muted-foreground">&ldquo;{note}&rdquo;</span>}
                    </Link>
                    <button onClick={() => unshortlist(t.userId)} className="rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-red-500">
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Contact requests">
            {!d ? (
              <div className="h-40 animate-pulse rounded-2xl bg-muted" />
            ) : d.requests.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                You haven&apos;t contacted anyone yet. Open a player&apos;s profile and choose <b>Request contact</b>.
              </p>
            ) : (
              <ul className="space-y-3">
                {d.requests.map((r) => (
                  <li key={r.id} className="rounded-2xl border p-3">
                    <Link href={`/grassroots/talent/${r.talent.userId}`} className="flex items-center gap-3">
                      <Avatar id={r.talent.userId} name={r.talent.displayName} className="h-10 w-10 text-xs" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{r.talent.displayName}</span>
                        <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</span>
                      </span>
                      {r.status === "pending" && <Clock className="h-4 w-4 text-amber-500" />}
                      {r.status === "accepted" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {r.status === "declined" && <XCircle className="h-4 w-4 text-muted-foreground" />}
                    </Link>
                    {r.status === "accepted" && r.email && (
                      <a href={`mailto:${r.email}`} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-sm font-semibold text-emerald-700">
                        <Mail className="h-4 w-4" /> {r.email}
                      </a>
                    )}
                    {r.status === "pending" && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MessageSquare className="h-3.5 w-3.5" /> Waiting for the player
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </main>
    </AppPage>
  )
}
