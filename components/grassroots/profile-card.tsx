"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Bookmark, BookmarkCheck, Film, MapPin, Play } from "lucide-react"
import { toast } from "sonner"
import { del, POSITION_LABEL, post, type TalentProfile } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const GRADIENTS = [
  ["#F59E0B", "#EA580C"],
  ["#3B82F6", "#4F46E5"],
  ["#10B981", "#0F766E"],
  ["#EC4899", "#9333EA"],
  ["#06B6D4", "#2563EB"],
  ["#84CC16", "#16A34A"],
]
export const gradientFor = (id: string) => GRADIENTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADIENTS.length]
export const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** Player card for the talent feed. Hover plays the first clip (muted). */
export function ProfileCard({
  p,
  index = 0,
  partnerId,
  onShortlistChange,
}: {
  p: TalentProfile
  index?: number
  partnerId?: string
  onShortlistChange?: (saved: boolean) => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [saved, setSaved] = useState(!!p.shortlisted)
  const [from, to] = gradientFor(p.userId)
  const clip = p.clips[0]

  async function toggle(e: React.MouseEvent) {
    e.preventDefault()
    if (!partnerId) return
    const next = !saved
    setSaved(next)
    try {
      if (next) await post(`/grassroots/partners/${partnerId}/shortlist`, { talentUserId: p.userId })
      else await del(`/grassroots/partners/${partnerId}/shortlist/${p.userId}`)
      toast.success(next ? `${p.displayName} added to your shortlist` : "Removed from shortlist")
      onShortlistChange?.(next)
    } catch (err) {
      setSaved(!next)
      toast.error(err instanceof Error ? err.message : "Couldn't update shortlist")
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04, duration: 0.45 }}>
      <Link
        href={`/grassroots/talent/${p.userId}`}
        onMouseEnter={() => video.current?.play().catch(() => {})}
        onMouseLeave={() => {
          if (video.current) {
            video.current.pause()
            video.current.currentTime = 0
          }
        }}
        className="group block overflow-hidden rounded-3xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="relative aspect-video overflow-hidden" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
          {clip ? (
            <video ref={video} src={`${clip.videoUrl}#t=0.5`} muted playsInline loop preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <>
              <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.06)_0,rgba(255,255,255,0.06)_24px,transparent_24px,transparent_48px)]" />
              <span className="absolute inset-0 flex items-center justify-center font-display text-5xl font-extrabold text-white/80">{initialsOf(p.displayName)}</span>
            </>
          )}
          {clip && (
            <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 backdrop-blur transition-opacity group-hover:opacity-0">
              <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
            </span>
          )}
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/50 px-2 py-0.5 text-[11px] font-semibold text-white">
            <Film className="h-3 w-3" /> {p.clipCount} {p.clipCount === 1 ? "clip" : "clips"}
          </span>
          {partnerId && (
            <button
              onClick={toggle}
              aria-label={saved ? "Remove from shortlist" : "Add to shortlist"}
              className={cn(
                "absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition-all hover:scale-110",
                saved ? "bg-lime text-pitch-night" : "bg-black/40 text-white",
              )}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            </button>
          )}
        </div>
        <div className="p-4">
          <p className="truncate font-display text-lg font-bold">{p.displayName}</p>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            {POSITION_LABEL[p.position] ?? p.position} · {p.age}
            {p.city && (
              <>
                {" "}
                · <MapPin className="h-3 w-3" /> {p.city}
              </>
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.skills.slice(0, 3).map((s) => (
              <span key={s} className="rounded-full bg-lime/20 px-2.5 py-0.5 text-[11px] font-semibold text-turf-600 dark:text-lime">
                {s}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
