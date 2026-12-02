import { zValidator } from "@hono/zod-validator"
import { and, desc, eq, inArray, like, or, sql } from "drizzle-orm"
import { Hono } from "hono"
import { z } from "zod"
import {
  contactRequest,
  PARTNER_TYPES,
  partner,
  POSITIONS,
  SKILL_TAGS,
  shortlist,
  STRONG_FOOT,
  TALENT_VISIBILITY,
  talentClip,
  talentProfile,
  team,
  teamMember,
  user,
} from "../db/schema"
import type { AppEnv } from "../env"
import { type DB, getDb } from "../lib/db"
import { badRequest, conflict, forbidden, newId, notFound } from "../lib/http"
import { requireUser } from "../lib/session"
import { CLIP_MAX_BYTES, CLIP_TYPES, keyFromUrl, mediaUrl, sniffVideo } from "./media"

/** Grassroots is 18+ for now; under-18s need guardian approval, which isn't built yet. */
export const MIN_AGE = 18

export function ageFrom(dob: string, now = new Date()) {
  const d = new Date(`${dob}T00:00:00Z`)
  let age = now.getUTCFullYear() - d.getUTCFullYear()
  const m = now.getUTCMonth() - d.getUTCMonth()
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--
  return age
}

type Profile = typeof talentProfile.$inferSelect
type Clip = typeof talentClip.$inferSelect

const publicProfile = (p: Profile, clips: Clip[], extra: Record<string, unknown> = {}) => {
  const { dateOfBirth, ...rest } = p
  return { ...rest, age: ageFrom(dateOfBirth), clips, clipCount: clips.length, ...extra }
}

async function clipsFor(db: DB, userIds: string[]) {
  if (!userIds.length) return {} as Record<string, Clip[]>
  const rows = await db.select().from(talentClip).where(inArray(talentClip.userId, userIds)).orderBy(desc(talentClip.createdAt))
  const out: Record<string, Clip[]> = {}
  for (const r of rows) (out[r.userId] ??= []).push(r)
  return out
}

/** Partner accounts the user owns. */
async function myPartners(db: DB, userId: string) {
  return db.select().from(partner).where(eq(partner.ownerId, userId)).orderBy(partner.createdAt)
}

async function ownedPartner(db: DB, partnerId: string, userId: string) {
  const p = await db.query.partner.findFirst({ where: eq(partner.id, partnerId) })
  if (!p) throw notFound("Partner account")
  if (p.ownerId !== userId) throw forbidden("That partner account isn't yours")
  return p
}

/** Can this viewer see this profile? */
function canSee(p: Profile, viewerId: string | undefined, viewerIsPartner: boolean) {
  if (p.userId === viewerId) return true
  if (p.visibility === "public") return true
  if (p.visibility === "partners") return viewerIsPartner
  return false
}

const profileInput = z.object({
  displayName: z.string().trim().min(2).max(60),
  position: z.enum(POSITIONS),
  secondaryPosition: z.enum(POSITIONS).nullable().optional(),
  strongFoot: z.enum(STRONG_FOOT).default("right"),
  heightCm: z.number().int().min(120).max(230).nullable().optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  city: z.string().trim().max(60).nullable().optional(),
  bio: z.string().trim().max(600).nullable().optional(),
  skills: z.array(z.enum(SKILL_TAGS)).max(6).default([]),
  visibility: z.enum(TALENT_VISIBILITY).default("public"),
})

export const grassroots = new Hono<AppEnv>()

// ---------------------------------------------------------------------------
// The signed-in player's own talent profile
// ---------------------------------------------------------------------------

