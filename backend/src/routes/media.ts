import { Hono } from "hono"
import type { AppEnv } from "../env"

export const LOGO_MAX_BYTES = 2 * 1024 * 1024
export const LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
}

/** Check the file's first bytes really match an allowed image type (don't trust the browser's label). */
export function sniffImage(bytes: Uint8Array): string | null {
  const b = (i: number) => bytes[i]
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "image/png"
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "image/jpeg"
  if (b(0) === 0x47 && b(1) === 0x49 && b(2) === 0x46) return "image/gif"
  if (b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50)
    return "image/webp"
  return null
}

/** Public URL for an object we store, e.g. https://api.dibre.app/media/teams/abc/123.webp */
export const mediaUrl = (requestUrl: string, key: string) => `${new URL(requestUrl).origin}/media/${key}`

/** The R2 key behind one of our media URLs (or null for external URLs). */
export function keyFromUrl(url: string | null | undefined) {
  if (!url) return null
  try {
    const { pathname } = new URL(url)
    return pathname.startsWith("/media/") ? decodeURIComponent(pathname.slice("/media/".length)) : null
  } catch {
    return null
  }
}

export const media = new Hono<AppEnv>()

// Serve uploaded files. Keys are unique per upload, so they can be cached forever.
media.get("/*", async (c) => {
  const key = decodeURIComponent(c.req.path.replace(/^\/media\//, ""))
  if (!key || key.includes("..")) return c.json({ error: "Not found" }, 404)
  const obj = await c.env.MEDIA.get(key)
  if (!obj) return c.json({ error: "Not found" }, 404)
  return new Response(obj.body, {
    headers: {
      "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
      "Cross-Origin-Resource-Policy": "cross-origin",
      ETag: obj.httpEtag,
    },
  })
})
