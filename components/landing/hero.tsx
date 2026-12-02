"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion"
import { ArrowRight, CalendarClock, CheckCircle2, MapPin, PlayCircle } from "lucide-react"
import { PitchLines } from "./pitch-lines"
import { fadeUp, stagger } from "./reveal"
import { useStartHref } from "@/lib/dibre-api"

const words = ["challenge", "schedule", "play", "win"]

function RotatingWord() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2200)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="relative inline-flex h-[1.1em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i]}
          initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          className="text-gradient-lime inline-block pb-1"
        >
          {words[i]}.
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function LiveScore() {
  const [score, setScore] = useState<[number, number]>([1, 1])
  const [minute, setMinute] = useState(67)
  useEffect(() => {
    const t = setInterval(() => {
      setMinute((m) => (m >= 90 ? 67 : m + 1))
    }, 900)
    const g = setInterval(() => setScore(([h, a]) => (h + a >= 4 ? [1, 1] : Math.random() > 0.5 ? [h + 1, a] : [h, a + 1])), 5200)
    return () => {
      clearInterval(t)
      clearInterval(g)
    }
  }, [])
  return (
    <div className="flex items-center gap-4">
      {score.map((s, idx) => (
        <span key={idx} className="relative inline-flex h-14 w-10 items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={s}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="font-display text-5xl font-extrabold"
            >
              {s}
            </motion.span>
          </AnimatePresence>
          {idx === 0 && <span className="absolute -right-3 text-3xl font-bold text-white/30">:</span>}
        </span>
      ))}
      <span className="ml-1 rounded-md bg-red-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-red-400">{minute}&apos;</span>
    </div>
  )
}

function TeamBadge({ code, from, to }: { code: string; from: string; to: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${from} ${to} font-display text-sm font-extrabold text-white shadow-lg`}>
        {code}
      </div>
    </div>
  )
}

/** Mock match card with mouse-tilt. */
function MatchCard() {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 15 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 15 })

  return (
    <motion.div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-white shadow-[0_40px_120px_-30px_rgba(198,244,50,0.35)] backdrop-blur-xl"
    >
      <div className="flex items-center justify-between text-xs text-white/60">
        <span className="inline-flex items-center gap-2 font-semibold uppercase tracking-widest">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
          </span>
          Live · 7-a-side
        </span>
        <span>Sunday League</span>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex flex-col items-center gap-2">
          <TeamBadge code="LKL" from="from-amber-400" to="to-orange-600" />
          <span className="text-sm font-semibold">Lekki Lions</span>
        </div>
        <LiveScore />
        <div className="flex flex-col items-center gap-2">
          <TeamBadge code="YBH" from="from-sky-400" to="to-indigo-600" />
          <span className="text-sm font-semibold">Yaba Hawks</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-white/70">
        <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3">
          <MapPin className="h-4 w-4 text-lime" /> Teslim Balogun
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3">
          <CalendarClock className="h-4 w-4 text-lime" /> Sun · 4:00 PM
        </div>
      </div>

      {/* floating notifications */}
      <motion.div
        initial={{ opacity: 0, x: 40, y: 10 }}
        animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
        transition={{ opacity: { delay: 1.2 }, x: { delay: 1.2, type: "spring" }, y: { delay: 1.8, duration: 4, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute -right-4 -top-8 flex items-center gap-2 rounded-2xl border border-white/10 bg-pitch-night/90 px-4 py-3 text-sm shadow-xl backdrop-blur md:-right-10"
      >
        <CheckCircle2 className="h-5 w-5 text-lime" />
        <span>
          <b>Yaba Hawks</b> accepted your challenge
        </span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 1.6 }, x: { delay: 1.6, type: "spring" }, y: { delay: 2.2, duration: 5, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute -bottom-8 -left-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white px-4 py-3 text-sm text-pitch-night shadow-xl md:-left-10"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime font-display text-xs font-extrabold">+3</span>
        <span className="font-semibold">Points added to the table</span>
      </motion.div>
    </motion.div>
  )
}

export function HeroSection() {
  const startHref = useStartHref("/teams/create")
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 160])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const pitchScale = useTransform(scrollYProgress, [0, 1], [1, 1.15])

  return (
    <section ref={ref} className="noise relative isolate min-h-[100svh] overflow-hidden bg-pitch-night pt-28 text-white">
      <motion.div style={{ scale: pitchScale }} className="absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <PitchLines className="absolute inset-0 h-full w-full opacity-70" />
      </motion.div>
      <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-[500px] w-[500px] rounded-full bg-lime/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-[500px] w-[500px] rounded-full bg-turf/30 blur-[140px]" />

      <motion.div style={{ y, opacity }} className="mx-auto max-w-6xl relative grid items-center gap-16 px-4 pb-24 md:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-32 lg:pt-10">
        <motion.div variants={stagger(0.12, 0.2)} initial="hidden" animate="show" className="max-w-2xl">
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-4 text-sm text-white/80 backdrop-blur">
              <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-bold text-pitch-night">NEW</span>
              Challenge any team to a match
            </span>
          </motion.div>

          <motion.h1 variants={fadeUp} className="mt-6 font-display text-5xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            Organise less.
            <br />
            <span className="text-white/90">Just </span>
            <RotatingWord />
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-6 max-w-xl text-lg text-white/65">
            Dibre is where grassroots football gets organised. Build your team, challenge rivals, agree on kick-off and
            venue, and keep every score and standing — without the WhatsApp chaos.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href={startHref}
              className="group relative inline-flex h-14 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-lime px-7 font-bold text-pitch-night shadow-[0_10px_40px_-10px_rgba(198,244,50,0.8)] transition-transform duration-300 hover:scale-[1.03]"
            >
              <span className="absolute inset-0 -translate-x-full bg-white/50 transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">Create your team — it&apos;s free</span>
              <ArrowRight className="relative h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/#how-it-works"
              className="group inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/15 px-7 font-semibold text-white transition-all duration-300 hover:border-white/40 hover:bg-white/5"
            >
              <PlayCircle className="h-5 w-5 text-lime transition-transform duration-300 group-hover:scale-110" />
              See how it works
            </Link>
          </motion.div>

          <motion.ul variants={fadeUp} className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55">
            {["Free to start", "Sign in with Google", "5-a-side to 11-a-side"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-lime" /> {t}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className="flex justify-center lg:justify-end"
        >
          <MatchCard />
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
      >
        <div className="flex h-10 w-6 justify-center rounded-full border border-white/25 pt-2">
          <motion.span animate={{ y: [0, 12, 0], opacity: [1, 0.2, 1] }} transition={{ duration: 1.8, repeat: Infinity }} className="h-2 w-1 rounded-full bg-lime" />
        </div>
      </motion.div>
    </section>
  )
}
