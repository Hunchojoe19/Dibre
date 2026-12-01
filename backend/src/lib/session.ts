import { createMiddleware } from "hono/factory"
import { HTTPException } from "hono/http-exception"
import type { AppEnv } from "../env"

/** Loads the Better Auth session (cookie or `Authorization: Bearer`) onto c.var.user. */
export const loadSession = createMiddleware<AppEnv>(async (c, next) => {
  const session = await c.var.auth.api.getSession({ headers: c.req.raw.headers })
  c.set("user", session?.user ?? null)
  await next()
})

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.var.user) throw new HTTPException(401, { message: "Please sign in" })
  await next()
})