grassroots.get("/me", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const me = c.var.user!.id
  const profile = await db.query.talentProfile.findFirst({ where: eq(talentProfile.userId, me) })
  const clips = profile ? ((await clipsFor(db, [me]))[me] ?? []) : []
  const [{ n: shortlistedBy }] = await db.select({ n: sql<number>`count(*)` }).from(shortlist).where(eq(shortlist.talentUserId, me))
  const requests = profile
    ? await db
        .select({ request: contactRequest, partner: { id: partner.id, name: partner.name, type: partner.type, city: partner.city, status: partner.status } })
        .from(contactRequest)
        .innerJoin(partner, eq(partner.id, contactRequest.partnerId))
        .where(eq(contactRequest.talentUserId, me))
        .orderBy(desc(contactRequest.createdAt))
    : []
  return c.json({
    data: {
      profile: profile ? publicProfile(profile, clips, { dateOfBirth: profile.dateOfBirth }) : null,
      stats: { shortlistedBy: Number(shortlistedBy), views: clips.reduce((a, x) => a + x.views, 0), pendingRequests: requests.filter((r) => r.request.status === "pending").length },
      requests: requests.map((r) => ({ ...r.request, partner: r.partner })),
      partners: await myPartners(db, me),
      minAge: MIN_AGE,
    },
  })
})

grassroots.put("/me/profile", requireUser, zValidator("json", profileInput), async (c) => {
  const db = getDb(c.env.DB)
  const input = c.req.valid("json")
  const age = ageFrom(input.dateOfBirth)
  if (Number.isNaN(age) || age > 60) throw badRequest("Check your date of birth")
  if (age < MIN_AGE)
    throw badRequest(`Grassroots is open to players aged ${MIN_AGE}+ for now. Profiles for younger players, approved by a parent or guardian, are coming soon.`)
  const me = c.var.user!.id
  const values = { ...input, userId: me, updatedAt: new Date() }
  await db.insert(talentProfile).values(values).onConflictDoUpdate({ target: talentProfile.userId, set: values })
  const profile = (await db.query.talentProfile.findFirst({ where: eq(talentProfile.userId, me) }))!
  return c.json({ data: publicProfile(profile, (await clipsFor(db, [me]))[me] ?? [], { dateOfBirth: profile.dateOfBirth }) })
})

// Upload a skill clip: multipart/form-data with file, title, skill. MP4/WEBM/MOV up to 60 MB.
grassroots.post("/me/clips", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const me = c.var.user!.id
  if (!(await db.query.talentProfile.findFirst({ where: eq(talentProfile.userId, me) }))) throw badRequest("Create your talent profile first")
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(talentClip).where(eq(talentClip.userId, me))
  if (Number(n) >= 12) throw conflict("You can have up to 12 clips — delete one to add another")

  const form = await c.req.formData().catch(() => null)
  const file = form?.get("file")
  const title = String(form?.get("title") ?? "").trim()
  const skill = String(form?.get("skill") ?? "")
  if (!file || typeof file === "string") throw badRequest("Attach a video in the 'file' field")
  if (title.length < 2 || title.length > 80) throw badRequest("Give the clip a title (2–80 characters)")
  if (!(SKILL_TAGS as readonly string[]).includes(skill)) throw badRequest("Pick a skill for this clip")
  if (file.size > CLIP_MAX_BYTES) throw badRequest("Clips must be 60 MB or smaller — trim it to the best 30–60 seconds")

  const bytes = new Uint8Array(await file.arrayBuffer())
  const type = sniffVideo(bytes)
  if (!type || !CLIP_TYPES[type]) throw badRequest("Clips must be MP4, MOV or WEBM videos")

  const id = newId()
  const key = `talent/${me}/${id}.${CLIP_TYPES[type]}`
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: type } })
  await db.insert(talentClip).values({ id, userId: me, title, skill, videoUrl: mediaUrl(c.req.url, key), contentType: type, sizeBytes: file.size })
  return c.json({ data: await db.query.talentClip.findFirst({ where: eq(talentClip.id, id) }) }, 201)
})

grassroots.delete("/me/clips/:id", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const clip = await db.query.talentClip.findFirst({ where: eq(talentClip.id, c.req.param("id")) })
  if (!clip || clip.userId !== c.var.user!.id) throw notFound("Clip")
  await db.delete(talentClip).where(eq(talentClip.id, clip.id))
  const key = keyFromUrl(clip.videoUrl)
  if (key) await c.env.MEDIA.delete(key)
  return c.json({ success: true })
})

