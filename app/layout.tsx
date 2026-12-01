import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Sora } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const sora = Sora({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" })

export const metadata: Metadata = {
  title: { default: "Dibre — Organise football matches & tournaments", template: "%s · Dibre" },
  description:
    "Create your team, challenge other teams, agree kick-off and venue, and track every score and standing. Dibre makes grassroots football easy to organise.",
  icons: { icon: "/icon.svg", apple: "/brand/dibre-icon.svg" },
  openGraph: {
    title: "Dibre — Your team. Their team. One pitch.",
    description: "Challenge teams, lock in kick-off, and keep every score in one place.",
    siteName: "Dibre",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#0A1020",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${sora.variable}`}>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  )
}
