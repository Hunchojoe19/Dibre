"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Reveal, SectionLabel } from "./reveal"
import { useStartHref } from "@/lib/dibre-api"

const faqs: { tag: string; q: string; a: React.ReactNode }[] = [
  {
    tag: "Basics",
    q: "Is Dibre actually free?",
    a: (
      <>
        Yes. Creating your team, throwing down challenges and logging results costs nothing. Spend the money on new
        bibs instead.
      </>
    ),
  },
  {
    tag: "Teams",
    q: "How fast can I get my team on Dibre?",
    a: (
      <>
        About as long as a half-time team talk. Name your side, pick your colours, then add players with a position and
        shirt number. Your players <strong className="text-foreground">don’t need a Dibre account</strong> to make the
        squad sheet.
      </>
    ),
  },
  {
    tag: "Matches",
    q: "How does a challenge work?",
    a: (
      <>
        Pick an opponent, a format (5- to 11-a-side), a kick-off time and a pitch. They can{" "}
        <strong className="text-foreground">accept</strong>, <strong className="text-foreground">decline</strong> or{" "}
        <strong className="text-foreground">counter with a new time</strong>. Once both sides agree, it’s locked in
        your fixtures. No 40-message group chats.
      </>
    ),
  },
  {
    tag: "Matches",
    q: "We’ve got a pitch booked but no opponent. Now what?",
    a: (
      <>
        Post it as an <strong className="text-foreground">open match</strong> and let the game come to you. Any team
        can pick it up, and the first to accept gets the fixture.
      </>
    ),
  },
  {
    tag: "Results",
    q: "What stops a team from making up the score?",
    a: (
      <>
        Both captains report the result. If the scores match, it’s confirmed. If they don’t, the match is flagged as{" "}
        <strong className="text-foreground">disputed</strong> until you agree. Only confirmed results count towards
        records and tables, so the 9–0 win your mate swears happened won’t count unless both sides agree.
      </>
    ),
  },
  {
    tag: "Roles",
    q: "Who runs the team: captains, managers or vice captains?",
    a: (
      <>
        Captains and managers run the show: squads, challenges and results. Every squad gets one armband and one vice
        captain. Hand the armband to someone new and the old captain automatically becomes vice captain.
      </>
    ),
  },
  {
    tag: "Tournaments",
    q: "Can we run our own tournament?",
    a: (
      <>
        Yes. Create a tournament and add teams straight in, or open up spots and let captains apply. As the organiser,
        you approve who gets in.
      </>
    ),
  },
  {
    tag: "Account",
    q: "Can I sign in with Google?",
    a: (
      <>
        Yes. Hit <strong className="text-foreground">“Continue with Google”</strong> on the sign-up or log-in page. Or
        use your email and a password if you prefer.
      </>
    ),
  },
]

export function FAQ() {
  const startHref = useStartHref("/teams/create")
  return (
    <section id="faq" className="scroll-mt-24 bg-background py-24 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 md:px-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SectionLabel>FAQ</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              Questions from the <span className="text-gradient-lime">touchline.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-4 max-w-sm text-lg text-muted-foreground">
              Everything captains ask before their first fixture: teams, challenges, results and the rest.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-8 max-w-sm rounded-3xl border bg-card p-6 shadow-sm">
              <p className="font-display text-lg font-bold">Ready to kick off?</p>
              <p className="mt-1 text-sm text-muted-foreground">Set up your team in a couple of minutes and send your first challenge.</p>
              <Link
                href={startHref}
                className="group mt-4 inline-flex items-center gap-2 rounded-xl bg-pitch-night px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pitch-night/90 dark:bg-lime dark:text-pitch-night"
              >
                Create your team
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <Accordion type="single" collapsible defaultValue="q0" className="w-full space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem
                key={f.q}
                value={`q${i}`}
                className="rounded-2xl border bg-card px-5 transition-all hover:border-lime/60 data-[state=open]:border-lime data-[state=open]:shadow-md data-[state=open]:ring-2 data-[state=open]:ring-lime/20"
              >
                <AccordionTrigger className="gap-4 py-5 text-left hover:no-underline">
                  <span className="flex flex-1 items-start gap-4">
                    <span className="mt-0.5 font-display text-sm font-extrabold tabular-nums text-muted-foreground/60">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-turf-600 dark:text-lime">{f.tag}</span>
                      <span className="block font-display text-lg font-semibold leading-snug">{f.q}</span>
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-5 pl-10 text-base leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  )
}
