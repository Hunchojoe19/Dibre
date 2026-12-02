"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { BadgeCheck, Eye, MapPin, Play, Star } from "lucide-react"
import { cn } from "@/lib/utils"

/** Illustrative talent profiles for the hero (not real players). */
export const SAMPLE_TALENT = [
  {
    name: "Tobi A.",
    initials: "TA",
    position: "Winger",
    age: 18,
    city: "Surulere",
    skill: "Dribbling",
    clip: "1v1 take-ons · 0:42",
    views: "2.4k",
    rating: 4.8,
    from: "#F59E0B",
    to: "#EA580C",
  },
  {
    name: "Chinedu O.",
    initials: "CO",
    position: "Striker",
    age: 19,
    city: "Yaba",
    skill: "Finishing",
    clip: "Weak-foot finishes · 1:05",
    views: "3.1k",
    rating: 4.9,
    from: "#3B82F6",
    to: "#4F46E5",
  },
  {
    name: "Musa B.",
    initials: "MB",
    position: "Goalkeeper",
    age: 18,
    city: "Ikeja",
    skill: "Shot-stopping",
    clip: "Reflex saves · 0:58",
    views: "1.7k",
    rating: 4.7,
    from: "#10B981",
    to: "#0F766E",
  },
  {
    name: "Ade K.",
    initials: "AK",
    position: "Midfielder",
    age: 20,
    city: "Lekki",
    skill: "Passing range",
    clip: "Switches of play · 0:37",
    views: "980",
    rating: 4.6,
    from: "#EC4899",
    to: "#9333EA",
  },
]

type Talent = (typeof SAMPLE_TALENT)[number]

export function TalentCard({ t, className, playing }: { t: Talent; className?: string; playing?: boolean }) {
  return (
    <div className={cn("w-72 overflow-hidden rounded-3xl border border-white/10 bg-pitch-night/90 text-white shadow-2xl backdrop-blur-xl", className)}>
      {/* "video" */}
      <div className="relative h-40 overflow-hidden" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.06)_0,rgba(255,255,255,0.06)_24px,transparent_24px,transparent_48px)]" />
        <svg viewBox="0 0 100 60" className="absolute inset-0 h-full w-full opacity-30" preserveAspectRatio="none" aria-hidden>
          <g fill="none" stroke="white" strokeWidth="0.6">
            <rect x="2" y="2" width="96" height="56" />
            <line x1="50" y1="2" x2="50" y2="58" />
            <circle cx="50" cy="30" r="9" />
          </g>
        </svg>
        <motion.span
          animate={playing ? { scale: [1, 1.12, 1] } : undefined}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 backdrop-blur"
        >
          <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
        </motion.span>
        <span className="absolute bottom-2 left-2 rounded-md bg-black/45 px-2 py-0.5 text-[11px] font-semibold">{t.clip}</span>
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/45 px-2 py-0.5 text-[11px]">
          <Eye className="h-3 w-3" /> {t.views}
        </span>
        {playing && (
          <motion.span
            className="absolute bottom-0 left-0 h-1 bg-lime"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 3.2, ease: "linear" }}
          />
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold" style={{ background: t.from }}>
            {t.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 font-semibold">
              {t.name} <BadgeCheck className="h-4 w-4 text-lime" />
            </p>
            <p className="flex items-center gap-1 text-xs text-white/55">
              {t.position} · {t.age} · <MapPin className="h-3 w-3" /> {t.city}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs font-bold">
            <Star className="h-3 w-3 fill-lime text-lime" /> {t.rating}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-pitch-night">{t.skill}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px]">Football</span>
        </div>
      </div>
    </div>
  )
}

/** Rotating deck of talent cards with a "scout shortlisted" toast. */
export function TalentDeck() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % SAMPLE_TALENT.length), 3400)
    return () => clearInterval(t)
  }, [])
  const order = [0, 1, 2].map((k) => SAMPLE_TALENT[(i + k) % SAMPLE_TALENT.length])

  return (
    <div className="relative h-[420px] w-full max-w-md">
      <AnimatePresence initial={false}>
        {order
          .map((t, k) => (
            <motion.div
              key={t.name}
              className="absolute left-1/2 top-6"
              style={{ zIndex: 10 - k }}
              initial={{ opacity: 0, x: "-50%", y: 60, scale: 0.85, rotate: 6 }}
              animate={{ opacity: k === 2 ? 0.5 : 1, x: `calc(-50% + ${k * 26}px)`, y: k * 18, scale: 1 - k * 0.06, rotate: k * 3 }}
              exit={{ opacity: 0, x: "-120%", rotate: -14, transition: { duration: 0.45 } }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
            >
              <TalentCard t={t} playing={k === 0} />
            </motion.div>
          ))
          .reverse()}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ delay: 1.2, duration: 0.35 }}
          className="absolute -bottom-2 right-0 z-20 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-pitch-night shadow-2xl md:-right-6"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime">
            <Star className="h-4 w-4" />
          </span>
          <span>
            <b>A verified scout</b> shortlisted {order[0].name.split(" ")[0]}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
