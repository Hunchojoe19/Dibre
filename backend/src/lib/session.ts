import { eq } from "drizzle-orm"
import { createMiddleware } from "hono/factory"
import { HTTPException } from "hono/http-exception"
import { user } from "../db/schema"
import type { AppEnv } from "../env"
import { getDb } from "./db"
import { type FirebaseClaims, TokenError, verifyFirebaseToken } from "./firebase"

const isDev = (env: AppEnv["Bindings"]) => env.NODE_ENV === "development"

/** Display name for a new user: Firebase name, else the part of the email before @. */
const displayName = (c: FirebaseClaims) => c.name?.trim() || c.email?.split("@")[0] || "Player"

/**
 * Find (or create) the Dibre user for a verified Firebase token.
 * - Known Firebase uid → that user.
 * - Otherwise an existing row with the same email is linked, but only when
 *   Firebase has verified the email (Google sign-ins always are). The seeded
 *   demo accounts (@dibre.local) are the one exception, so they can be claimed
 *   by creating them in Firebase.
 * - Otherwise a new user is created.
 */
async function upsertUser(env: AppEnv["Bindings"], claims: FirebaseClaims) {
  const db = getDb(env.DB)
  const now = new Date()
  const email = claims.email?.toLowerCase()

  let row = await db.query.user.findFirst({ where: eq(user.firebaseUid, claims.sub) })

  if (!row && email) {
    const byEmail = await db.query.user.findFirst({ where: eq(user.email, email) })
    if (byEmail && !byEmail.firebaseUid) {
      const canLink = claims.email_verified === true || email.endsWith("@dibre.local")
      if (!canLink) throw new HTTPException(409, { message: "Verify your email address to link it to your existing Dibre account" })
      await db.update(user).set({ firebaseUid: claims.sub, lastSeenAt: now }).where(eq(user.id, byEmail.id))
      row = { ...byEmail, firebaseUid: claims.sub }
    } else if (byEmail) {
      throw new HTTPException(409, { message: "That email is already used by another Dibre account" })
    }
  }

  if (!row) {
    if (!email) throw new HTTPException(400, { message: "Your sign-in method didn't share an email address" })
    const created = {
      id: claims.sub,
      firebaseUid: claims.sub,
      name: displayName(claims),
      email,
      emailVerified: claims.email_verified === true,
      image: claims.picture ?? null,
      lastSeenAt: now,
    }
    await db.insert(user).values(created).onConflictDoNothing()
    row = (await db.query.user.findFirst({ where: eq(user.firebaseUid, claims.sub) }))!
    return row
  }

  // Keep profile fields fresh (cheap: at most once every 10 minutes, or when something changed)
  const verified = claims.email_verified === true
  const changed = (verified && !row.emailVerified) || (claims.picture && claims.picture !== row.image)
  const stale = !row.lastSeenAt || now.getTime() - row.lastSeenAt.getTime() > 10 * 60 * 1000
  if (changed || stale) {
    await db
      .update(user)
      .set({ emailVerified: row.emailVerified || verified, image: claims.picture ?? row.image, lastSeenAt: now, updatedAt: now })
      .where(eq(user.id, row.id))
  }
  return row
}

/** Reads `Authorization: Bearer <Firebase ID token>` and puts the Dibre user on c.var.user. */
export const loadSession = createMiddleware<AppEnv>(async (c, next) => {
  const header = c.req.header("authorization") ?? ""
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : ""
  c.set("user", null)
  if (token) {
    try {
      const claims = await verifyFirebaseToken(token, c.env.FIREBASE_PROJECT_ID, {
        emulator: isDev(c.env) && !!c.env.FIREBASE_AUTH_EMULATOR,
      })
      const u = await upsertUser(c.env, claims)
      c.set("user", { id: u.id, name: u.name, email: u.email, image: u.image, role: u.role, emailVerified: u.emailVerified })
    } catch (e) {
      if (e instanceof HTTPException) throw e
      if (e instanceof TokenError) {
        // An expired/invalid token is treated as signed out; the app refreshes and retries.
        c.set("authError", e.message)
        if (isDev(c.env)) console.warn(`[auth] Firebase token rejected: ${e.message}`)
      } else {
        // Drizzle wraps D1 errors ("Failed query: …"); the real reason is in `cause`
        const cause = e instanceof Error && e.cause instanceof Error ? ` — ${e.cause.message}` : ""
        const msg = (e instanceof Error ? e.message : String(e)) + cause
        console.error("[auth] sign-in failed:", msg)
        // Most common local cause: new migrations not applied yet (e.g. the firebase_uid column)
        if (/no such (column|table)/i.test(msg))
          throw new HTTPException(500, {
            message: "The API's database is out of date. In backend/, run `npm run db:migrate:local`, then restart `npm run dev`.",
          })
        throw new HTTPException(500, { message: "Sign-in failed on the server. Check the API terminal for details." })
      }
    }
  }
  await next()
})

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.var.user) {
    const why = isDev(c.env) && c.var.authError ? ` (token rejected: ${c.var.authError})` : ""
    throw new HTTPException(401, { message: `Please sign in${why}` })
  }
  await next()
})
