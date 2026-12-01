import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

/** Give up on API calls that take longer than this, instead of hanging forever. */
export const REQUEST_TIMEOUT_MS = 15_000

export const isLocalHost = (h: string) => h === "localhost" || h === "127.0.0.1"

/**
 * Dibre API (Cloudflare Worker in /backend), from NEXT_PUBLIC_API_URL.
 * Locally it defaults to port 8787 on the same host you opened the site on.
 * On a deployed site with no NEXT_PUBLIC_API_URL it returns "" (not configured).
 */
export function apiUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL
  if (fromEnv) return fromEnv.replace(/\/$/, "")
  if (typeof window !== "undefined") {
    return isLocalHost(window.location.hostname) ? `${window.location.protocol}//${window.location.hostname}:8787` : ""
  }
  return "http://localhost:8787"
}

export const apiConfigured = () => apiUrl() !== ""

export const API_MISSING_MESSAGE =
  "This site isn't connected to the Dibre API yet. Set NEXT_PUBLIC_API_URL in Vercel to your deployed backend and redeploy."

export const API_URL = apiUrl()

const storedToken = () => (typeof window !== "undefined" ? localStorage.getItem("auth_token") || "" : "")

export const authClient = createAuthClient({
  baseURL: API_URL || undefined,
  basePath: "/auth",
  plugins: [inferAdditionalFields({ user: { role: { type: "string", required: false } } })],
  fetchOptions: {
    credentials: "include",
    timeout: REQUEST_TIMEOUT_MS,
    // Also send the session token as a Bearer header, so sign-in keeps working
    // even if the browser blocks the API's cookie.
    auth: { type: "Bearer", token: storedToken },
  },
})
