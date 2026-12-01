export type Bindings = {
  DB: D1Database
  MEDIA: R2Bucket
  NODE_ENV: string
  /** Firebase project ID — ID tokens must be issued for this project. */
  FIREBASE_PROJECT_ID: string
  /** Local development only: accept tokens from the Firebase Auth emulator. */
  FIREBASE_AUTH_EMULATOR?: string
  FRONTEND_URL: string
  CORS_ORIGIN: string
}

export interface SessionUser {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  emailVerified: boolean
}

export type AppEnv = {
  Bindings: Bindings
  Variables: {
    user: SessionUser | null
    /** Why a Bearer token was rejected (shown in the 401 during local development). */
    authError?: string
  }
}
