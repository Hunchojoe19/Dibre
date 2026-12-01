import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { bearer } from "better-auth/plugins"
import { drizzle } from "drizzle-orm/d1"
import * as schema from "./db/schema"
import type { Bindings } from "./env"

const origin = (value?: string) => {
  if (!value) return ""
  try {
    return new URL(value).origin
  } catch {
    return ""
  }
}

export const isDev = (env: Bindings) => env.NODE_ENV === "development"

/** Any localhost / 127.0.0.1 port, used only in local development. */
export const isLocalOrigin = (o: string) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)

/** CORS_ORIGIN, FRONTEND_URL and BETTER_AUTH_URL, minus any wildcard patterns. */
export function allowedOrigins(env: Bindings): string[] {
  return Array.from(
    new Set(
      [...(env.CORS_ORIGIN ?? "").split(","), env.FRONTEND_URL, env.BETTER_AUTH_URL]
        .map((o) => o?.trim() ?? "")
        .filter((o) => o && !o.includes("*"))
        .map((o) => origin(o))
        .filter(Boolean),
    ),
  )
}

/**
 * Wildcard entries from CORS_ORIGIN, e.g. "https://dibre-*.vercel.app" for
 * Vercel preview deployments. `*` matches one DNS label part (no dots).
 */
export function originPatterns(env: Bindings): string[] {
  return (env.CORS_ORIGIN ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter((o) => o.includes("*"))
}

export function matchesPattern(o: string, pattern: string) {
  const re = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[a-z0-9-]+")}$`, "i")
  return re.test(o)
}

export function createAuth(env: Bindings) {
  const db = drizzle(env.DB, { schema })
  const isLocalHttp = env.BETTER_AUTH_URL?.startsWith("http://")
  const google =
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, prompt: "select_account" as const }
      : undefined

  return betterAuth({
    appName: "Dibre",
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/auth",
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    trustedOrigins: isDev(env)
      ? [...allowedOrigins(env), ...originPatterns(env), "http://localhost:*", "http://127.0.0.1:*"]
      : [...allowedOrigins(env), ...originPatterns(env)],
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    socialProviders: google ? { google } : {},
    account: {
      // Signing in with Google using an email that already registered with a
      // password links both methods to one Dibre account.
      accountLinking: { enabled: true, trustedProviders: ["google"] },
    },
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "user", input: false },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    advanced: {
      cookiePrefix: "dibre",
      useSecureCookies: !isLocalHttp,
      // Share the session cookie between dibre.app and api.dibre.app so the
      // Next.js middleware can see it.
      crossSubDomainCookies: env.COOKIE_DOMAIN ? { enabled: true, domain: env.COOKIE_DOMAIN } : undefined,
      defaultCookieAttributes: { sameSite: "lax", secure: !isLocalHttp },
    },
    plugins: [bearer()],
  })
}

export type Auth = ReturnType<typeof createAuth>
