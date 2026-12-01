"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Check, Clock3, MapPin, Send } from "lucide-react"
import { Reveal, SectionLabel } from "./reveal"

const timeline = [
  { icon: Send, label: "Lekki Lions sent a challenge", time: "Mon 10:02" },
  { icon: Clock3, label: "Yaba Hawks proposed Sun 4:00 PM", time: "Mon 18:40" },
  { icon: Check, label: "Lekki Lions accepted — match scheduled", time: "Mon 19:05" },
]

/** Scroll-driven "face-off": two team cards slide together into a VS. */
export function Matchup() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] })
  const left = useTransform(scrollYProgress, [0, 1], [-220, 0])
  const right = useTransform(scrollYProgress, [0, 1], [220, 0])
  const vsScale = useTransform(scrollYProgress, [0.6, 1], [0, 1])
  const vsRotate = useTransform(scrollYProgress, [0.6, 1], [-180, 0])

  return (
    <section ref={ref} className="relative overflow-hidden bg-gradient-to-b from-background to-lime-50/60 py-24 dark:to-background md:py-32">
      <div className="mx-auto max-w-6xl grid items-center gap-16 px-4 md:px-6 lg:grid-cols-2">
        <div>
          <Reveal>
            <SectionLabel>Match challenges</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              Two teams. One agreement. Locked in.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-4 text-lg text-muted-foreground">
              Every match on Dibre needs both teams to agree. Proposals, counter-proposals and confirmations live in one
              timeline, and the final score only counts when both captains confirm it.
            </p>
          </Reveal>
          <ul className="mt-8 space-y-3">
            {timeline.map((t, i) => (
              <motion.li
                key={t.label}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.15 }}
                className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pitch-night text-lime">
                  <t.icon className="h-4 w-4" />
                </span>
                <span className="flex-1 text-sm font-medium">{t.label}</span>
                <span className="text-xs text-muted-foreground">{t.time}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-center gap-4 py-10">
          <motion.div style={{ x: left }} className="w-44 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 p-6 text-white shadow-2xl sm:w-52">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 font-display text-lg font-extrabold">LKL</div>
            <p className="mt-6 font-display text-xl font-bold">Lekki Lions</p>
            <p className="text-sm text-white/80">W4 · D1 · L0</p>
          </motion.div>
          <motion.div
            style={{ scale: vsScale, rotate: vsRotate }}
            className="absolute z-10 flex h-20 w-20 items-center justify-center rounded-full bg-pitch-night font-display text-2xl font-extrabold text-lime shadow-[0_0_0_8px_rgba(198,244,50,0.25)]"
          >
            VS
          </motion.div>
          <motion.div style={{ x: right }} className="w-44 rounded-3xl bg-gradient-to-br from-sky-400 to-indigo-600 p-6 text-white shadow-2xl sm:w-52">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 font-display text-lg font-extrabold">YBH</div>
            <p className="mt-6 font-display text-xl font-bold">Yaba Hawks</p>
            <p className="text-sm text-white/80">W3 · D2 · L1</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="absolute -bottom-6 flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm shadow-lg"
          >
            <MapPin className="h-4 w-4 text-turf" /> Teslim Balogun · Sun 4:00 PM
          </motion.div>
        </div>
      </div>
    </section>
  )
}
