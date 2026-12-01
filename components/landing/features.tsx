"use client"

import { useRef } from "react"
import { motion, useMotionTemplate, useMotionValue } from "framer-motion"
import { Bell, CalendarDays, LineChart, Radio, Trophy, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { Reveal, SectionLabel } from "./reveal"

function SpotlightCard({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const bg = useMotionTemplate`radial-gradient(380px circle at ${x}px ${y}px, rgba(198,244,50,0.18), transparent 70%)`
  return (
    <motion.div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set(e.clientX - r.left)
        y.set(e.clientY - r.top)
      }}
      onMouseLeave={() => {
        x.set(-200)
        y.set(-200)
      }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={{ y: -6 }}
      className={cn("group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-white", className)}
    >
      <motion.div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: bg }} />
      <div className="relative">{children}</div>
    </motion.div>
  )
}

function Icon({ icon: I }: { icon: typeof Trophy }) {
  return (
    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/10 text-lime ring-1 ring-lime/20 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
      <I className="h-6 w-6" />
    </div>
  )
}

function MiniTable() {
  const rows = [
    ["Lekki Lions", 12, "+9"],
    ["Festac Falcons", 10, "+6"],
    ["Yaba Hawks", 7, "+1"],
    ["Ikeja United", 4, "-3"],
  ]
  return (
    <div className="mt-6 space-y-2">
      {rows.map(([t, p, gd], i) => (
        <motion.div
          key={t as string}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + i * 0.1 }}
          className={cn("flex items-center justify-between rounded-xl px-4 py-2.5 text-sm", i === 0 ? "bg-lime text-pitch-night font-semibold" : "bg-white/5 text-white/80")}
        >
          <span className="flex items-center gap-3">
            <span className="w-4 text-xs opacity-60">{i + 1}</span>
            {t}
          </span>
          <span className="flex gap-6 font-mono text-xs">
            <span>{gd}</span>
            <span className="w-6 text-right font-bold">{p}</span>
          </span>
        </motion.div>
      ))}
    </div>
  )
}

function Bars() {
  const h = [40, 65, 30, 80, 55, 95, 70]
  return (
    <div className="mt-6 flex h-24 items-end gap-2">
      {h.map((v, i) => (
        <motion.span
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${v}%` }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 + i * 0.08, type: "spring", stiffness: 120 }}
          className={cn("flex-1 rounded-t-md", i === 5 ? "bg-lime" : "bg-white/15")}
        />
      ))}
    </div>
  )
}

export function Features() {
  return (
    <section id="features" className="noise relative scroll-mt-24 overflow-hidden bg-pitch-night py-24 text-white md:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-turf/20 blur-[140px]" />
      <div className="mx-auto max-w-6xl relative px-4 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <SectionLabel dark>Features</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              Everything your league needs. <span className="text-white/40">Nothing it doesn&apos;t.</span>
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          <SpotlightCard className="md:col-span-2 md:row-span-2">
            <Icon icon={Trophy} />
            <h3 className="font-display text-2xl font-bold">Tournaments & league tables</h3>
            <p className="mt-2 max-w-md text-white/60">
              Run leagues, cups or custom formats. Results flow straight into the table — points, goal difference and
              form, always current.
            </p>
            <MiniTable />
          </SpotlightCard>
          <SpotlightCard>
            <Icon icon={Users} />
            <h3 className="font-display text-xl font-bold">Teams & rosters</h3>
            <p className="mt-2 text-white/60">Captains, managers and players with the right permissions for each.</p>
          </SpotlightCard>
          <SpotlightCard>
            <Icon icon={CalendarDays} />
            <h3 className="font-display text-xl font-bold">Match challenges</h3>
            <p className="mt-2 text-white/60">Challenge a team or post an open match. Reschedule with one tap.</p>
          </SpotlightCard>
          <SpotlightCard>
            <Icon icon={Radio} />
            <h3 className="font-display text-xl font-bold">Live scores</h3>
            <p className="mt-2 text-white/60">Kick off from your phone and keep everyone updated in real time.</p>
          </SpotlightCard>
          <SpotlightCard>
            <Icon icon={Bell} />
            <h3 className="font-display text-xl font-bold">Smart reminders</h3>
            <p className="mt-2 text-white/60">Both teams know when, where and who — before match day.</p>
          </SpotlightCard>
          <SpotlightCard>
            <Icon icon={LineChart} />
            <h3 className="font-display text-xl font-bold">Team stats</h3>
            <p className="mt-2 text-white/60">Wins, draws, losses and goals tracked for every team.</p>
            <Bars />
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
