"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Handshake, HeartHandshake, Scale, ShieldCheck, Swords, Trophy, Users, Video } from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { PitchLines } from "@/components/landing/pitch-lines"
import { fadeUp, Reveal, SectionLabel, stagger } from "@/components/landing/reveal"
import { DibreMark } from "@/components/brand/logo"
import { useStartHref } from "@/lib/dibre-api"

const pillars = [
  {
    icon: Swords,
    title: "Matches & challenges",
    body: "Challenge any team, agree a time and place, and confirm the score together. No more group-chat chaos.",
    href: "/matches",
  },
  {
    icon: Trophy,
    title: "Tournaments",
    body: "Leagues and cups with fixtures generated in one click, live tables and form guides.",
    href: "/tournaments",
  },
  {
    icon: Video,
    title: "Grassroots talent",
    body: "Players show their skills on video; verified clubs, academies and scouts discover them.",
    href: "/grassroots",
  },
]

const values = [
  { icon: Scale, title: "Fair play", body: "Results only count when both teams agree. Records are earned on the pitch." },
  { icon: Users, title: "Players first", body: "Players own their profiles, choose who sees them and decide who can get in touch." },
  { icon: ShieldCheck, title: "Safe by design", body: "Partners are verified and every contact goes through Dibre, never cold calls." },
  { icon: HeartHandshake, title: "For the community", body: "Free for players and teams. Built for the estate pitches and Sunday leagues." },
]

export default function AboutPage() {
  const startHref = useStartHref("/dashboard")
  return (
    <AppPage>
      <section className="noise relative isolate overflow-hidden bg-pitch-night pb-28 pt-36 text-white">
        <div className="absolute inset-0 -z-10 opacity-50">
          <PitchLines />
        </div>
        <div className="pointer-events-none absolute -right-40 top-10 -z-10 h-[460px] w-[460px] rounded-full bg-lime/20 blur-[140px]" />
        <motion.div variants={stagger(0.12, 0.1)} initial="hidden" animate="show" className="mx-auto max-w-4xl px-4 text-center md:px-6">
          <motion.p variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.2em] text-lime">
            About Dibre
          </motion.p>
          <motion.h1 variants={fadeUp} className="mt-4 font-display text-5xl font-extrabold leading-[1.05] tracking-[-0.04em] md:text-7xl">
            Grassroots football deserves <span className="text-gradient-lime">better tools.</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mx-auto mt-6 max-w-2xl text-lg text-white/65">
            Every weekend thousands of games are organised in WhatsApp groups and paid for out of pocket, and the talent in them is rarely seen by anyone
            beyond the touchline. Dibre gives those teams, organisers and players one place to play, compete and get noticed.
          </motion.p>
        </motion.div>
      </section>

      <section className="bg-background py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Reveal>
              <SectionLabel>What we do</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Three things, done properly</h2>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {pillars.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{ y: -6 }}
              >
                <Link href={p.href} className="group block h-full rounded-3xl border bg-card p-7 shadow-sm transition-shadow hover:shadow-xl">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pitch-night text-lime transition-transform group-hover:-rotate-6">
                    <p.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold">{p.title}</h3>
                  <p className="mt-2 text-muted-foreground">{p.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-turf">
                    Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="noise relative overflow-hidden bg-pitch-night py-24 text-white">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-turf/20 blur-[140px]" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Reveal>
              <SectionLabel dark>What we believe</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">How we play</h2>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
              >
                <v.icon className="h-7 w-7 text-lime" />
                <p className="mt-4 font-display text-lg font-bold">{v.title}</p>
                <p className="mt-2 text-sm text-white/60">{v.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background px-4 py-24 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto flex max-w-5xl flex-col items-center gap-6 overflow-hidden rounded-[2.5rem] border bg-card p-10 text-center shadow-sm md:p-14"
        >
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} className="pointer-events-none absolute -right-20 -top-20 opacity-[0.06]">
            <DibreMark className="h-72 w-72 text-pitch-night" />
          </motion.div>
          <h2 className="relative font-display text-3xl font-extrabold tracking-tight md:text-4xl">Come and play.</h2>
          <p className="relative max-w-xl text-muted-foreground">Bring your team, run a tournament, or put your skills in front of the people who can take you further.</p>
          <div className="relative flex flex-col gap-3 sm:flex-row">
            <Link href={startHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-pitch-night px-6 font-bold text-white transition-transform hover:scale-[1.03]">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact?topic=partnership" className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border px-6 font-semibold transition-colors hover:bg-muted">
              <Handshake className="h-4 w-4" /> Work with us
            </Link>
          </div>
        </motion.div>
      </section>
    </AppPage>
  )
}
