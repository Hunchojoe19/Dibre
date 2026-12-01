import { zValidator } from "@hono/zod-validator"
import { and, asc, desc, eq, gte, inArray, lte, or, sql, type SQL } from "drizzle-orm"
import { alias } from "drizzle-orm/sqlite-core"
import { Hono } from "hono"
import { z } from "zod"
import { match, MATCH_FORMATS, MATCH_STATUSES, matchEvent, team, teamMember } from "../db/schema"
import type { AppEnv } from "../env"
import { type DB, getDb } from "../lib/db"
import { badRequest, conflict, forbidden, newId, notFound } from "../lib/http"
import { requireUser } from "../lib/session"
import { canManageTeam, squadsFor } from "./teams"

type Match = typeof match.$inferSelect

const homeTeam = alias(team, "home_team")
const awayTeam = alias(team, "away_team")


export function selectMatches(db: DB) {
  return db
    .select({
      match,
      home: {
        id: homeTeam.id,
        name: homeTeam.name,
        shortName: homeTeam.shortName,
        logoUrl: homeTeam.logoUrl,
        primaryColor: homeTeam.primaryColor,
        city: homeTeam.city,
        wins: homeTeam.wins,
        draws: homeTeam.draws,
        losses: homeTeam.losses,
      },
      away: {
        id: awayTeam.id,
        name: awayTeam.name,
        shortName: awayTeam.shortName,
        logoUrl: awayTeam.logoUrl,
        primaryColor: awayTeam.primaryColor,
        city: awayTeam.city,
        wins: awayTeam.wins,
        draws: awayTeam.draws,
        losses: awayTeam.losses,
      },
    })
    .from(match)
    .innerJoin(homeTeam, eq(homeTeam.id, match.homeTeamId))
    .leftJoin(awayTeam, eq(awayTeam.id, match.awayTeamId))
    .$dynamic()
}

export type MatchRow = Awaited<ReturnType<ReturnType<typeof selectMatches>["execute"]>>[number]
export const toApiMatch = (r: MatchRow) => ({ ...r.match, homeTeam: r.home, awayTeam: r.away })

async function loadMatch(db: DB, id: string) {
  const [row] = await selectMatches(db).where(eq(match.id, id)).limit(1)
  if (!row) throw notFound("Match")
  return { ...row.match, homeTeam: row.home, awayTeam: row.away }
}

async function logEvent(db: DB, matchId: string, type: string, userId: string, teamId?: string | null, data?: unknown) {
  await db.insert(matchEvent).values({ id: newId(), matchId, type, userId, teamId: teamId ?? null, data: data ?? null })
}

/** Which side of the match (home/away) the user can act for, if any. */
async function sideFor(db: DB, m: Match, userId: string): Promise<"home" | "away" | null> {
  if (await canManageTeam(db, m.homeTeamId, userId)) return "home"
  if (m.awayTeamId && (await canManageTeam(db, m.awayTeamId, userId))) return "away"
  return null
}

function assertStatus(m: Match, allowed: Match["status"][], action: string) {
  if (!allowed.includes(m.status)) throw conflict(`Can't ${action} a match that is ${m.status}`)
}

const kickoff = z.coerce.date().refine((d) => d.getTime() > Date.now() - 60_000, "Kick-off must be in the future")

const createInput = z
  .object({
    homeTeamId: z.string().min(1),
    // Leave empty to post an open match that any team can accept.
    awayTeamId: z.string().min(1).optional(),
    kickoffAt: kickoff,
    venue: z.string().trim().min(2).max(120),
    format: z.enum(MATCH_FORMATS).default("11-a-side"),
    durationMinutes: z.number().int().min(10).max(180).default(90),
    notes: z.string().trim().max(500).optional(),
    tournamentId: z.string().optional(),
  })
  .refine((v) => v.homeTeamId !== v.awayTeamId, { message: "A team can't play itself", path: ["awayTeamId"] })

export const matches = new Hono<AppEnv>()

// ---------------------------------------------------------------------------
// Read
// ---------------------------------------------------------------------------

