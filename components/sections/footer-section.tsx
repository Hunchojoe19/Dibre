"use client"

import Link from "next/link"
import { Trophy } from "lucide-react"

export function FooterSection() {
  const footerLinks = ["About", "Contact", "Privacy", "Terms"]

  return (
    <footer className="border-t bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900">
      <div className="container flex flex-col gap-4 py-10 md:flex-row md:gap-8 px-4 md:px-6">
        <div className="flex flex-col gap-2 animate-fade-in-up">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl group">
            <Trophy className="h-6 w-6 text-blue-600 transition-transform duration-300 group-hover:rotate-12" />
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              FootballOrg
            </span>
          </Link>
          <p className="text-sm text-muted-foreground">© 2024 FootballOrg. All rights reserved.</p>
        </div>
        <nav
          className="flex flex-col gap-4 md:gap-6 md:ml-auto md:flex-row animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          {footerLinks.map((item, index) => (
            <Link
              key={item}
              href={`/${item.toLowerCase()}`}
              className="text-sm hover:underline underline-offset-4 transition-all duration-300 hover:text-blue-600 hover:scale-105"
              style={{ animationDelay: `${0.1 * index}s` }}
            >
              {item}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
