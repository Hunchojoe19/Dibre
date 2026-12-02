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

  // Videos need byte ranges (seeking, and Safari won't play without them)
  const range = parseRange(c.req.header("range"))
  const obj = await c.env.MEDIA.get(key, range ? { range } : undefined)
  if (!obj) return c.json({ error: "Not found" }, 404)

  const headers: Record<string, string> = {
    "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "Accept-Ranges": "bytes",
    ETag: obj.httpEtag,
  }
  if (range && "range" in obj && obj.range) {
    const r = obj.range as { offset?: number; length?: number; suffix?: number }
    const start = r.suffix != null ? obj.size - r.suffix : (r.offset ?? 0)
    const length = r.suffix != null ? r.suffix : (r.length ?? obj.size - start)
    headers["Content-Range"] = `bytes ${start}-${start + length - 1}/${obj.size}`
    headers["Content-Length"] = String(length)
    return new Response(obj.body, { status: 206, headers })
  }
  headers["Content-Length"] = String(obj.size)
  return new Response(obj.body, { headers })
})

/** Parse a single "bytes=start-end" Range header into an R2 range. */
function parseRange(h?: string): R2Range | undefined {
  const m = h?.match(/^bytes=(\d*)-(\d*)$/)
  if (!m) return undefined
  const [, a, b] = m
  if (a === "" && b) return { suffix: Number(b) }
  if (a !== "" && b) return { offset: Number(a), length: Number(b) - Number(a) + 1 }
  if (a !== "") return { offset: Number(a) }
  return undefined
}

/** Allowed skill-clip uploads. */
export const CLIP_MAX_BYTES = 60 * 1024 * 1024
export const CLIP_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" }

/** Light check that the bytes really are a video container (MP4/MOV or WebM). */
export function sniffVideo(bytes: Uint8Array): string | null {
  const s = (o: number, n: number) => String.fromCharCode(...bytes.slice(o, o + n))
  if (s(4, 4) === "ftyp") return s(8, 2) === "qt" ? "video/quicktime" : "video/mp4"
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return "video/webm"
  return null
}