matches.get(
  "/",
  zValidator(
    "query",
    z.object({
      teamId: z.string().optional(),
      status: z
        .string()
        .optional()
        .transform((s) => s?.split(",").filter((x): x is Match["status"] => (MATCH_STATUSES as readonly string[]).includes(x))),
      mine: z.enum(["true", "false"]).optional(),
      from: z.coerce.date().optional(),
      to: z.coerce.date().optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    }),
  ),
  async (c) => {
    const q = c.req.valid("query")
    const db = getDb(c.env.DB)
    const filters: SQL[] = []

    if (q.teamId) filters.push(or(eq(match.homeTeamId, q.teamId), eq(match.awayTeamId, q.teamId))!)
    if (q.status?.length) filters.push(inArray(match.status, q.status))
    if (q.from) filters.push(gte(match.kickoffAt, q.from))
    if (q.to) filters.push(lte(match.kickoffAt, q.to))
    if (q.mine === "true") {
      if (!c.var.user) return c.json({ error: "Please sign in" }, 401)
      const myTeams = db.select({ id: teamMember.teamId }).from(teamMember).where(eq(teamMember.userId, c.var.user.id))
      filters.push(or(inArray(match.homeTeamId, myTeams), inArray(match.awayTeamId, myTeams))!)
    }

    const where = filters.length ? and(...filters) : undefined
    const upcoming = !q.status || q.status.every((s) => ["open", "pending", "scheduled", "live"].includes(s))
    const rows = await selectMatches(db)
      .where(where)
      .orderBy(upcoming ? asc(match.kickoffAt) : desc(match.kickoffAt))
      .limit(q.limit)
      .offset((q.page - 1) * q.limit)
    const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(match).where(where)

    return c.json({
      data: rows.map((r) => ({ ...r.match, homeTeam: r.home, awayTeam: r.away })),
      pagination: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) },
    })
  },
)

// Open matches looking for an opponent
matches.get("/open", async (c) => {
  const db = getDb(c.env.DB)
  const rows = await selectMatches(db)
    .where(and(eq(match.status, "open"), gte(match.kickoffAt, new Date())))
    .orderBy(asc(match.kickoffAt))
    .limit(50)
  return c.json({ data: rows.map((r) => ({ ...r.match, homeTeam: r.home, awayTeam: r.away })) })
})

matches.get("/:id", async (c) => {
  const db = getDb(c.env.DB)
  const m = await loadMatch(db, c.req.param("id"))
  const events = await db.query.matchEvent.findMany({
    where: eq(matchEvent.matchId, m.id),
    orderBy: asc(matchEvent.createdAt),
  })
  const squads = await squadsFor(db, [m.homeTeamId, ...(m.awayTeamId ? [m.awayTeamId] : [])])
  return c.json({
    data: {
      ...m,
      events,
      lineups: { home: squads[m.homeTeamId] ?? [], away: m.awayTeamId ? (squads[m.awayTeamId] ?? []) : [] },
    },
  })
})

// ---------------------------------------------------------------------------
// Create: challenge a team, or post an open match
// ---------------------------------------------------------------------------

matches.post("/", requireUser, zValidator("json", createInput), async (c) => {
  const input = c.req.valid("json")
  const db = getDb(c.env.DB)
  const userId = c.var.user!.id

  if (!(await canManageTeam(db, input.homeTeamId, userId)))
    throw forbidden("Only a captain or manager of the home team can create this match")
  if (input.awayTeamId && !(await db.query.team.findFirst({ where: eq(team.id, input.awayTeamId) })))
    throw notFound("Opponent team")

  const id = newId()
  await db.insert(match).values({
    id,
    ...input,
    awayTeamId: input.awayTeamId ?? null,
    status: input.awayTeamId ? "pending" : "open",
    awaitingTeamId: input.awayTeamId ?? null,
    createdBy: userId,
  })
  await logEvent(db, id, "created", userId, input.homeTeamId, { awayTeamId: input.awayTeamId ?? null })
  return c.json({ data: await loadMatch(db, id) }, 201)
})

// ---------------------------------------------------------------------------
// Lifecycle actions
// ---------------------------------------------------------------------------