grassroots.post("/me/requests/:id/:decision{accept|decline}", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const { id, decision } = c.req.param()
  const r = await db.query.contactRequest.findFirst({ where: eq(contactRequest.id, id) })
  if (!r || r.talentUserId !== c.var.user!.id) throw notFound("Request")
  if (r.status !== "pending") throw conflict(`You already ${r.status} this request`)
  await db
    .update(contactRequest)
    .set({ status: decision === "accept" ? "accepted" : "declined", respondedAt: new Date() })
    .where(eq(contactRequest.id, id))
  return c.json({ data: { status: decision === "accept" ? "accepted" : "declined" } })
})

// ---------------------------------------------------------------------------
// Discover talent
// ---------------------------------------------------------------------------

grassroots.get(
  "/talent",
  zValidator(
    "query",
    z.object({
      q: z.string().optional(),
      position: z.enum(POSITIONS).optional(),
      skill: z.enum(SKILL_TAGS).optional(),
      city: z.string().optional(),
      minAge: z.coerce.number().int().optional(),
      maxAge: z.coerce.number().int().optional(),
      partnerId: z.string().optional(), // to mark which players this partner has shortlisted
    }),
  ),
  async (c) => {
    const db = getDb(c.env.DB)
    const q = c.req.valid("query")
    const viewer = c.var.user?.id
    const viewerPartners = viewer ? await myPartners(db, viewer) : []
    const isPartner = viewerPartners.length > 0

    const filters = [inArray(talentProfile.visibility, isPartner ? ["public", "partners"] : ["public"])]
    if (q.position) filters.push(or(eq(talentProfile.position, q.position), eq(talentProfile.secondaryPosition, q.position))!)
    if (q.city) filters.push(like(talentProfile.city, `%${q.city}%`))
    if (q.q) filters.push(or(like(talentProfile.displayName, `%${q.q}%`), like(talentProfile.bio, `%${q.q}%`))!)
    if (q.skill) filters.push(sql`exists (select 1 from json_each(${talentProfile.skills}) where value = ${q.skill})`)

    let rows = await db.select().from(talentProfile).where(and(...filters)).orderBy(desc(talentProfile.updatedAt)).limit(60)
    rows = rows.filter((p) => {
      const a = ageFrom(p.dateOfBirth)
      return (q.minAge == null || a >= q.minAge) && (q.maxAge == null || a <= q.maxAge)
    })
    const clips = await clipsFor(db, rows.map((r) => r.userId))

    let shortlisted = new Set<string>()
    if (q.partnerId && viewerPartners.some((p) => p.id === q.partnerId)) {
      const s = await db.select({ id: shortlist.talentUserId }).from(shortlist).where(eq(shortlist.partnerId, q.partnerId))
      shortlisted = new Set(s.map((x) => x.id))
    }
    return c.json({
      data: rows.map((p) => publicProfile(p, (clips[p.userId] ?? []).slice(0, 3), { shortlisted: shortlisted.has(p.userId) })),
    })
  },
)

grassroots.get("/talent/:userId", zValidator("query", z.object({ partnerId: z.string().optional() })), async (c) => {
  const db = getDb(c.env.DB)
  const userId = c.req.param("userId")
  const viewer = c.var.user?.id
  const viewerPartners = viewer ? await myPartners(db, viewer) : []
  const p = await db.query.talentProfile.findFirst({ where: eq(talentProfile.userId, userId) })
  if (!p || !canSee(p, viewer, viewerPartners.length > 0)) throw notFound("Player")

  const clips = (await clipsFor(db, [userId]))[userId] ?? []
  // Their Dibre football record: teams they're part of (as staff or listed player)
  const teams = await db
    .select({ id: team.id, name: team.name, shortName: team.shortName, logoUrl: team.logoUrl, primaryColor: team.primaryColor, wins: team.wins, draws: team.draws, losses: team.losses, role: teamMember.role })
    .from(teamMember)
    .innerJoin(team, eq(team.id, teamMember.teamId))
    .where(eq(teamMember.userId, userId))
  const [{ n: shortlistedBy }] = await db.select({ n: sql<number>`count(*)` }).from(shortlist).where(eq(shortlist.talentUserId, userId))

  // Relationship with the viewing partner account
  let relation: Record<string, unknown> | null = null
  const partnerId = c.req.valid("query").partnerId
  const vp = viewerPartners.find((x) => x.id === partnerId)
  if (vp) {
    const s = await db.query.shortlist.findFirst({ where: and(eq(shortlist.partnerId, vp.id), eq(shortlist.talentUserId, userId)) })
    const req = await db.query.contactRequest.findFirst({
      where: and(eq(contactRequest.partnerId, vp.id), eq(contactRequest.talentUserId, userId)),
      orderBy: desc(contactRequest.createdAt),
    })
    let email: string | null = null
    if (req?.status === "accepted") email = (await db.query.user.findFirst({ where: eq(user.id, userId), columns: { email: true } }))?.email ?? null
    relation = { partnerId: vp.id, partnerStatus: vp.status, shortlisted: !!s, note: s?.note ?? null, request: req ? { id: req.id, status: req.status, createdAt: req.createdAt } : null, email }
  }
  return c.json({ data: { ...publicProfile(p, clips), teams, shortlistedBy: Number(shortlistedBy), isMe: viewer === userId, relation } })
})

