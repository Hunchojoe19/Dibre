"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Reveal, SectionLabel } from "./reveal"

const faqs = [
  { q: "Is Dibre free?", a: "Yes — creating teams, sending challenges and recording results is free." },
  { q: "Can I sign in with Google?", a: "Yes. Use “Continue with Google” on the sign-up or log-in page, or create an account with your email and a password." },
  {
    q: "How does a match challenge work?",
    a: "A captain or manager picks an opponent, format, kick-off time and venue. The other team accepts, declines or proposes a new time. Once both agree, the match is scheduled.",
  },
  {
    q: "What if the teams report different scores?",
    a: "The match is marked as disputed until both captains confirm the same result. Only confirmed results count towards records and tables.",
  },
  { q: "Can I post a match without an opponent?", a: "Yes — post an open match and any team can pick it up. The first team to accept gets the fixture." },
]

export function FAQ() {
  return (
    <section id="faq" className="scroll-mt-24 bg-background py-24 md:py-32">
      <div className="mx-auto max-w-6xl grid gap-12 px-4 md:px-6 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Reveal>
            <SectionLabel>FAQ</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Questions, answered.</h2>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`} className="border-b">
                <AccordionTrigger className="py-6 text-left font-display text-lg font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-6 text-base text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  )
}
