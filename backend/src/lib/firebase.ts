import { createRemoteJWKSet, decodeJwt, type JWTPayload, jwtVerify } from "jose"

/** Google's public keys for Firebase ID tokens (cached by jose between requests). */
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
  { cacheMaxAge: 6 * 60 * 60 * 1000, cooldownDuration: 30_000 },
)

export interface FirebaseClaims extends JWTPayload {
  sub: string
  email?: string
  email_verified?: boolean
  name?: string
  picture?: string
  firebase?: { sign_in_provider?: string }
}

export class TokenError extends Error {}

/**
 * Verify a Firebase Auth ID token (the `Authorization: Bearer …` the web app sends).
 * Checks Google's signature, issuer, audience (your Firebase project) and expiry.
 *
 * `emulator` (local development only): the Firebase Auth emulator issues unsigned
 * tokens, so only the claims are checked.
 */
export async function verifyFirebaseToken(token: string, projectId: string, opts: { emulator?: boolean } = {}): Promise<FirebaseClaims> {
  if (!projectId) throw new TokenError("FIREBASE_PROJECT_ID is not configured on the API")
  let payload: JWTPayload
  if (opts.emulator) {
    try {
      payload = decodeJwt(token)
    } catch {
      throw new TokenError("Malformed token")
    }
    const now = Math.floor(Date.now() / 1000)
    if (payload.iss !== `https://securetoken.google.com/${projectId}` || payload.aud !== projectId) throw new TokenError("Token is for another project")
    if (!payload.exp || payload.exp < now) throw new TokenError("Token expired")
  } else {
    try {
      ;({ payload } = await jwtVerify(token, JWKS, {
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
        algorithms: ["RS256"],
        clockTolerance: 30,
      }))
    } catch (e) {
      throw new TokenError(e instanceof Error ? e.message : "Invalid token")
    }
  }
  if (!payload.sub || typeof payload.sub !== "string") throw new TokenError("Token has no user")
  return payload as FirebaseClaims
}
