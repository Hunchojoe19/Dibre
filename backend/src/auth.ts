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

/** CORS_ORIGIN and FRONTEND_URL, minus any wildcard patterns. */
export function allowedOrigins(env: Bindings): string[] {
  return Array.from(
    new Set(
      [...(env.CORS_ORIGIN ?? "").split(","), env.FRONTEND_URL]
        .map((o) => o?.trim() ?? "")
        .filter((o) => o && !o.includes("*"))
        .map((o) => origin(o))
        .filter(Boolean),
    ),
  )
}

/**
 * Wildcard entries from CORS_ORIGIN, e.g. "https://dibre-*.vercel.app" for
 * Vercel preview deployments. `*` matches letters, digits and dashes (no dots).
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
