import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

/**
 * Dibre API (Cloudflare Worker in /backend).
 * Locally it defaults to port 8787 on the same host you opened the site on, so
 * localhost and 127.0.0.1 both work without extra setup.
 */
export function apiUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL
  if (fromEnv) return fromEnv.replace(/\/$/, "")
  if (typeof window !== "undefined") return `${window.location.protocol}//${window.location.hostname}:8787`
  return "http://localhost:8787"
}

export const API_URL = apiUrl()

const storedToken = () => (typeof window !== "undefined" ? localStorage.getItem("auth_token") || "" : "")

export const authClient = createAuthClient({
  baseURL: API_URL,
  basePath: "/auth",
  plugins: [inferAdditionalFields({ user: { role: { type: "string", required: false } } })],
  fetchOptions: {
    credentials: "include",
    // Also send the session token as a Bearer header, so sign-in keeps working
    // even if the browser blocks the API's cookie.
    auth: { type: "Bearer", token: storedToken },
  },
})
