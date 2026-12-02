"use client"

import Link from "next/link"
import { DibreLogo } from "@/components/brand/logo"

const columns = [
  { title: "Product", links: [["How it works", "/#how-it-works"], ["Features", "/#features"], ["Matches", "/matches"], ["Tournaments", "/tournaments"]] },
  {
    title: "Grassroots",
    links: [
      ["Talent marketplace", "/grassroots"],
      ["Showcase your skills", "/grassroots#players"],
      ["Scout players", "/grassroots#scouts"],
      ["Partner with us", "/grassroots#partners"],
    ],
  },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
]

export function FooterSection() {
  return (
    <footer className="relative overflow-hidden bg-pitch-night text-white">
      <div className="mx-auto max-w-6xl grid gap-12 px-4 py-16 md:grid-cols-[1.5fr_repeat(3,1fr)] md:px-6">
        <div>
          <DibreLogo textClassName="text-white" markClassName="text-white" />
          <p className="mt-4 max-w-xs text-sm text-white/50">Grassroots football, organised. Teams, challenges, fixtures and results in one place.</p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold text-white">{c.title}</p>
            <ul className="mt-4 space-y-3">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/50 transition-colors hover:text-lime">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl flex flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-white/40 md:flex-row md:px-6">
          <p>© {new Date().getFullYear()} Dibre. All rights reserved.</p>
          <p>Made for the beautiful game.</p>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center font-display text-[22vw] font-extrabold leading-[0.8] tracking-[-0.06em] text-white/[0.03]"
      >
        dibre
      </p>
    </footer>
  )
}
