"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Clapperboard,
  Eye,
  Filter,
  Handshake,
  Lock,
  MessageSquareLock,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  UserRound,
  Users,
  Video,
} from "lucide-react"
import { AppPage } from "@/components/app/app-page"
import { PitchLines } from "@/components/landing/pitch-lines"
import { fadeUp, Reveal, SectionLabel, stagger } from "@/components/landing/reveal"
import { TalentDeck } from "@/components/grassroots/talent-cards"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useStartHref } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const SKILLS = ["Dribbling", "Finishing", "Passing range", "Shot-stopping", "Crossing", "Pace", "Tackling", "Heading", "Free kicks", "Vision", "1v1 defending", "First touch"]

function SkillTicker() {
  const row = [...SKILLS, ...SKILLS]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-lime py-4 text-pitch-night">
      <div className="flex w-max animate-marquee gap-8 hover:[animation-play-state:paused]">
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap font-display text-sm font-bold uppercase tracking-wide">
            {s}
            <span className="text-pitch-night/30">●</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function AudienceCard({
  id,
  eyebrow,
  title,
  body,
  points,
  cta,
  href,
  dark,
  icon: Icon,
}: {
  id: string
  eyebrow: string
  title: string
  body: string
  points: { icon: typeof Video; text: string }[]
  cta: string
  href: string
  dark?: boolean
  icon: typeof Video
}) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn(
        "group relative scroll-mt-28 overflow-hidden rounded-[2rem] border p-8 md:p-10",
        dark ? "noise border-white/10 bg-pitch-night text-white" : "bg-card",
      )}
    >
      <div
        className={cn("pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[90px] transition-opacity duration-500 group-hover:opacity-100", dark ? "bg-lime/25 opacity-60" : "bg-turf/20 opacity-50")}
      />
      <div className="relative">
        <span className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", dark ? "bg-lime text-pitch-night" : "bg-pitch-night text-lime")}>
          <Icon className="h-6 w-6" />
        </span>
        <p className={cn("mt-6 text-xs font-bold uppercase tracking-[0.2em]", dark ? "text-lime" : "text-turf-600")}>{eyebrow}</p>
        <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tight">{title}</h3>
        <p className={cn("mt-3", dark ? "text-white/60" : "text-muted-foreground")}>{body}</p>
        <ul className="mt-6 space-y-3">
          {points.map(({ icon: I, text }, i) => (
            <motion.li
              key={text}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="flex items-start gap-3"
            >
              <span className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", dark ? "bg-white/10 text-lime" : "bg-lime/20 text-turf-600")}>
                <I className="h-4 w-4" />
              </span>
              <span className={dark ? "text-white/85" : ""}>{text}</span>
            </motion.li>
          ))}
        </ul>
        <Link
          href={href}
          className={cn(
            "mt-8 inline-flex h-12 items-center gap-2 rounded-2xl px-6 font-bold transition-transform hover:scale-[1.03]",
            dark ? "bg-lime text-pitch-night" : "bg-pitch-night text-white",
          )}
        >
          {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </motion.div>
  )
}

const steps = [
  { icon: UserRound, title: "Build your talent profile", body: "Position, strong foot, height, club history and the area you play in. Your Dibre match record comes along automatically." },
  { icon: Clapperboard, title: "Upload your skill clips", body: "Short videos of what you do best: dribbling, finishing, saves, passing. Tag each clip so the right people find it." },
  { icon: Search, title: "Get discovered", body: "Verified scouts, academies and clubs search by position, age, location and skill, and shortlist players they like." },
  { icon: MessageSquareLock, title: "Talk safely through Dibre", body: "Partners request contact through Dibre. You decide who gets your details. Nobody sees your phone or email without your say." },
]

