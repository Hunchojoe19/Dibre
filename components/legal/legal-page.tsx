"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { AppPage } from "@/components/app/app-page"
import { PageHeader } from "@/components/app/page-header"
import { cn } from "@/lib/utils"

export type LegalSection = { id: string; title: string; body: React.ReactNode }

/** Long-form policy page with a sticky, scroll-aware table of contents. */
export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string
  title: string
  intro: React.ReactNode
  updated: string
  sections: LegalSection[]
}) {
  const [active, setActive] = useState(sections[0]?.id)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (v) setActive(v.target.id)
      },
      { rootMargin: "-20% 0px -70% 0px" },
    )
    sections.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [sections])

  return (
    <AppPage>
      <PageHeader eyebrow={eyebrow} title={title} subtitle={<>{intro}</>}>
        <p className="mt-6 text-sm text-white/50">Last updated {updated}</p>
      </PageHeader>
      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 px-4 pb-24 md:px-6">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <nav className="hidden lg:block">
            <div className="sticky top-28 rounded-3xl border bg-card p-4 shadow-sm">
              <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">On this page</p>
              <ol className="space-y-0.5">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={cn(
                        "relative block rounded-xl px-3 py-1.5 text-sm transition-colors",
                        active === s.id ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {active === s.id && <motion.span layoutId="legal-toc" className="absolute inset-0 rounded-xl bg-lime/20" />}
                      <span className="relative">
                        {i + 1}. {s.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <article className="rounded-3xl border bg-card p-6 shadow-sm md:p-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-b py-8 first:pt-0 last:border-0 last:pb-0">
                <h2 className="font-display text-2xl font-bold tracking-tight">
                  <span className="mr-2 text-turf">{i + 1}.</span>
                  {s.title}
                </h2>
                <div className="legal-body mt-4 space-y-3 leading-relaxed text-muted-foreground [&_a]:font-semibold [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground [&_ul]:space-y-1.5">
                  {s.body}
                </div>
              </section>
            ))}
            <p className="mt-10 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
              Questions about this page? <Link href="/contact" className="font-semibold text-foreground underline underline-offset-4">Contact us</Link>.
            </p>
          </article>
        </div>
      </main>
    </AppPage>
  )
}
