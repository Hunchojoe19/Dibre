"use client"

import { useEffect, useRef, useState } from "react"
import { animate, useInView } from "framer-motion"
import { Reveal } from "./reveal"

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.6, ease: [0.2, 0.8, 0.2, 1], onUpdate: (n) => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView, to])
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  )
}

const stats = [
  { n: 5, s: "", label: "match formats, from 5-a-side to 11-a-side" },
  { n: 2, s: "", label: "captains confirm every result" },
  { n: 60, s: "s", label: "to create a team and send a challenge" },
  { n: 0, s: "", label: "spreadsheets or group-chat polls" },
]

export function Stats() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-6xl grid gap-10 px-4 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.1} className="border-l-2 border-lime pl-6">
            <p className="font-display text-6xl font-extrabold tracking-tight">
              <CountUp to={s.n} suffix={s.s} />
            </p>
            <p className="mt-2 text-muted-foreground">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
