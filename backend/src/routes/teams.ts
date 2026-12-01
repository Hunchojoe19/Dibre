import { zValidator } from "@hono/zod-validator"
import { and, asc, eq, inArray, like, sql } from "drizzle-orm"
import { Hono } from "hono"
import { z } from "zod"
import { player, POSITIONS, team, teamMember, TEAM_ROLES, user } from "../db/schema"
import type { AppEnv } from "../env"
import { type DB, getDb } from "../lib/db"
import { badRequest, conflict, forbidden, newId, notFound } from "../lib/http"
import { requireUser } from "../lib/session"
import { keyFromUrl, LOGO_MAX_BYTES, LOGO_TYPES, mediaUrl, sniffImage } from "./media"

/** Sort order for a squad list: goalkeepers → defenders → midfielders → forwards. */
const POSITION_ORDER = Object.fromEntries(POSITIONS.map((p, i) => [p, i]))

export async function squadsFor(db: DB, teamIds: string[]) {
  if (!teamIds.length) return {}
  const rows = await db.select().from(player).where(inArray(player.teamId, teamIds))
  rows.sort((a, b) => POSITION_ORDER[a.position] - POSITION_ORDER[b.position] || (a.jerseyNumber ?? 99) - (b.jerseyNumber ?? 99))
  const out: Record<string, typeof rows> = {}
  for (const r of rows) (out[r.teamId] ??= []).push(r)
  return out
}

const MANAGER_ROLES = ["captain", "manager"] as const

/** Role of a user in a team, or null if not a member. */
export async function teamRole(db: DB, teamId: string, userId: string) {
  const row = await db.query.teamMember.findFirst({
    where: and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)),
    columns: { role: true },
  })
  return row?.role ?? null
}

export async function canManageTeam(db: DB, teamId: string, userId: string) {
  const role = await teamRole(db, teamId, userId)
  return role !== null && (MANAGER_ROLES as readonly string[]).includes(role)
}

const teamInput = z.object({
  name: z.string().trim().min(2).max(60),
  shortName: z.string().trim().min(2).max(5).toUpperCase().optional(),
  city: z.string().trim().max(60).optional(),
  logoUrl: z.string().url().optional(),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
})

export const teams = new Hono<AppEnv>()

// List / search teams (public)
teams.get(
  "/",
  zValidator(
    "query",
    z.object({
      q: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    }),
  ),
  async (c) => {
    const { q, page, limit } = c.req.valid("query")
    const db = getDb(c.env.DB)
    const where = q ? like(team.name, `%${q}%`) : undefined
    const rows = await db
      .select()
      .from(team)
      .where(where)
      .orderBy(asc(team.name))
      .limit(limit)
      .offset((page - 1) * limit)
    const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(team).where(where)
    return c.json({ data: rows, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
  },
)

// Teams the signed-in user belongs to
teams.get("/mine", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const rows = await db
    .select({ team, role: teamMember.role })
    .from(teamMember)
    .innerJoin(team, eq(team.id, teamMember.teamId))
    .where(eq(teamMember.userId, c.var.user!.id))
  return c.json({ data: rows.map((r) => ({ ...r.team, myRole: r.role })) })
})

teams.get("/:id", async (c) => {
  const db = getDb(c.env.DB)
  const found = await db.query.team.findFirst({ where: eq(team.id, c.req.param("id")) })
  if (!found) throw notFound("Team")
  const members = await db
    .select({ id: user.id, name: user.name, image: user.image, role: teamMember.role, jerseyNumber: teamMember.jerseyNumber })
    .from(teamMember)
    .innerJoin(user, eq(user.id, teamMember.userId))
    .where(eq(teamMember.teamId, found.id))
  const squad = (await squadsFor(db, [found.id]))[found.id] ?? []
  return c.json({ data: { ...found, members, players: squad } })
})

teams.post("/", requireUser, zValidator("json", teamInput), async (c) => {
  const input = c.req.valid("json")
  const db = getDb(c.env.DB)
  const exists = await db.query.team.findFirst({ where: sql`lower(${team.name}) = lower(${input.name})` })
  if (exists) throw conflict("A team with that name already exists")

  const id = newId()
  const userId = c.var.user!.id
  await db.batch([
    db.insert(team).values({ id, ...input, ownerId: userId }),
    db.insert(teamMember).values({ teamId: id, userId, role: "captain" }),
  ])
  const created = await db.query.team.findFirst({ where: eq(team.id, id) })
  return c.json({ data: created }, 201)
})

teams.patch("/:id", requireUser, zValidator("json", teamInput.partial()), async (c) => {
  const db = getDb(c.env.DB)
  const id = c.req.param("id")
  if (!(await canManageTeam(db, id, c.var.user!.id))) throw forbidden()
  await db
    .update(team)
    .set({ ...c.req.valid("json"), updatedAt: new Date() })
    .where(eq(team.id, id))
  return c.json({ data: await db.query.team.findFirst({ where: eq(team.id, id) }) })
})

// Add a member by email (they must already have a Dibre account)
teams.post(
  "/:id/members",
  requireUser,
  zValidator(
    "json",
    z.object({
      email: z.string().email(),
      role: z.enum(TEAM_ROLES).default("player"),
      jerseyNumber: z.number().int().min(0).max(99).optional(),
    }),
  ),
  async (c) => {
    const db = getDb(c.env.DB)
    const teamId = c.req.param("id")
    if (!(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
    const { email, role, jerseyNumber } = c.req.valid("json")
    const member = await db.query.user.findFirst({ where: eq(user.email, email.toLowerCase()) })
    if (!member) throw badRequest("No Dibre account uses that email yet")
    if (await teamRole(db, teamId, member.id)) throw conflict("Already a member of this team")
    await db.insert(teamMember).values({ teamId, userId: member.id, role, jerseyNumber })
    return c.json({ data: { id: member.id, name: member.name, role, jerseyNumber } }, 201)
  },
)

teams.delete("/:id/members/:userId", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const { id: teamId, userId } = c.req.param()
  const me = c.var.user!.id
  // Managers can remove anyone except the owner; players can leave on their own.
  if (me !== userId && !(await canManageTeam(db, teamId, me))) throw forbidden()
  const t = await db.query.team.findFirst({ where: eq(team.id, teamId) })
  if (!t) throw notFound("Team")
  if (t.ownerId === userId) throw badRequest("The team owner can't be removed")
  await db.delete(teamMember).where(and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)))
  return c.json({ success: true })
})

