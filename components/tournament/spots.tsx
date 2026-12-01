"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Clock, Loader2, Lock, Plus, ShieldPlus, X } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, fieldClass, GhostButton, PrimaryButton } from "@/components/app/page-header"
import { TeamCrest } from "@/components/match/team-crest"
import { del, MANAGER_ROLES, type MyTeam, post, type TeamSummary, type TournamentDetail, type TournamentEntry, useApi } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

type Props = {
  t: TournamentDetail
  myTeams: MyTeam[]
  signedIn: boolean
  onChanged: () => void
}

/** Why the current user can't take a spot (or null if they can). */
export function spotBlocker(t: TournamentDetail, myTeams: MyTeam[], signedIn: boolean) {
  if (t.isOrganizer) return null
  if (t.status !== "registration") return "Registration is closed"
  if (t.myEntry?.status === "approved") return "Your team is already in"
  if (t.myEntry?.status === "pending") return "Your application is pending"
  if (t.spotsLeft <= 0) return "No spots left"
  if (signedIn && !myTeams.some((x) => MANAGER_ROLES.includes(x.myRole))) return null // handled in dialog (create a team)
  return null
}

/** Apply (captains) or add a team (organiser) for a specific open spot. */
export function JoinDialog({ t, myTeams, signedIn, onChanged, spot, open, onOpenChange }: Props & { spot: number; open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter()
  const managed = myTeams.filter((x) => MANAGER_ROLES.includes(x.myRole))
  const taken = new Set([...t.teams, ...t.applications].map((x) => x.id))
  const allTeams = useApi<{ data: TeamSummary[] }>(t.isOrganizer && open ? "/teams?limit=50" : null)
  const options = t.isOrganizer ? (allTeams.data?.data ?? []).filter((x) => !taken.has(x.id)) : managed.filter((x) => !taken.has(x.id))
  const [teamId, setTeamId] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const chosen = teamId || options[0]?.id || ""

  async function submit() {
    setBusy(true)
    try {
      const res = await post<{ data: { status: string } }>(`/tournaments/${t.id}/teams`, { teamId: chosen, message: message || undefined })
      toast.success(res.data.status === "approved" ? "Team added to the tournament" : "Application sent — the organiser will review it")
      onOpenChange(false)
      setMessage("")
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't apply")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden rounded-3xl p-0">
        <div className="noise relative bg-pitch-night p-6 text-white">
          <div className="absolute inset-0 opacity-50" style={{ background: `radial-gradient(circle at 90% 0%, ${t.accentColor ?? "#C6F432"}, transparent 60%)` }} />
          <DialogHeader className="relative text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: t.accentColor ?? "#C6F432" }}>
              Spot #{spot} of {t.maxTeams}
            </p>
            <DialogTitle className="font-display text-2xl text-white">{t.isOrganizer ? "Add a team" : `Apply to ${t.name}`}</DialogTitle>
            <DialogDescription className="text-white/60">
              {t.isOrganizer ? "As the organiser, teams you add are confirmed straight away." : "The organiser reviews every application. You can enter one team."}
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="space-y-4 p-6 pt-2">
          {!signedIn ? (
            <PrimaryButton className="w-full" onClick={() => router.push(`/login?next=/tournaments/${t.id}`)}>
              Sign in to apply
            </PrimaryButton>
          ) : options.length === 0 && !t.isOrganizer ? (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">You need to captain or manage a team to apply.</p>
              <Link href="/teams/create" className="mt-3 inline-flex">
                <PrimaryButton>
                  <ShieldPlus className="h-4 w-4" /> Create a team
                </PrimaryButton>
              </Link>
            </div>
          ) : (
            <>
              <div>
                <span className="text-sm font-semibold">{t.isOrganizer ? "Team" : "Apply with"}</span>
                <div className="mt-2 grid max-h-64 gap-2 overflow-y-auto pr-1">
                  {allTeams.loading && <div className="h-14 animate-pulse rounded-2xl bg-muted" />}
                  {options.map((x) => (
                    <button
                      key={x.id}
                      onClick={() => setTeamId(x.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
                        chosen === x.id ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted",
                      )}
                    >
                      <TeamCrest team={x} className="h-10 w-10" />
                      <span className="flex-1 font-semibold">{x.name}</span>
                      {chosen === x.id && <Check className="h-5 w-5 text-turf" />}
                    </button>
                  ))}
                </div>
              </div>
              {!t.isOrganizer && (
                <Field label="Message to the organiser (optional)">
                  <textarea className={cn(fieldClass, "h-20 py-2")} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell them about your team" />
                </Field>
              )}
              <PrimaryButton className="w-full" disabled={busy || !chosen} onClick={submit}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.isOrganizer ? "Add to tournament" : "Send application"}
              </PrimaryButton>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function EntryCard({ e, i, children, pending }: { e: TournamentEntry; i: number; children?: React.ReactNode; pending?: boolean }) {
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.03 }}>
      <div className={cn("relative flex h-full flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center shadow-sm", pending && "border-amber-400/50 bg-amber-400/[0.04]")}>
        <span className="absolute left-4 top-4 text-[11px] font-bold text-muted-foreground">#{i + 1}</span>
        {pending && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-600">
            <Clock className="h-3 w-3" /> Pending
          </span>
        )}
        <Link href={`/teams/${e.id}`} className="group flex flex-col items-center gap-3">
          <TeamCrest team={e} className={cn("h-16 w-16 transition-transform duration-500 group-hover:scale-110", pending && "opacity-70")} />
          <p className="font-semibold group-hover:underline">{e.name}</p>
        </Link>
        {pending && e.message ? <p className="line-clamp-2 text-xs italic text-muted-foreground">&ldquo;{e.message}&rdquo;</p> : <p className="text-xs text-muted-foreground">{e.wins}W · {e.draws}D · {e.losses}L</p>}
        {children}
      </div>
    </motion.div>
  )
}

/** All spots in a tournament: confirmed teams, pending applications and open spots. */
export function TournamentSpots({ t, myTeams, signedIn, onChanged }: Props) {
  const [spot, setSpot] = useState<number | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const blocker = spotBlocker(t, myTeams, signedIn)
  const mineIds = new Set(myTeams.map((x) => x.id))
  const filled = t.teams.length + t.applications.length
  const open = Math.max(0, t.maxTeams - filled)

  async function act(key: string, fn: () => Promise<unknown>, msg: string) {
    setBusy(key)
    try {
      await fn()
      toast.success(msg)
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence>
          {t.teams.map((e, i) => (
            <EntryCard key={e.id} e={e} i={i}>
              {mineIds.has(e.id) && <span className="rounded-full bg-lime/20 px-2 py-0.5 text-[10px] font-bold uppercase text-turf-600">Your team</span>}
            </EntryCard>
          ))}
          {t.applications.map((e, i) => (
            <EntryCard key={e.id} e={e} i={t.teams.length + i} pending>
              {t.isOrganizer ? (
                <div className="flex w-full gap-2">
                  <PrimaryButton className="h-9 flex-1 px-2" disabled={!!busy} onClick={() => act(`a${e.id}`, () => post(`/tournaments/${t.id}/applications/${e.id}/approve`), `${e.name} approved`)}>
                    {busy === `a${e.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Approve
                  </PrimaryButton>
                  <GhostButton className="h-9 px-3" disabled={!!busy} onClick={() => act(`r${e.id}`, () => post(`/tournaments/${t.id}/applications/${e.id}/reject`), `${e.name} declined`)} aria-label="Decline">
                    <X className="h-4 w-4" />
                  </GhostButton>
                </div>
              ) : mineIds.has(e.id) ? (
                <GhostButton className="h-9 w-full text-red-500" disabled={!!busy} onClick={() => act(`w${e.id}`, () => del(`/tournaments/${t.id}/teams/${e.id}`), "Application withdrawn")}>
                  Withdraw
                </GhostButton>
              ) : (
                <span className="text-[11px] text-muted-foreground">Waiting for the organiser</span>
              )}
            </EntryCard>
          ))}
          {Array.from({ length: open }).map((_, i) => {
            const n = filled + i + 1
            const disabled = !!blocker
            return (
              <motion.button
                key={`open-${n}`}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={disabled ? undefined : { y: -4 }}
                whileTap={disabled ? undefined : { scale: 0.97 }}
                disabled={disabled}
                onClick={() => setSpot(n)}
                title={blocker ?? (t.isOrganizer ? "Add a team to this spot" : "Apply for this spot")}
                className={cn(
                  "group relative flex min-h-[190px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-6 text-sm transition-colors",
                  disabled ? "cursor-not-allowed text-muted-foreground/60" : "cursor-pointer text-muted-foreground hover:border-lime hover:bg-lime/5 hover:text-foreground",
                )}
              >
                <span className="absolute left-4 top-4 text-[11px] font-bold">#{n}</span>
                <span
                  className={cn(
                    "flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-300",
                    !disabled && "group-hover:rotate-90 group-hover:border-solid group-hover:border-lime group-hover:bg-lime group-hover:text-pitch-night",
                  )}
                >
                  {disabled ? <Lock className="h-5 w-5" /> : <Plus className="h-6 w-6" />}
                </span>
                <span className="font-semibold">{disabled ? "Open spot" : t.isOrganizer ? "Add a team" : "Apply for this spot"}</span>
                {disabled && <span className="text-[11px]">{blocker}</span>}
              </motion.button>
            )
          })}
        </AnimatePresence>
      </div>
      {spot !== null && (
        <JoinDialog t={t} myTeams={myTeams} signedIn={signedIn} onChanged={onChanged} spot={spot} open onOpenChange={(o) => !o && setSpot(null)} />
      )}
    </>
  )
}