// Accept a challenge / reschedule proposal, or take an open match.
matches.post(
  "/:id/accept",
  requireUser,
  zValidator("json", z.object({ teamId: z.string().optional() }).default({})),
  async (c) => {
    const db = getDb(c.env.DB)
    const userId = c.var.user!.id
    const m = await loadMatch(db, c.req.param("id"))
    assertStatus(m, ["open", "pending"], "accept")

    if (m.status === "open") {
      const teamId = c.req.valid("json").teamId
      if (!teamId) throw badRequest("Pick which of your teams is taking this match (teamId)")
      if (teamId === m.homeTeamId) throw badRequest("A team can't play itself")
      if (!(await canManageTeam(db, teamId, userId))) throw forbidden("You must manage the team accepting the match")
      // Guard against two teams grabbing the same open match at once.
      const res = await db
        .update(match)
        .set({ awayTeamId: teamId, status: "scheduled", awaitingTeamId: null, updatedAt: new Date() })
        .where(and(eq(match.id, m.id), eq(match.status, "open")))
        .returning({ id: match.id })
      if (!res.length) throw conflict("Another team already took this match")
      await logEvent(db, m.id, "accepted", userId, teamId)
    } else {
      if (!m.awaitingTeamId || !(await canManageTeam(db, m.awaitingTeamId, userId)))
        throw forbidden("Waiting for the other team to respond")
      await db
        .update(match)
        .set({ status: "scheduled", awaitingTeamId: null, updatedAt: new Date() })
        .where(eq(match.id, m.id))
      await logEvent(db, m.id, "accepted", userId, m.awaitingTeamId)
    }
    return c.json({ data: await loadMatch(db, m.id) })
  },
)

matches.post(
  "/:id/decline",
  requireUser,
  zValidator("json", z.object({ reason: z.string().max(300).optional() }).default({})),
  async (c) => {
    const db = getDb(c.env.DB)
    const userId = c.var.user!.id
    const m = await loadMatch(db, c.req.param("id"))
    assertStatus(m, ["pending"], "decline")
    if (!m.awaitingTeamId || !(await canManageTeam(db, m.awaitingTeamId, userId))) throw forbidden()
    await db
      .update(match)
      .set({ status: "declined", awaitingTeamId: null, updatedAt: new Date() })
      .where(eq(match.id, m.id))
    await logEvent(db, m.id, "declined", userId, m.awaitingTeamId, c.req.valid("json"))
    return c.json({ data: await loadMatch(db, m.id) })
  },
)

// Propose a new time/venue. The other team then has to accept it.
matches.post(
  "/:id/reschedule",
  requireUser,
  zValidator(
    "json",
    z
      .object({ kickoffAt: kickoff.optional(), venue: z.string().trim().min(2).max(120).optional(), notes: z.string().max(500).optional() })
      .refine((v) => v.kickoffAt || v.venue, "Provide a new kickoffAt or venue"),
  ),
  async (c) => {
    const db = getDb(c.env.DB)
    const userId = c.var.user!.id
    const m = await loadMatch(db, c.req.param("id"))
    assertStatus(m, ["open", "pending", "scheduled"], "reschedule")
    const side = await sideFor(db, m, userId)
    if (!side) throw forbidden()

    const input = c.req.valid("json")
    const other = side === "home" ? m.awayTeamId : m.homeTeamId
    await db
      .update(match)
      .set({
        ...input,
        // open matches stay open; otherwise the other side must agree again
        status: m.status === "open" ? "open" : "pending",
        awaitingTeamId: m.status === "open" ? null : other,
        updatedAt: new Date(),
      })
      .where(eq(match.id, m.id))
    await logEvent(db, m.id, "rescheduled", userId, side === "home" ? m.homeTeamId : m.awayTeamId, input)
    return c.json({ data: await loadMatch(db, m.id) })
  },
)

matches.post(
  "/:id/cancel",
  requireUser,
  zValidator("json", z.object({ reason: z.string().max(300).optional() }).default({})),
  async (c) => {
    const db = getDb(c.env.DB)
    const userId = c.var.user!.id
    const m = await loadMatch(db, c.req.param("id"))
    assertStatus(m, ["open", "pending", "scheduled"], "cancel")
    const side = await sideFor(db, m, userId)
    if (!side) throw forbidden()
    await db
      .update(match)
      .set({ status: "cancelled", awaitingTeamId: null, updatedAt: new Date() })
      .where(eq(match.id, m.id))
    await logEvent(db, m.id, "cancelled", userId, side === "home" ? m.homeTeamId : m.awayTeamId, c.req.valid("json"))
    return c.json({ data: await loadMatch(db, m.id) })
  },
)

