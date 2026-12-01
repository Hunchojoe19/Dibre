"use client"

import { type FirebaseApp, getApps, initializeApp } from "firebase/app"
import { type Auth, browserLocalPersistence, connectAuthEmulator, getAuth, setPersistence } from "firebase/auth"

/**
 * Firebase web config — from Firebase console → Project settings → Your apps → Web app.
 * These values are public by design (every Firebase web app ships them to the browser).
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

/** Local development: point at the Firebase Auth emulator, e.g. "127.0.0.1:9099". */
const EMULATOR_HOST = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST

export const firebaseConfigured = () => !!(config.apiKey && config.authDomain && config.projectId)

export const FIREBASE_MISSING_MESSAGE =
  "Sign-in isn't set up yet: add the NEXT_PUBLIC_FIREBASE_* settings (see .env.example) and restart."

let app: FirebaseApp | null = null
let auth: Auth | null = null

/** The Firebase Auth instance (browser only), or null when Firebase isn't configured. */
export function firebaseAuth(): Auth | null {
  if (typeof window === "undefined" || !firebaseConfigured()) return null
  if (auth) return auth
  app = getApps()[0] ?? initializeApp(config)
  auth = getAuth(app)
  if (EMULATOR_HOST) connectAuthEmulator(auth, `http://${EMULATOR_HOST}`, { disableWarnings: true })
  setPersistence(auth, browserLocalPersistence).catch(() => {})
  return auth
}

/** A fresh Firebase ID token for the signed-in user (Firebase refreshes it automatically), or null. */
export async function getIdToken(forceRefresh = false): Promise<string | null> {
  const a = firebaseAuth()
  if (!a) return null
  await a.authStateReady()
  return a.currentUser ? a.currentUser.getIdToken(forceRefresh) : null
}

/** Friendly text for Firebase Auth error codes. */
export function firebaseErrorMessage(e: unknown, fallback = "Something went wrong. Please try again."): string {
  const code = (e as { code?: string })?.code ?? ""
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "Wrong email or password"
    case "auth/invalid-email":
      return "That email address doesn't look right"
    case "auth/email-already-in-use":
      return "An account with this email already exists — sign in instead"
    case "auth/weak-password":
      return "Password is too weak — use at least 8 characters"
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute and try again"
    case "auth/user-disabled":
      return "This account has been disabled"
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was closed before it finished"
    case "auth/account-exists-with-different-credential":
      return "This email already signs in another way — use email and password, then try Google again"
    case "auth/operation-not-allowed":
      return "This sign-in method isn't turned on in Firebase (Authentication → Sign-in method)"
    case "auth/unauthorized-domain":
      return "This website's domain isn't authorised in Firebase (Authentication → Settings → Authorised domains)"
    case "auth/invalid-action-code":
    case "auth/expired-action-code":
      return "This sign-in link has expired or was already used — request a new one"
    case "auth/missing-continue-uri":
    case "auth/invalid-continue-uri":
    case "auth/unauthorized-continue-uri":
      return "This website's domain isn't authorised in Firebase (Authentication → Settings → Authorised domains)"
    case "auth/network-request-failed":
      return "Network problem — check your connection and try again"
    case "auth/configuration-not-found":
    case "auth/invalid-api-key":
      return "Firebase isn't configured correctly — check the NEXT_PUBLIC_FIREBASE_* settings"
    default:
      return e instanceof Error && e.message && !code ? e.message : fallback
  }
}
