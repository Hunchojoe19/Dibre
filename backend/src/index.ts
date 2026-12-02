import { Hono } from "hono"
import { cors } from "hono/cors"
import { HTTPException } from "hono/http-exception"
import { logger } from "hono/logger"
import { zValidator } from "@hono/zod-validator"
import { eq } from "drizzle-orm"
import { z, ZodError } from "zod"
import { allowedOrigins, isDev, isLocalOrigin, matchesPattern, originPatterns } from "./auth"
import { user } from "./db/schema"
import { getDb } from "./lib/db"
import type { AppEnv } from "./env"
import { loadSession, requireUser } from "./lib/session"
import { contact } from "./routes/contact"
import { grassroots } from "./routes/grassroots"
import { matches } from "./routes/matches"
import { media } from "./routes/media"
import { teams } from "./routes/teams"
import { tournaments } from "./routes/tournaments"

const app = new Hono<AppEnv>()

app.use(logger())
app.use("*", async (c, next) =>
  cors({
    origin: (o) => {
      if (allowedOrigins(c.env).includes(o)) return o
      // e.g. Vercel preview deployments listed as "https://dibre-*.vercel.app"
      if (originPatterns(c.env).some((p) => matchesPattern(o, p))) return o
      // During local development accept the web app on any localhost port
      if (isDev(c.env) && isLocalOrigin(o)) return o
      return null
    },
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    maxAge: 600,
  })(c, next),
)

app.get("/", (c) => c.json({ name: "Dibre API", status: "ok" }))
// Public uploaded files (team logos) — before auth so images load without a session
app.route("/media", media)
app.get("/health", (c) => c.json({ ok: true, time: new Date().toISOString() }))

app.use("*", loadSession)

// Current user (created on first call after a Firebase sign-in)
app.get("/me", requireUser, (c) => c.json({ user: c.var.user }))

// Update profile (e.g. the name chosen on the sign-up form)
app.patch("/me", requireUser, zValidator("json", z.object({ name: z.string().trim().min(2).max(60) })), async (c) => {
  const db = getDb(c.env.DB)
  const { name } = c.req.valid("json")
  await db.update(user).set({ name, updatedAt: new Date() }).where(eq(user.id, c.var.user!.id))
  return c.json({ user: { ...c.var.user!, name } })
})
app.route("/teams", teams)
app.route("/matches", matches)
app.route("/tournaments", tournaments)
app.route("/grassroots", grassroots)
app.route("/contact", contact)

app.notFound((c) => c.json({ error: "Not found" }, 404))
app.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status)
  if (err instanceof ZodError) return c.json({ error: "Invalid input", issues: err.issues }, 400)
  console.error(err)
  return c.json({ error: "Internal server error" }, 500)
})

export default app
