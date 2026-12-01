import { zValidator } from "@hono/zod-validator"
import { and, asc, eq, inArray, sql } from "drizzle-orm"
import { Hono } from "hono"
import { z } from "zod"
import { MATCH_FORMATS, match, matchEvent, team, teamMember, tournament, TOURNAMENT_STATUSES, TOURNAMENT_TYPES, tournamentTeam } from "../db/schema"
import type { AppEnv } from "../env"
import { type DB, getDb } from "../lib/db"
import { badRequest, conflict, forbidden, newId, notFound } from "../lib/http"
import { requireUser } from "../lib/session"
import { selectMatches, toApiMatch } from "./matches"
import { canManageTeam } from "./teams"

type Tournament = typeof tournament.$inferSelect

const teamCols = {
  id: team.id,
  name: team.name,
  shortName: team.shortName,
  logoUrl: team.logoUrl,
  primaryColor: team.primaryColor,
  city: team.city,
  wins: team.wins,
  draws: team.draws,
  losses: team.losses,
}

/** Entries per tournament. Defaults to approved teams only. */
async function teamsOf(db: DB, tournamentIds: string[], statuses: ("pending" | "approved" | "rejected")[] = ["approved"]) {
  if (!tournamentIds.length) return {} as Record<string, Array<typeof teamRows[number]>>
  const teamRows = await db
    .select({
      tournamentId: tournamentTeam.tournamentId,
      entryStatus: tournamentTeam.status,
      message: tournamentTeam.message,
      appliedBy: tournamentTeam.appliedBy,
      appliedAt: tournamentTeam.joinedAt,
      ...teamCols,
    })
    .from(tournamentTeam)
    .innerJoin(team, eq(team.id, tournamentTeam.teamId))
    .where(and(inArray(tournamentTeam.tournamentId, tournamentIds), inArray(tournamentTeam.status, statuses)))
    .orderBy(asc(tournamentTeam.joinedAt))
  const out: Record<string, typeof teamRows> = {}
  for (const r of teamRows) (out[r.tournamentId] ??= []).push(r)
  return out
}

