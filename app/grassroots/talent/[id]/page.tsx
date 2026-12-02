"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, Clock, Eye, Footprints, Loader2, Mail, MapPin, MessageSquare, Pencil, Ruler, XCircle } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, Panel, PrimaryButton } from "@/components/app/page-header"
import { gradientFor, initialsOf } from "@/components/grassroots/profile-card"
import { PitchLines } from "@/components/landing/pitch-lines"
import { ApiProblem } from "@/components/match/api-down"
import { TeamCrest } from "@/components/match/team-crest"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAccounts } from "@/lib/account"
import { del, POSITION_LABEL, post, type TalentClip, type TalentDetail, useApi, useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

function ClipPlayer({ clip }: { clip: TalentClip }) {
  const [counted, setCounted] = useState(false)
  return (
    <div className="overflow-hidden rounded-3xl border bg-card">
      <video
        src={clip.videoUrl}
        controls
        playsInline
        preload="metadata"
        className="aspect-video w-full bg-black"
        onPlay={() => {
          if (!counted) {
            setCounted(true)
            post(`/grassroots/clips/${clip.id}/view`).catch(() => {})
          }
        }}
      />
      <div className="flex items-center justify-between gap-2 p-4">
        <div className="min-w-0">
          <p className="truncate font-semibold">{clip.title}</p>
          <span className="mt-1 inline-block rounded-full bg-lime/20 px-2.5 py-0.5 text-[11px] font-semibold text-turf-600 dark:text-lime">{clip.skill}</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Eye className="h-3.5 w-3.5" /> {clip.views + (counted ? 1 : 0)}
        </span>
      </div>
    </div>
  )
}

function PartnerActions({ t, partnerId, partnerName, onChanged }: { t: TalentDetail; partnerId: string; partnerName: string; onChanged: () => void }) {
  const rel = t.relation!
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState(`Hi ${t.displayName.split(" ")[0]}, we're ${partnerName}. We watched your clips and would like to talk about `)
  const [busy, setBusy] = useState(false)

  async function toggleShortlist() {
    try {
      if (rel.shortlisted) await del(`/grassroots/partners/${partnerId}/shortlist/${t.userId}`)
      else await post(`/grassroots/partners/${partnerId}/shortlist`, { talentUserId: t.userId })
      toast.success(rel.shortlisted ? "Removed from shortlist" : "Added to your shortlist")
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update shortlist")
    }
  }

  async function send() {
    setBusy(true)
    try {
      await post(`/grassroots/partners/${partnerId}/contact`, { talentUserId: t.userId, message })
      toast.success("Request sent — you'll see their reply on your dashboard")
      setOpen(false)
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't send the request")
    } finally {
      setBusy(false)
    }
  }

  const req = rel.request
  return (
    <Panel title={<span className="text-violet-600">Scouting as {partnerName}</span>} className="border-violet-500/30">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={toggleShortlist}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors",
            rel.shortlisted ? "bg-lime text-pitch-night" : "border hover:bg-muted",
          )}
        >
          {rel.shortlisted ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          {rel.shortlisted ? "Shortlisted" : "Add to shortlist"}
        </button>
        {!req || req.status === "declined" ? (
          <button
            onClick={() => setOpen(true)}
            disabled={rel.partnerStatus !== "verified"}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-50"
          >
            <MessageSquare className="h-4 w-4" /> Request contact
          </button>
        ) : null}
      </div>
      {rel.partnerStatus !== "verified" && <p className="mt-3 text-xs text-amber-600">Your partner account is awaiting verification. You can shortlist players meanwhile.</p>}
      {req && (
        <div
          className={cn(
            "mt-4 flex items-start gap-3 rounded-2xl p-3 text-sm",
            req.status === "accepted" ? "bg-emerald-500/10" : req.status === "pending" ? "bg-amber-400/10" : "bg-muted",
          )}
        >
          {req.status === "accepted" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
          ) : req.status === "pending" ? (
            <Clock className="mt-0.5 h-4 w-4 text-amber-600" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 text-muted-foreground" />
          )}
          <div>
            {req.status === "accepted" && (
              <>
                <p className="font-semibold">{t.displayName} shared their contact</p>
                {rel.email && (
                  <a href={`mailto:${rel.email}`} className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                    <Mail className="h-4 w-4" /> {rel.email}
                  </a>
                )}
              </>
            )}
            {req.status === "pending" && <p>Contact request sent. Waiting for {t.displayName.split(" ")[0]} to respond.</p>}
            {req.status === "declined" && <p>{t.displayName.split(" ")[0]} declined your last request.</p>}
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">Request contact with {t.displayName}</DialogTitle>
            <DialogDescription>They&apos;ll see your message and your organisation. If they accept, you get their email address.</DialogDescription>
          </DialogHeader>
          <Field label="Message">
            <textarea className={cn(fieldClass, "h-32 py-2")} maxLength={600} value={message} onChange={(e) => setMessage(e.target.value)} />
          </Field>
          <PrimaryButton className="w-full bg-violet-500 text-white" disabled={busy || message.trim().length < 10} onClick={send}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Send request
          </PrimaryButton>
        </DialogContent>
      </Dialog>
    </Panel>
  )
}

export default function TalentPage() {
  const { id } = useParams<{ id: string }>()
  const { signedIn } = useSignedIn()
  const { activePartner } = useAccounts()
  const { data, error, loading, reload } = useApi<{ data: TalentDetail }>(`/grassroots/talent/${id}${activePartner ? `?partnerId=${activePartner.id}` : ""}`)
  const t = data?.data
  const [from, to] = gradientFor(id)

  return (
    <AppPage>
      <section className="noise relative overflow-hidden bg-pitch-night pb-16 pt-28 text-white">
        <div className="absolute inset-0 opacity-30">
          <PitchLines ball={false} />
        </div>
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: `radial-gradient(700px circle at 15% 50%, ${from}88, transparent 60%)` }} />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <Link href="/grassroots/talent" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Discover talent
          </Link>
          {loading && !t && <div className="mt-8 h-40 animate-pulse rounded-3xl bg-white/5" />}
          {t && (
            <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 14 }}
                className="flex h-32 w-32 shrink-0 items-center justify-center rounded-[2rem] font-display text-5xl font-extrabold shadow-2xl"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
              >
                {initialsOf(t.displayName)}
              </motion.span>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="flex-1">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime">
                  {POSITION_LABEL[t.position] ?? t.position}
                  {t.secondaryPosition && ` · ${POSITION_LABEL[t.secondaryPosition] ?? t.secondaryPosition}`}
                </p>
                <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{t.displayName}</h1>
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  {[
                    { i: null, v: `Age ${t.age}` },
                    { i: MapPin, v: t.city },
                    { i: Footprints, v: t.strongFoot === "both" ? "Both feet" : `${t.strongFoot[0].toUpperCase()}${t.strongFoot.slice(1)} foot` },
                    { i: Ruler, v: t.heightCm ? `${t.heightCm} cm` : null },
                    { i: Bookmark, v: `Shortlisted by ${t.shortlistedBy}` },
                  ]
                    .filter((x) => x.v)
                    .map(({ i: I, v }) => (
                      <span key={v} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/80">
                        {I && <I className="h-3.5 w-3.5 text-lime" />} {v}
                      </span>
                    ))}
                </div>
              </motion.div>
              {t.isMe && (
                <Link href="/grassroots/profile" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-lime px-5 font-bold text-pitch-night">
                  <Pencil className="h-4 w-4" /> Edit profile
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 md:px-6">
        {error && <ApiProblem error={error} onRetry={reload} />}
        {t && (
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-extrabold">Skill clips</h2>
              {t.clips.length === 0 ? (
                <div className="rounded-3xl border border-dashed bg-card p-10 text-center text-muted-foreground">No clips uploaded yet.</div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  {t.clips.map((c) => (
                    <ClipPlayer key={c.id} clip={c} />
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-6">
              {activePartner && t.relation && !t.isMe && <PartnerActions t={t} partnerId={activePartner.id} partnerName={activePartner.name} onChanged={reload} />}
              {!activePartner && !t.isMe && (
                <Panel>
                  <p className="font-semibold">Scouting this player?</p>
                  <p className="mt-1 text-sm text-muted-foreground">Switch to a partner account to shortlist players and request contact.</p>
                  <Link href={signedIn ? "/partners/new" : "/signup?next=/partners/new"} className="mt-3 inline-flex text-sm font-semibold text-violet-600 hover:underline">
                    Create a partner account →
                  </Link>
                </Panel>
              )}
              {t.bio && (
                <Panel title="About">
                  <p className="text-sm leading-relaxed text-muted-foreground">{t.bio}</p>
                </Panel>
              )}
              {t.skills.length > 0 && (
                <Panel title="Strengths">
                  <div className="flex flex-wrap gap-2">
                    {t.skills.map((s) => (
                      <span key={s} className="rounded-full bg-pitch-night px-3 py-1 text-xs font-semibold text-lime">
                        {s}
                      </span>
                    ))}
                  </div>
                </Panel>
              )}
              <Panel title="Dibre record">
                {t.teams.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Not part of a Dibre team yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {t.teams.map((tm) => (
                      <li key={tm.id}>
                        <Link href={`/teams/${tm.id}`} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-muted/60">
                          <TeamCrest team={tm} className="h-9 w-9" />
                          <span className="flex-1">
                            <span className="block font-semibold">{tm.name}</span>
                            <span className="text-xs capitalize text-muted-foreground">{tm.role}</span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {tm.wins}W {tm.draws}D {tm.losses}L
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        )}
      </main>
    </AppPage>
  )
}