grassroots.post("/clips/:id/view", async (c) => {
  const db = getDb(c.env.DB)
  await db
    .update(talentClip)
    .set({ views: sql`${talentClip.views} + 1` })
    .where(eq(talentClip.id, c.req.param("id")))
  return c.json({ success: true })
})

// ---------------------------------------------------------------------------
// Partner accounts (clubs, academies, scouts, agencies, brands)
// ---------------------------------------------------------------------------

const partnerInput = z.object({
  name: z.string().trim().min(2).max(80),
  type: z.enum(PARTNER_TYPES),
  city: z.string().trim().max(60).nullable().optional(),
  website: z.string().trim().url().max(200).nullable().optional().or(z.literal("").transform(() => null)),
  about: z.string().trim().max(600).nullable().optional(),
})

grassroots.get("/partners/mine", requireUser, async (c) => {
  return c.json({ data: await myPartners(getDb(c.env.DB), c.var.user!.id) })
})

grassroots.post("/partners", requireUser, zValidator("json", partnerInput), async (c) => {
  const db = getDb(c.env.DB)
  const me = c.var.user!.id
  if ((await myPartners(db, me)).length >= 3) throw conflict("You can run up to 3 partner accounts")
  const id = newId()
  // Partners are reviewed before they can contact players. Local development skips the review.
  const autoVerify = c.env.NODE_ENV === "development"
  await db.insert(partner).values({ id, ownerId: me, ...c.req.valid("json"), status: autoVerify ? "verified" : "pending", verifiedAt: autoVerify ? new Date() : null })
  return c.json({ data: await db.query.partner.findFirst({ where: eq(partner.id, id) }) }, 201)
})

grassroots.patch("/partners/:id", requireUser, zValidator("json", partnerInput.partial()), async (c) => {
  const db = getDb(c.env.DB)
  const p = await ownedPartner(db, c.req.param("id"), c.var.user!.id)
  await db
    .update(partner)
    .set({ ...c.req.valid("json"), updatedAt: new Date() })
    .where(eq(partner.id, p.id))
  return c.json({ data: await db.query.partner.findFirst({ where: eq(partner.id, p.id) }) })
})

// Partner dashboard data: shortlist + contact requests
grassroots.get("/partners/:id", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const p = await ownedPartner(db, c.req.param("id"), c.var.user!.id)
  const list = await db
    .select({ s: shortlist, profile: talentProfile })
    .from(shortlist)
    .innerJoin(talentProfile, eq(talentProfile.userId, shortlist.talentUserId))
    .where(eq(shortlist.partnerId, p.id))
    .orderBy(desc(shortlist.createdAt))
  const reqs = await db
    .select({ r: contactRequest, profile: talentProfile, email: user.email })
    .from(contactRequest)
    .innerJoin(talentProfile, eq(talentProfile.userId, contactRequest.talentUserId))
    .innerJoin(user, eq(user.id, contactRequest.talentUserId))
    .where(eq(contactRequest.partnerId, p.id))
    .orderBy(desc(contactRequest.createdAt))
  const clips = await clipsFor(db, [...new Set([...list.map((x) => x.profile.userId), ...reqs.map((x) => x.profile.userId)])])
  return c.json({
    data: {
      ...p,
      shortlist: list.map((x) => ({ note: x.s.note, addedAt: x.s.createdAt, talent: publicProfile(x.profile, (clips[x.profile.userId] ?? []).slice(0, 1)) })),
      requests: reqs.map((x) => ({
        ...x.r,
        talent: publicProfile(x.profile, (clips[x.profile.userId] ?? []).slice(0, 1)),
        email: x.r.status === "accepted" ? x.email : null,
      })),
    },
  })
})

