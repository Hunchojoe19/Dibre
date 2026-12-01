import { Hono } from "hono"
import { cors } from "hono/cors"
import { HTTPException } from "hono/http-exception"
import { logger } from "hono/logger"
import { ZodError } from "zod"
import { allowedOrigins, createAuth, isDev, isLocalOrigin, matchesPattern, originPatterns } from "./auth"
import type { AppEnv } from "./env"
import { loadSession, requireUser } from "./lib/session"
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
    exposeHeaders: ["set-auth-token"],
    maxAge: 600,
  })(c, next),
)

// One Better Auth instance per request (D1 binding lives on env)
app.use("*", async (c, next) => {
  c.set("auth", createAuth(c.env))
  await next()
})

app.get("/", (c) => c.json({ name: "Dibre API", status: "ok" }))
// Public uploaded files (team logos) — before auth so images load without a session
app.route("/media", media)
app.get("/health", (c) => c.json({ ok: true, time: new Date().toISOString() }))

// Better Auth: /auth/sign-up/email, /auth/sign-in/email, /auth/sign-in/social (Google),
// /auth/callback/google, /auth/get-session, /auth/sign-out, ...
app.on(["GET", "POST"], "/auth/*", (c) => c.var.auth.handler(c.req.raw))

app.use("*", loadSession)

app.get("/me", requireUser, (c) => c.json({ user: c.var.user }))
app.route("/teams", teams)
app.route("/matches", matches)
app.route("/tournaments", tournaments)

app.notFound((c) => c.json({ error: "Not found" }, 404))
app.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status)
  if (err instanceof ZodError) return c.json({ error: "Invalid input", issues: err.issues }, 400)
  console.error(err)
  return c.json({ error: "Internal server error" }, 500)
})

export default app
