import { zValidator } from "@hono/zod-validator"
import { and, desc, eq, gte, sql } from "drizzle-orm"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { z } from "zod"
import { CONTACT_TOPICS, contactMessage } from "../db/schema"
import type { AppEnv } from "../env"
import { getDb } from "../lib/db"
import { forbidden, newId } from "../lib/http"
import { requireUser } from "../lib/session"

export const contact = new Hono<AppEnv>()

// Public: send a message from the Contact page
contact.post(
  "/",
  zValidator(
    "json",
    z.object({
      name: z.string().trim().min(2).max(80),
      email: z.string().trim().email().max(120),
      topic: z.enum(CONTACT_TOPICS).default("general"),
      message: z.string().trim().min(10).max(3000),
      website: z.string().optional(), // honeypot: real people leave this empty
    }),
  ),
  async (c) => {
    const { website, ...input } = c.req.valid("json")
    if (website) return c.json({ success: true }) // quietly drop bots
    const db = getDb(c.env.DB)
    // Basic flood protection: max 5 messages per email per hour
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)` })
      .from(contactMessage)
      .where(and(eq(contactMessage.email, input.email.toLowerCase()), gte(contactMessage.createdAt, new Date(Date.now() - 3600_000))))
    if (Number(n) >= 5) throw new HTTPException(429, { message: "You've sent a few messages already — we'll get back to you soon." })
    await db.insert(contactMessage).values({ id: newId(), ...input, email: input.email.toLowerCase(), userId: c.var.user?.id ?? null })
    return c.json({ success: true }, 201)
  },
)

// Admin: read messages
contact.get("/", requireUser, async (c) => {
  if (c.var.user!.role !== "admin") throw forbidden("Admins only")
  const db = getDb(c.env.DB)
  return c.json({ data: await db.select().from(contactMessage).orderBy(desc(contactMessage.createdAt)).limit(200) })
})