const faqs = [
  { q: "Who can join Grassroots?", a: "Any player with a Dibre account. We're starting with football; more sports will follow." },
  { q: "Is it free for players?", a: "Yes. Creating a talent profile and uploading skill clips is free for players." },
  { q: "Who are the partners and scouts?", a: "Clubs, academies, scouts, agencies and brands. Every partner account is reviewed and verified before it can contact players." },
  {
    q: "What about players under 18?",
    a: "Players under 18 need a parent or guardian to approve their profile, and contact requests go to the parent or guardian first.",
  },
  { q: "Who controls my videos and details?", a: "You do. Choose who can see each clip, hide your profile at any time, and approve every contact request." },
]

export default function GrassrootsPage() {
  const playerHref = useStartHref("/grassroots/profile")
  const partnerHref = useStartHref("/partners/new")

  return (
    <AppPage>
      {/* HERO */}
      <section className="noise relative isolate overflow-hidden bg-pitch-night pb-24 pt-32 text-white">
        <div className="absolute inset-0 -z-10 opacity-60">
          <PitchLines />
        </div>
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-[500px] w-[500px] rounded-full bg-lime/20 blur-[140px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-[500px] w-[500px] rounded-full bg-fuchsia-500/20 blur-[140px]" />

        <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 md:px-6 lg:grid-cols-[1.1fr_1fr]">
          <motion.div variants={stagger(0.12, 0.15)} initial="hidden" animate="show">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-4 text-sm text-white/80 backdrop-blur">
              <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-bold text-pitch-night">GRASSROOTS</span>
              The talent marketplace · Football first
            </motion.span>
            <motion.h1 variants={fadeUp} className="mt-6 font-display text-5xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Talent is everywhere.
              <br />
              <span className="text-gradient-lime">Now it gets seen.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-6 max-w-xl text-lg text-white/65">
              Players upload clips of their best skills. Scouts, academies, clubs and brands discover them, all in one
              trusted marketplace built for grassroots football.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href={playerHref}
                className="group relative inline-flex h-14 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-lime px-7 font-bold text-pitch-night shadow-[0_10px_40px_-10px_rgba(198,244,50,0.8)] transition-transform hover:scale-[1.03]"
              >
                <span className="absolute inset-0 -translate-x-full bg-white/50 transition-transform duration-700 group-hover:translate-x-full" />
                <Video className="relative h-5 w-5" />
                <span className="relative">Showcase your talent</span>
              </Link>
              <Link
                href="/grassroots/talent"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/15 px-7 font-semibold transition-colors hover:bg-white/5"
              >
                <Search className="h-5 w-5 text-lime" /> I&apos;m scouting talent
              </Link>
            </motion.div>
            <motion.ul variants={fadeUp} className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55">
              {["Free for players", "Verified scouts & partners", "You control who contacts you"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-lime" /> {t}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.3 }} className="flex justify-center lg:justify-end">
            <TalentDeck />
          </motion.div>
        </div>
        <p className="relative mt-10 text-center text-xs text-white/35">Profiles shown are illustrative.</p>
      </section>

      <SkillTicker />

      {/* WHO IT'S FOR */}
      <section className="bg-background py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Reveal>
              <SectionLabel>Two sides, one pitch</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Built for players. Trusted by scouts.</h2>
            </Reveal>
          </div>
          <div className="mt-16 grid gap-6 lg:grid-cols-2">
            <AudienceCard
              id="players"
              eyebrow="For players"
              title="Your skills, on show"
              body="Your match record proves you play. Your clips show how good you are."
              icon={Video}
              points={[
                { icon: Clapperboard, text: "Upload short skill clips and tag them: dribbling, finishing, saves, passing" },
                { icon: Trophy, text: "Your Dibre matches, goals and team record sit on your profile" },
                { icon: Eye, text: "See how many scouts viewed and shortlisted you" },
                { icon: Lock, text: "Choose who can see each clip and who can contact you" },
              ]}
              cta="Create your talent profile"
              href={playerHref}
            />
            <AudienceCard
              id="scouts"
              eyebrow="For scouts & partners"
              title="Find talent before anyone else"
              body="Search grassroots players you'd never see from the stands, with real match data behind every clip."
              icon={Search}
              dark
              points={[
                { icon: Filter, text: "Filter by position, age, location, strong foot and skill tags" },
                { icon: Star, text: "Shortlist players and keep notes for your team" },
                { icon: Users, text: "Watch clips side by side with each player's match history" },
                { icon: MessageSquareLock, text: "Request contact through Dibre: no cold calls, no spam" },
              ]}
              cta="Create a partner account"
              href={partnerHref}
            />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-24 bg-muted/40 py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Reveal>
              <SectionLabel>How it works</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">From the estate pitch to the trial list</h2>
            </Reveal>
          </div>
          <div className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-0 right-0 top-12 hidden h-[2px] bg-gradient-to-r from-transparent via-lime to-transparent lg:block" />
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.12, duration: 0.6 }}
                whileHover={{ y: -6 }}
                className="relative rounded-3xl border bg-card p-6 shadow-sm"
              >
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-pitch-night text-lime shadow-lg">
                  <s.icon className="h-6 w-6" />
                </span>
                <p className="mt-5 font-display text-sm font-bold text-turf">0{i + 1}</p>
                <h3 className="mt-1 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="bg-background py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:px-6 lg:grid-cols-2">
          <div>
            <Reveal>
              <SectionLabel>Safety first</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight">A marketplace players can trust</h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-4 text-lg text-muted-foreground">
                Talent should get seen, never exploited. Every partner is checked, every contact goes through Dibre, and
                younger players are protected by their parents or guardians.
              </p>
            </Reveal>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, t: "Verified partners", d: "Scouts, clubs and academies are reviewed before they can contact anyone." },
              { icon: MessageSquareLock, t: "Contact on your terms", d: "Requests come through Dibre. You approve who sees your details." },
              { icon: UserRound, t: "Guardian approval", d: "Under-18 profiles need a parent or guardian, who also receives contact requests." },
              { icon: Lock, t: "Your content, your call", d: "Hide clips or your whole profile any time. Report anything that feels wrong." },
            ].map((x, i) => (
              <motion.div
                key={x.t}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-3xl border bg-card p-5"
              >
                <x.icon className="h-6 w-6 text-turf" />
                <p className="mt-3 font-semibold">{x.t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{x.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PARTNERS */}
      <section id="partners" className="scroll-mt-24 bg-background px-4 pb-24 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          className="noise relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-pitch-night px-6 py-16 text-white md:px-16"
        >
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-lime/25 blur-[120px]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Partner with Dibre</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
                Clubs, academies, scouts and brands, <span className="text-gradient-lime">meet your next star.</span>
              </h2>
              <p className="mt-4 max-w-xl text-white/60">
                Get early access to Grassroots talent search, shortlists and contact requests, plus the match data behind every player.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={partnerHref} className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-lime px-7 font-bold text-pitch-night transition-transform hover:scale-[1.03]">
                  <Handshake className="h-5 w-5" /> Apply as a partner
                </Link>
                <Link href="/grassroots/talent" className="inline-flex h-14 items-center justify-center rounded-2xl border border-white/15 px-7 font-semibold hover:bg-white/5">
                  Browse talent
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Building2, t: "Clubs" },
                { icon: Trophy, t: "Academies" },
                { icon: Search, t: "Scouts & agents" },
                { icon: Sparkles, t: "Brands & sponsors" },
              ].map((x, i) => (
                <motion.div
                  key={x.t}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  whileHover={{ y: -4, rotate: i % 2 ? 1 : -1 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                >
                  <x.icon className="h-6 w-6 text-lime" />
                  <p className="mt-3 font-semibold">{x.t}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 bg-background pb-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 md:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Reveal>
              <SectionLabel>Grassroots FAQ</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight">Good questions.</h2>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`g${i}`} className="border-b">
                  <AccordionTrigger className="py-6 text-left font-display text-lg font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                  <AccordionContent className="pb-6 text-base text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>
    </AppPage>
  )
}
