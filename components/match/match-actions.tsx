"use client"

import { useState } from "react"
import Link from "next/link"
import { format } from "date-fns"
import { CalendarClock, Check, Flag, Loader2, Play, ShieldCheck, Trophy, X } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DarkButton, Field, fieldClass, GhostButton, PrimaryButton } from "@/components/app/page-header"
import { type ApiMatchDetail, MANAGER_ROLES, type MyTeam, post } from "@/lib/dibre-api"
import { TeamCrest } from "./team-crest"

const toLocalInput = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm")

/**
 * Everything a captain/manager can do with a match, depending on its status
 * and which side they manage.
 */
export function MatchActions({
  match: m,
  myTeams,
  signedIn,
  onChanged,
}: {
  match: ApiMatchDetail
  myTeams: MyTeam[]
  signedIn: boolean
  onChanged: () => void
}) {
  const managed = myTeams.filter((t) => MANAGER_ROLES.includes(t.myRole))
  const ids = new Set(managed.map((t) => t.id))
  const isHome = ids.has(m.homeTeam.id)
  const isAway = !!m.awayTeam && ids.has(m.awayTeam.id)
  const involved = isHome || isAway
  const awaitingMe = !!m.awaitingTeamId && ids.has(m.awaitingTeamId)
  const kickoff = new Date(m.kickoffAt)
  const canStart = Date.now() >= kickoff.getTime() - 60 * 60 * 1000
  const canReport = m.status === "live" || m.status === "disputed" || (m.status === "scheduled" && Date.now() >= kickoff.getTime())

  const [busy, setBusy] = useState<string | null>(null)
  const [dialog, setDialog] = useState<null | "reschedule" | "score" | "take">(null)
  const [when, setWhen] = useState(toLocalInput(kickoff))
  const [venue, setVenue] = useState(m.venue)
  const [home, setHome] = useState(m.homeScore ?? 0)
  const [away, setAway] = useState(m.awayScore ?? 0)
  const [reportAs, setReportAs] = useState<string>(isHome ? m.homeTeam.id : (m.awayTeam?.id ?? ""))
  const takeable = managed.filter((t) => t.id !== m.homeTeam.id)
  const [takeWith, setTakeWith] = useState(takeable[0]?.id ?? "")

  async function run(key: string, path: string, body: unknown, success: string) {
    setBusy(key)
    try {
      await post(`/matches/${m.id}/${path}`, body)
      toast.success(success)
      setDialog(null)
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setBusy(null)
    }
  }

  const spin = (k: string) => busy === k && <Loader2 className="h-4 w-4 animate-spin" />

  if (!signedIn) {
    return (
      <Box>
        <p className="text-sm text-muted-foreground">Sign in as a team captain to accept, reschedule or report this match.</p>
        <Link href={`/login?next=/matches/${m.id}`} className="mt-3 inline-flex">
          <DarkButton>Sign in</DarkButton>
        </Link>
      </Box>
    )
  }

  const reportedLine = () => {
    const parts: string[] = []
    if (m.homeReportHome != null) parts.push(`${m.homeTeam.name} reported ${m.homeReportHome}–${m.homeReportAway}`)
    if (m.awayReportHome != null && m.awayTeam) parts.push(`${m.awayTeam.name} reported ${m.awayReportHome}–${m.awayReportAway}`)
    return parts.join(" · ")
  }

  const content = (() => {
    if (m.status === "open") {
      if (isHome) return <Info>Your open match is waiting for an opponent. Any team can take it.</Info>
      if (!takeable.length) return <Info>Create or manage a team to take this match.</Info>
      return (
        <PrimaryButton onClick={() => setDialog("take")}>
          <ShieldCheck className="h-4 w-4" /> Take this match
        </PrimaryButton>
      )
    }
    if (!involved) return <Info>You don&apos;t manage either team in this match.</Info>
    switch (m.status) {
      case "pending":
        return (
          <>
            {awaitingMe ? (
              <>
                <PrimaryButton disabled={!!busy} onClick={() => run("accept", "accept", {}, "Challenge accepted — match scheduled")}>
                  {spin("accept") || <Check className="h-4 w-4" />} Accept
                </PrimaryButton>
                <GhostButton disabled={!!busy} onClick={() => run("decline", "decline", {}, "Challenge declined")}>
                  {spin("decline") || <X className="h-4 w-4" />} Decline
                </GhostButton>
              </>
            ) : (
              <Info>Waiting for the other team to respond.</Info>
            )}
            <GhostButton onClick={() => setDialog("reschedule")}>
              <CalendarClock className="h-4 w-4" /> Propose new time
            </GhostButton>
            <GhostButton disabled={!!busy} onClick={() => run("cancel", "cancel", {}, "Match cancelled")} className="text-red-500">
              Cancel match
            </GhostButton>
          </>
        )
      case "scheduled":
        return (
          <>
            {canStart && (
              <PrimaryButton disabled={!!busy} onClick={() => run("start", "start", {}, "Kick-off! The match is live")}>
                {spin("start") || <Play className="h-4 w-4" />} Kick off
              </PrimaryButton>
            )}
            {canReport && (
              <DarkButton onClick={() => setDialog("score")}>
                <Trophy className="h-4 w-4" /> Report final score
              </DarkButton>
            )}
            <GhostButton onClick={() => setDialog("reschedule")}>
              <CalendarClock className="h-4 w-4" /> Propose new time
            </GhostButton>
            <GhostButton disabled={!!busy} onClick={() => run("cancel", "cancel", {}, "Match cancelled")} className="text-red-500">
              Cancel match
            </GhostButton>
            {!canStart && <Info>You can kick off from 1 hour before {format(kickoff, "h:mm a")}.</Info>}
          </>
        )
      case "live":
      case "disputed":
        return (
          <>
            <PrimaryButton onClick={() => setDialog("score")}>
              <Flag className="h-4 w-4" /> {m.status === "disputed" ? "Re-report score" : "Report final score"}
            </PrimaryButton>
            {reportedLine() && <Info>{reportedLine()}</Info>}
            {m.status === "disputed" && <Info>The two teams reported different scores. It completes when both agree.</Info>}
          </>
        )
      default:
        return <Info>No actions — this match is {m.status}.</Info>
    }
  })()

  return (
    <>
      <Box>
        <div className="flex flex-wrap items-center gap-2">{content}</div>
      </Box>

      <Dialog open={dialog === "reschedule"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">Propose a new time</DialogTitle>
            <DialogDescription>The other team will need to accept the change.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Kick-off">
              <input type="datetime-local" className={fieldClass} value={when} onChange={(e) => setWhen(e.target.value)} />
            </Field>
            <Field label="Venue">
              <input className={fieldClass} value={venue} onChange={(e) => setVenue(e.target.value)} />
            </Field>
            <PrimaryButton
              className="w-full"
              disabled={!!busy}
              onClick={() => run("reschedule", "reschedule", { kickoffAt: new Date(when).toISOString(), venue }, "New time sent to the other team")}
            >
              {spin("reschedule")} Send proposal
            </PrimaryButton>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "score"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">Report the final score</DialogTitle>
            <DialogDescription>The result counts once both captains report the same score.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center gap-4 py-2">
            {[
              { team: m.homeTeam, v: home, set: setHome },
              ...(m.awayTeam ? [{ team: m.awayTeam, v: away, set: setAway }] : []),
            ].map(({ team, v, set }, i) => (
              <div key={team.id} className="flex items-center gap-4">
                {i === 1 && <span className="font-display text-3xl font-extrabold text-muted-foreground">–</span>}
                <div className="flex flex-col items-center gap-2">
                  <TeamCrest team={team} className="h-12 w-12" />
                  <p className="max-w-[110px] truncate text-xs font-semibold">{team.name}</p>
                  <div className="flex items-center gap-1">
                    <button className="h-8 w-8 rounded-lg border text-lg" onClick={() => set(Math.max(0, v - 1))}>
                      −
                    </button>
                    <span className="w-10 text-center font-display text-3xl font-extrabold tabular-nums">{v}</span>
                    <button className="h-8 w-8 rounded-lg border text-lg" onClick={() => set(v + 1)}>
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {isHome && isAway && (
            <Field label="Reporting for" hint="You manage both teams, so report once for each side.">
              <select className={fieldClass} value={reportAs} onChange={(e) => setReportAs(e.target.value)}>
                <option value={m.homeTeam.id}>{m.homeTeam.name}</option>
                {m.awayTeam && <option value={m.awayTeam.id}>{m.awayTeam.name}</option>}
              </select>
            </Field>
          )}
          <PrimaryButton
            className="w-full"
            disabled={!!busy}
            onClick={() => run("score", "result", { homeScore: home, awayScore: away, teamId: reportAs || undefined }, "Score reported")}
          >
            {spin("score")} Submit score
          </PrimaryButton>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "take"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">Take this match</DialogTitle>
            <DialogDescription>
              {format(kickoff, "EEE d MMM, h:mm a")} at {m.venue}
            </DialogDescription>
          </DialogHeader>
          <Field label="Play with">
            <select className={fieldClass} value={takeWith} onChange={(e) => setTakeWith(e.target.value)}>
              {takeable.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <PrimaryButton className="w-full" disabled={!!busy || !takeWith} onClick={() => run("take", "accept", { teamId: takeWith }, "You're in! Match scheduled")}>
            {spin("take")} Confirm
          </PrimaryButton>
        </DialogContent>
      </Dialog>
    </>
  )
}

function Box({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border bg-card p-5 shadow-sm">{children}</div>
}

function Info({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>
}