grassroots.post(
  "/partners/:id/shortlist",
  requireUser,
  zValidator("json", z.object({ talentUserId: z.string(), note: z.string().trim().max(300).optional() })),
  async (c) => {
    const db = getDb(c.env.DB)
    const p = await ownedPartner(db, c.req.param("id"), c.var.user!.id)
    const { talentUserId, note } = c.req.valid("json")
    const profile = await db.query.talentProfile.findFirst({ where: eq(talentProfile.userId, talentUserId) })
    if (!profile || !canSee(profile, c.var.user!.id, true)) throw notFound("Player")
    await db
      .insert(shortlist)
      .values({ partnerId: p.id, talentUserId, note: note ?? null })
      .onConflictDoUpdate({ target: [shortlist.partnerId, shortlist.talentUserId], set: { note: note ?? null } })
    return c.json({ success: true }, 201)
  },
)

grassroots.delete("/partners/:id/shortlist/:talentUserId", requireUser, async (c) => {
  const db = getDb(c.env.DB)
  const p = await ownedPartner(db, c.req.param("id"), c.var.user!.id)
  await db.delete(shortlist).where(and(eq(shortlist.partnerId, p.id), eq(shortlist.talentUserId, c.req.param("talentUserId"))))
  return c.json({ success: true })
})

// Ask a player for their contact details. Only verified partners; the player accepts or declines.
grassroots.post(
  "/partners/:id/contact",
  requireUser,
  zValidator("json", z.object({ talentUserId: z.string(), message: z.string().trim().min(10).max(600) })),
  async (c) => {
    const db = getDb(c.env.DB)
    const p = await ownedPartner(db, c.req.param("id"), c.var.user!.id)
    if (p.status !== "verified") throw forbidden("Your partner account is waiting for verification — you can shortlist players meanwhile")
    const { talentUserId, message } = c.req.valid("json")
    if (talentUserId === c.var.user!.id) throw badRequest("That's your own profile")
    const profile = await db.query.talentProfile.findFirst({ where: eq(talentProfile.userId, talentUserId) })
    if (!profile || !canSee(profile, c.var.user!.id, true)) throw notFound("Player")
    const open = await db.query.contactRequest.findFirst({
      where: and(eq(contactRequest.partnerId, p.id), eq(contactRequest.talentUserId, talentUserId), inArray(contactRequest.status, ["pending", "accepted"])),
    })
    if (open) throw conflict(open.status === "pending" ? "You've already asked — waiting for the player" : "The player already shared their contact")
    const id = newId()
    await db.insert(contactRequest).values({ id, partnerId: p.id, talentUserId, message })
    return c.json({ data: { id, status: "pending" } }, 201)
  },
)

// Admin review of partner accounts
grassroots.post(
  "/partners/:id/review",
  requireUser,
  zValidator("json", z.object({ status: z.enum(["verified", "rejected", "pending"]) })),
  async (c) => {
    if (c.var.user!.role !== "admin") throw forbidden("Admins only")
    const db = getDb(c.env.DB)
    const { status } = c.req.valid("json")
    await db
      .update(partner)
      .set({ status, verifiedAt: status === "verified" ? new Date() : null, updatedAt: new Date() })
      .where(eq(partner.id, c.req.param("id")))
    return c.json({ data: await db.query.partner.findFirst({ where: eq(partner.id, c.req.param("id")) }) })
  },
)
