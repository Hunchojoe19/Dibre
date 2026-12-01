import type { Auth } from "./auth"

export type Bindings = {
  DB: D1Database
  MEDIA: R2Bucket
  NODE_ENV: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_SECRET: string
  FRONTEND_URL: string
  CORS_ORIGIN: string
  COOKIE_DOMAIN?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
}

export type SessionUser = Auth["$Infer"]["Session"]["user"]

export type AppEnv = {
  Bindings: Bindings
  Variables: {
    auth: Auth
    user: SessionUser | null
  }
}