/** League table from confirmed results. */
function standings(teams: { id: string }[], matches: ReturnType<typeof toApiMatch>[]) {
  const row = new Map(
    teams.map((t) => [t.id, { team: t, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0, form: [] as string[] }]),
  )
  const done = matches
    .filter((m) => m.status === "completed" && m.homeScore != null && m.awayScore != null && m.awayTeamId)
    .sort((a, b) => a.kickoffAt.getTime() - b.kickoffAt.getTime())
  for (const m of done) {
    const sides: [string, number, number][] = [
      [m.homeTeamId, m.homeScore!, m.awayScore!],
      [m.awayTeamId!, m.awayScore!, m.homeScore!],
    ]
    for (const [id, gf, ga] of sides) {
      const r = row.get(id)
      if (!r) continue
      r.played++
      r.goalsFor += gf
      r.goalsAgainst += ga
      const res = gf > ga ? "W" : gf === ga ? "D" : "L"
      if (res === "W") (r.won++, (r.points += 3))
      else if (res === "D") (r.drawn++, (r.points += 1))
      else r.lost++
      r.form.push(res)
    }
  }
  return [...row.values()]
    .map((r) => ({ ...r, goalDifference: r.goalsFor - r.goalsAgainst, form: r.form.slice(-5) }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        (a.team as { name?: string }).name!.localeCompare((b.team as { name?: string }).name!),
    )
    .map((r, i) => ({ position: i + 1, ...r }))
}

async function load(db: DB, id: string) {
  const t = await db.query.tournament.findFirst({ where: eq(tournament.id, id) })
  if (!t) throw notFound("Tournament")
  return t
}

function assertOrganizer(t: Tournament, userId: string, role?: string | null) {
  if (t.organizerId !== userId && role !== "admin") throw forbidden("Only the organiser can do that")
}

async function managedTeamIds(db: DB, userId: string) {
  const rows = await db
    .select({ id: teamMember.teamId })
    .from(teamMember)
    .where(and(eq(teamMember.userId, userId), inArray(teamMember.role, ["captain", "manager"])))
  return rows.map((r) => r.id)
}

const createInput = z.object({
  name: z.string().trim().min(3).max(80),
  type: z.enum(TOURNAMENT_TYPES).default("league"),
  matchFormat: z.enum(MATCH_FORMATS).default("11-a-side"),
  location: z.string().trim().max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  prize: z.string().trim().max(120).optional(),
  maxTeams: z.number().int().min(2).max(64).default(8),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  teamIds: z.array(z.string()).max(64).optional(),
})

export const tournaments = new Hono<AppEnv>()

tournaments.get("/", zValidator("query", z.object({ status: z.enum(TOURNAMENT_STATUSES).optional() })), async (c) => {
  const db = getDb(c.env.DB)
  const { status } = c.req.valid("query")
  const rows = await db
    .select()
    .from(tournament)
    .where(status ? eq(tournament.status, status) : undefined)
    .orderBy(asc(tournament.startDate))
  const ids = rows.map((r) => r.id)
  const teams = await teamsOf(db, ids)
  const pending = await teamsOf(db, ids, ["pending"])
  const counts = ids.length
    ? await db
        .select({
          tournamentId: match.tournamentId,
          total: sql<number>`count(*)`,
          completed: sql<number>`sum(case when ${match.status} = 'completed' then 1 else 0 end)`,
        })
        .from(match)
        .where(inArray(match.tournamentId, ids))
        .groupBy(match.tournamentId)
    : []
  const byId = Object.fromEntries(counts.map((r) => [r.tournamentId, r]))
  return c.json({
    data: rows.map((t) => ({
      ...t,
      teams: teams[t.id] ?? [],
      teamCount: (teams[t.id] ?? []).length,
      pendingCount: (pending[t.id] ?? []).length,
      matchCount: Number(byId[t.id]?.total ?? 0),
      completedCount: Number(byId[t.id]?.completed ?? 0),
    })),
  })
})

tournaments.get("/:id", async (c) => {
  const db = getDb(c.env.DB)
  const t = await load(db, c.req.param("id"))
  const teams = (await teamsOf(db, [t.id]))[t.id] ?? []
  const applications = (await teamsOf(db, [t.id], ["pending"]))[t.id] ?? []
  const rows = await selectMatches(db).where(eq(match.tournamentId, t.id)).orderBy(asc(match.kickoffAt))
  const matches = rows.map(toApiMatch)
  const me = c.var.user?.id
  // The signed-in user's own entry (approved or pending), if any.
  let myEntry: { teamId: string; status: string } | null = null
  if (me) {
    const managed = await managedTeamIds(db, me)
    const mine = [...teams, ...applications].find((x) => managed.includes(x.id))
    if (mine) myEntry = { teamId: mine.id, status: mine.entryStatus }
  }
  return c.json({
    data: {
      ...t,
      teams,
      applications,
      matches,
      standings: standings(teams, matches),
      isOrganizer: me === t.organizerId,
      myEntry,
      spotsLeft: Math.max(0, t.maxTeams - teams.length - applications.length),
    },
  })
})

tournaments.post("/", requireUser, zValidator("json", createInput), async (c) => {
  const db = getDb(c.env.DB)
  const { teamIds, ...input } = c.req.valid("json")
  if (input.endDate && input.endDate < input.startDate) throw badRequest("End date must be after the start date")
  const id = newId()
  await db.insert(tournament).values({ id, ...input, organizerId: c.var.user!.id })
  const uniq = [...new Set(teamIds ?? [])].slice(0, input.maxTeams)
  if (uniq.length) await db.insert(tournamentTeam).values(uniq.map((teamId) => ({ tournamentId: id, teamId })))
  return c.json({ data: await load(db, id) }, 201)
})

tournaments.patch(
  "/:id",
  requireUser,
  zValidator("json", createInput.omit({ teamIds: true }).partial().extend({ status: z.enum(TOURNAMENT_STATUSES).optional() })),
  async (c) => {
    const db = getDb(c.env.DB)
    const t = await load(db, c.req.param("id"))
    assertOrganizer(t, c.var.user!.id, c.var.user!.role)
    await db
      .update(tournament)
      .set({ ...c.req.valid("json"), updatedAt: new Date() })
      .where(eq(tournament.id, t.id))
    return c.json({ data: await load(db, t.id) })
  },
)

// Add a team. The organiser adds teams directly (approved). A captain/manager
// applies with ONE of their teams while registration is open; the organiser
// then approves or declines the application.
tournaments.post(
  "/:id/teams",
  requireUser,
  zValidator("json", z.object({ teamId: z.string(), message: z.string().trim().max(300).optional() })),
  async (c) => {
    const db = getDb(c.env.DB)
    const t = await load(db, c.req.param("id"))
    const { teamId, message } = c.req.valid("json")
    const userId = c.var.user!.id
    const isOrganizer = t.organizerId === userId
    if (!(await db.query.team.findFirst({ where: eq(team.id, teamId) }))) throw notFound("Team")

    const entries = (await teamsOf(db, [t.id], ["approved", "pending", "rejected"]))[t.id] ?? []
    const existing = entries.find((x) => x.id === teamId)
    const taken = entries.filter((x) => x.entryStatus !== "rejected").length

    if (isOrganizer) {
      if (existing?.entryStatus === "approved") throw conflict("Team is already in this tournament")
      if (entries.filter((x) => x.entryStatus === "approved").length >= t.maxTeams) throw conflict("Tournament is full")
      if (existing) {
        await db
          .update(tournamentTeam)
          .set({ status: "approved", decidedAt: new Date() })
          .where(and(eq(tournamentTeam.tournamentId, t.id), eq(tournamentTeam.teamId, teamId)))
      } else {
        await db.insert(tournamentTeam).values({ tournamentId: t.id, teamId, status: "approved", appliedBy: userId, decidedAt: new Date() })
      }
      return c.json({ data: { status: "approved" } }, 201)
    }

    if (!(await canManageTeam(db, teamId, userId))) throw forbidden("You can only apply with a team you captain or manage")
    if (t.status !== "registration") throw conflict("Registration for this tournament is closed")
    const managed = await managedTeamIds(db, userId)
    const mine = entries.find((x) => managed.includes(x.id) && x.entryStatus !== "rejected")
    if (mine) throw conflict(mine.entryStatus === "pending" ? `You've already applied with ${mine.name}` : `${mine.name} is already in this tournament`)
    if (taken >= t.maxTeams) throw conflict("No spots left")

    if (existing) {
      // re-applying after a rejection
      await db
        .update(tournamentTeam)
        .set({ status: "pending", message: message ?? null, appliedBy: userId, joinedAt: new Date(), decidedAt: null })
        .where(and(eq(tournamentTeam.tournamentId, t.id), eq(tournamentTeam.teamId, teamId)))
    } else {
      await db.insert(tournamentTeam).values({ tournamentId: t.id, teamId, status: "pending", message, appliedBy: userId })
    }
    return c.json({ data: { status: "pending" } }, 201)
  },
)

// Organiser decides on an application
tournaments.post(
  "/:id/applications/:teamId/:decision{approve|reject}",
  requireUser,
  async (c) => {
    const db = getDb(c.env.DB)
    const t = await load(db, c.req.param("id"))
    assertOrganizer(t, c.var.user!.id, c.var.user!.role)
    const { teamId, decision } = c.req.param()
    const entries = (await teamsOf(db, [t.id], ["approved", "pending"]))[t.id] ?? []
    const entry = entries.find((x) => x.id === teamId)
    if (!entry || entry.entryStatus !== "pending") throw notFound("Application")
    if (decision === "approve" && entries.filter((x) => x.entryStatus === "approved").length >= t.maxTeams) throw conflict("Tournament is full")
    await db
      .update(tournamentTeam)
      .set({ status: decision === "approve" ? "approved" : "rejected", decidedAt: new Date() })
      .where(and(eq(tournamentTeam.tournamentId, t.id), eq(tournamentTeam.teamId, teamId)))
    return c.json({ data: { status: decision === "approve" ? "approved" : "rejected" } })
  },
)

tournaments.delete("/:id/teams/:teamId", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const t = await load(db, c.req.param("id"))
  const teamId = c.req.param("teamId")
  if (t.organizerId !== c.var.user!.id && !(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
  await db.delete(tournamentTeam).where(and(eq(tournamentTeam.tournamentId, t.id), eq(tournamentTeam.teamId, teamId)))
  return c.json({ success: true })
})

/**
 * Generate fixtures. League: full round robin (circle method), one round per
 * `daysBetweenRounds`. Knockout: first-round pairings.
 */
tournaments.post(
  "/:id/fixtures",
  requireUser,
  zValidator(
    "json",
    z.object({
      venue: z.string().trim().min(2).max(120),
      firstKickoff: z.coerce.date().optional(),
      daysBetweenRounds: z.number().int().min(1).max(30).default(7),
      doubleRoundRobin: z.boolean().default(false),
    }),
  ),
  async (c) => {
    const db = getDb(c.env.DB)
    const t = await load(db, c.req.param("id"))
    const userId = c.var.user!.id
    assertOrganizer(t, userId, c.var.user!.role)
    const existing = await db.select({ n: sql<number>`count(*)` }).from(match).where(eq(match.tournamentId, t.id))
    if (Number(existing[0].n) > 0) throw conflict("Fixtures have already been generated")
    const teamIds = ((await teamsOf(db, [t.id]))[t.id] ?? []).map((x) => x.id)
    if (teamIds.length < 2) throw badRequest("Add at least two teams first")

    const { venue, daysBetweenRounds, doubleRoundRobin } = c.req.valid("json")
    const first = c.req.valid("json").firstKickoff ?? new Date(Math.max(t.startDate.getTime(), Date.now() + 86_400_000))
    const pairs: [string, string, number][] = []

    if (t.type === "knockout") {
      const shuffled = [...teamIds].sort(() => Math.random() - 0.5)
      for (let i = 0; i + 1 < shuffled.length; i += 2) pairs.push([shuffled[i], shuffled[i + 1], 0])
    } else {
      const list: (string | null)[] = teamIds.length % 2 ? [...teamIds, null] : [...teamIds]
      const n = list.length
      for (let round = 0; round < n - 1; round++) {
        for (let i = 0; i < n / 2; i++) {
          const a = list[i]
          const b = list[n - 1 - i]
          if (a && b) pairs.push(round % 2 ? [b, a, round] : [a, b, round])
        }
        list.splice(1, 0, list.pop()!) // rotate all but the first
      }
      if (doubleRoundRobin) {
        const rounds = n - 1
        for (const [h, a, r] of [...pairs]) pairs.push([a, h, r + rounds])
      }
    }

    const day = 86_400_000
    const rows = pairs.map(([home, away, round]) => ({
      id: newId(),
      homeTeamId: home,
      awayTeamId: away,
      status: "scheduled" as const,
      format: t.matchFormat,
      kickoffAt: new Date(first.getTime() + round * daysBetweenRounds * day),
      venue,
      tournamentId: t.id,
      createdBy: userId,
    }))
    // D1 limits bound parameters per statement, so insert in small chunks
    const stmts = []
    for (let i = 0; i < rows.length; i += 5) stmts.push(db.insert(match).values(rows.slice(i, i + 5)))
    for (const r of rows) stmts.push(db.insert(matchEvent).values({ id: newId(), matchId: r.id, type: "created", userId, teamId: r.homeTeamId }))
    stmts.push(db.update(tournament).set({ status: "active", updatedAt: new Date() }).where(eq(tournament.id, t.id)))
    await db.batch(stmts as [(typeof stmts)[number], ...typeof stmts])
    return c.json({ data: { created: rows.length } }, 201)
  },
)