// ---------------------------------------------------------------------------
// Squad (players + positions)
// ---------------------------------------------------------------------------

const playerInput = z.object({
  name: z.string().trim().min(2).max(60),
  position: z.enum(POSITIONS),
  jerseyNumber: z.number().int().min(0).max(99).nullable().optional(),
  photoUrl: z.string().url().optional(),
  isCaptain: z.boolean().optional(),
  isViceCaptain: z.boolean().optional(),
  userId: z.string().optional(),
})

teams.get("/:id/players", async (c) => {
  const db = getDb(c.env.DB)
  const id = c.req.param("id")
  return c.json({ data: (await squadsFor(db, [id]))[id] ?? [] })
})

teams.post("/:id/players", requireUser, zValidator("json", playerInput), async (c) => {
  const db = getDb(c.env.DB)
  const teamId = c.req.param("id")
  if (!(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
  const input = c.req.valid("json")
  if (input.jerseyNumber != null) {
    const taken = await db.query.player.findFirst({
      where: and(eq(player.teamId, teamId), eq(player.jerseyNumber, input.jerseyNumber)),
    })
    if (taken) throw conflict(`#${input.jerseyNumber} is already worn by ${taken.name}`)
  }
  const id = newId()
  if (input.isCaptain) {
    const prevCaptain = await db.query.player.findFirst({
      where: and(eq(player.teamId, teamId), eq(player.isCaptain, true)),
    })
    const insert = db.insert(player).values({ id, teamId, ...input, isCaptain: true, isViceCaptain: false })
    if (prevCaptain) {
      await db.batch([
        db.update(player).set({ isCaptain: false, isViceCaptain: false }).where(eq(player.teamId, teamId)),
        db.update(player).set({ isViceCaptain: true, updatedAt: new Date() }).where(eq(player.id, prevCaptain.id)),
        insert,
      ])
    } else {
      await insert
    }
  } else if (input.isViceCaptain) {
    await db.batch([
      db.update(player).set({ isViceCaptain: false }).where(eq(player.teamId, teamId)),
      db.insert(player).values({ id, teamId, ...input, isCaptain: false, isViceCaptain: true }),
    ])
  } else {
    await db.insert(player).values({ id, teamId, ...input })
  }
  return c.json({ data: await db.query.player.findFirst({ where: eq(player.id, id) }) }, 201)
})

teams.patch("/:id/players/:playerId", requireUser, zValidator("json", playerInput.partial()), async (c) => {
  const db = getDb(c.env.DB)
  const { id: teamId, playerId } = c.req.param()
  if (!(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
  const input = c.req.valid("json")
  const current = await db.query.player.findFirst({ where: and(eq(player.id, playerId), eq(player.teamId, teamId)) })
  if (!current) throw notFound("Player")
  if (input.jerseyNumber != null && input.jerseyNumber !== current.jerseyNumber) {
    const taken = await db.query.player.findFirst({
      where: and(eq(player.teamId, teamId), eq(player.jerseyNumber, input.jerseyNumber)),
    })
    if (taken && taken.id !== playerId) throw conflict(`#${input.jerseyNumber} is already worn by ${taken.name}`)
  }
  const now = new Date()
  if (input.isCaptain && !current.isCaptain) {
    // Only one captain per team: handing over the armband moves the previous captain to vice captain.
    const prevCaptain = await db.query.player.findFirst({
      where: and(eq(player.teamId, teamId), eq(player.isCaptain, true)),
    })
    const update = db
      .update(player)
      .set({ ...input, isCaptain: true, isViceCaptain: false, updatedAt: now })
      .where(and(eq(player.id, playerId), eq(player.teamId, teamId)))
    if (prevCaptain && prevCaptain.id !== playerId) {
      await db.batch([
        db.update(player).set({ isCaptain: false, isViceCaptain: false }).where(eq(player.teamId, teamId)),
        db.update(player).set({ isViceCaptain: true, updatedAt: now }).where(eq(player.id, prevCaptain.id)),
        update,
      ])
    } else {
      await update
    }
  } else if (input.isViceCaptain && !current.isViceCaptain) {
    // Only one vice captain per team.
    const update = db
      .update(player)
      .set({ ...input, isCaptain: false, isViceCaptain: true, updatedAt: now })
      .where(and(eq(player.id, playerId), eq(player.teamId, teamId)))
    await db.batch([db.update(player).set({ isViceCaptain: false }).where(eq(player.teamId, teamId)), update])
  } else {
    const patchData = input.isCaptain ? { ...input, isViceCaptain: false, updatedAt: now } : { ...input, updatedAt: now }
    await db
      .update(player)
      .set(patchData)
      .where(and(eq(player.id, playerId), eq(player.teamId, teamId)))
  }
  const updated = await db.query.player.findFirst({ where: eq(player.id, playerId) })
  if (!updated) throw notFound("Player")
  return c.json({ data: updated })
})

teams.delete("/:id/players/:playerId", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const { id: teamId, playerId } = c.req.param()
  if (!(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
  await db.delete(player).where(and(eq(player.id, playerId), eq(player.teamId, teamId)))
  return c.json({ success: true })
})

// ---------------------------------------------------------------------------
// Team logo upload (multipart/form-data, field "file"). PNG, JPG, WEBP or GIF up to 2 MB.
// ---------------------------------------------------------------------------

teams.post("/:id/logo", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const teamId = c.req.param("id")
  if (!(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
  const current = await db.query.team.findFirst({ where: eq(team.id, teamId) })
  if (!current) throw notFound("Team")

  const form = await c.req.formData().catch(() => null)
  const file = form?.get("file")
  if (!file || typeof file === "string") throw badRequest("Attach an image in the 'file' field")
  if (file.size > LOGO_MAX_BYTES) throw badRequest("Logo must be 2 MB or smaller")
  const bytes = new Uint8Array(await file.arrayBuffer())
  const type = sniffImage(bytes)
  if (!type || !LOGO_TYPES[type]) throw badRequest("Logo must be a PNG, JPG, WEBP or GIF image")

  const key = `teams/${teamId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${LOGO_TYPES[type]}`
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: type } })
  const logoUrl = mediaUrl(c.req.url, key)
  await db.update(team).set({ logoUrl, updatedAt: new Date() }).where(eq(team.id, teamId))

  const oldKey = keyFromUrl(current.logoUrl)
  if (oldKey) await c.env.MEDIA.delete(oldKey)
  return c.json({ data: { logoUrl } }, 201)
})

// Back to the generated crest
teams.delete("/:id/logo", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const teamId = c.req.param("id")
  if (!(await canManageTeam(db, teamId, c.var.user!.id))) throw forbidden()
  const current = await db.query.team.findFirst({ where: eq(team.id, teamId) })
  if (!current) throw notFound("Team")
  await db.update(team).set({ logoUrl: null, updatedAt: new Date() }).where(eq(team.id, teamId))
  const oldKey = keyFromUrl(current.logoUrl)
  if (oldKey) await c.env.MEDIA.delete(oldKey)
  return c.json({ success: true })
})
