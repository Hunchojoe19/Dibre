import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

/** Dibre API (Cloudflare Worker in /backend). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787").replace(/\/$/, "")

export const authClient = createAuthClient({
  baseURL: API_URL,
  basePath: "/auth",
  plugins: [inferAdditionalFields({ user: { role: { type: "string", required: false } } })],
  fetchOptions: { credentials: "include" },
})
