"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Handshake, ShieldPlus, Swords, Trophy } from "lucide-react"
import { Reveal, SectionLabel } from "./reveal"

const steps = [
  {
    icon: ShieldPlus,
    title: "Build your team",
    body: "Create a team in seconds, pick your colours and add players by email. Captains and managers run the show.",
  },
  {
    icon: Swords,
    title: "Throw down a challenge",
    body: "Challenge a specific team or post an open match — pick the format, kick-off time and pitch.",
  },
  {
    icon: Handshake,
    title: "Agree the details",
    body: "They accept, decline or suggest a new time. Every change needs both teams on board — no more mix-ups.",
  },
  {
    icon: Trophy,
    title: "Play & record",
    body: "Kick off, then both teams confirm the final score. Records, goals and standings update automatically.",
  },
]

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] })
  const height = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

  return (
    <section id="how-it-works" className="relative scroll-mt-24 bg-background py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <SectionLabel>How it works</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              From &ldquo;who&apos;s free Sunday?&rdquo; to full time.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-4 text-lg text-muted-foreground">Four steps. Two teams. Zero group-chat confusion.</p>
          </Reveal>
        </div>

        <div ref={ref} className="relative mx-auto mt-20 max-w-3xl">
          {/* progress rail */}
          <div className="absolute left-7 top-0 h-full w-[2px] bg-border md:left-1/2 md:-translate-x-1/2" />
          <motion.div style={{ height }} className="absolute left-7 top-0 w-[2px] bg-gradient-to-b from-lime to-turf md:left-1/2 md:-translate-x-1/2" />

          <ol className="space-y-16">
            {steps.map((s, i) => (
              <li key={s.title} className={`relative flex items-start gap-8 md:w-1/2 ${i % 2 ? "md:ml-auto md:pl-14" : "md:flex-row-reverse md:pr-14 md:text-right"}`}>
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-pitch-night text-lime shadow-xl md:absolute md:top-0 ${i % 2 ? "md:-left-7" : "md:-right-7"}`}
                >
                  <s.icon className="h-6 w-6" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <span className="font-display text-sm font-bold text-turf">0{i + 1}</span>
                  <h3 className="mt-1 font-display text-2xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-muted-foreground">{s.body}</p>
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