// Kick off (allowed from 1 hour before the scheduled time)
matches.post("/:id/start", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const userId = c.var.user!.id
  const m = await loadMatch(db, c.req.param("id"))
  assertStatus(m, ["scheduled"], "start")
  const side = await sideFor(db, m, userId)
  if (!side) throw forbidden()
  if (Date.now() < m.kickoffAt.getTime() - 60 * 60 * 1000) throw conflict("Too early — you can start up to 1 hour before kick-off")
  await db
    .update(match)
    .set({ status: "live", startedAt: new Date(), homeScore: 0, awayScore: 0, updatedAt: new Date() })
    .where(eq(match.id, m.id))
  await logEvent(db, m.id, "started", userId, side === "home" ? m.homeTeamId : m.awayTeamId)
  return c.json({ data: await loadMatch(db, m.id) })
})

// Each team reports the final score. Matching reports complete the match and
// update both teams' records; different reports mark it disputed.
matches.post(
  "/:id/result",
  requireUser,
  zValidator(
    "json",
    z.object({
      homeScore: z.number().int().min(0).max(99),
      awayScore: z.number().int().min(0).max(99),
      // If you manage both teams, say which one you are reporting for.
      teamId: z.string().optional(),
    }),
  ),
  async (c) => {
    const db = getDb(c.env.DB)
    const userId = c.var.user!.id
    const m = await loadMatch(db, c.req.param("id"))
    assertStatus(m, ["scheduled", "live", "disputed"], "report a result for")
    if (m.status === "scheduled" && Date.now() < m.kickoffAt.getTime()) throw conflict("The match hasn't kicked off yet")
    const { homeScore, awayScore, teamId: asTeam } = c.req.valid("json")
    let side = await sideFor(db, m, userId)
    if (asTeam && m.awayTeamId === asTeam && (await canManageTeam(db, asTeam, userId))) side = "away"
    if (!side) throw forbidden()

    const report =
      side === "home"
        ? { homeReportHome: homeScore, homeReportAway: awayScore }
        : { awayReportHome: homeScore, awayReportAway: awayScore }
    const next = { ...m, ...report }
    const bothIn = next.homeReportHome != null && next.awayReportHome != null
    const agree = bothIn && next.homeReportHome === next.awayReportHome && next.homeReportAway === next.awayReportAway

    const teamId = side === "home" ? m.homeTeamId : m.awayTeamId
    await logEvent(db, m.id, "score_reported", userId, teamId, { homeScore, awayScore })

    if (agree) {
      const now = new Date()
      const h = homeScore
      const a = awayScore
      const record = (gf: number, ga: number) => ({
        wins: sql`${team.wins} + ${gf > ga ? 1 : 0}`,
        draws: sql`${team.draws} + ${gf === ga ? 1 : 0}`,
        losses: sql`${team.losses} + ${gf < ga ? 1 : 0}`,
        goalsFor: sql`${team.goalsFor} + ${gf}`,
        goalsAgainst: sql`${team.goalsAgainst} + ${ga}`,
        updatedAt: now,
      })
      await db.batch([
        db
          .update(match)
          .set({ ...report, status: "completed", homeScore: h, awayScore: a, completedAt: now, updatedAt: now })
          .where(eq(match.id, m.id)),
        db.update(team).set(record(h, a)).where(eq(team.id, m.homeTeamId)),
        db.update(team).set(record(a, h)).where(eq(team.id, m.awayTeamId!)),
        db.insert(matchEvent).values({ id: newId(), matchId: m.id, type: "completed", userId, teamId, data: { homeScore: h, awayScore: a } }),
      ])
    } else {
      await db
        .update(match)
        .set({ ...report, status: bothIn ? "disputed" : m.status, updatedAt: new Date() })
        .where(eq(match.id, m.id))
      if (bothIn) await logEvent(db, m.id, "disputed", userId, teamId)
    }
    return c.json({ data: await loadMatch(db, m.id) })
  },
)
