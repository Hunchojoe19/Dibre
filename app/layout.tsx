import type React from "react"
import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { AuthSync } from "@/components/auth/auth-sync"

// Fonts are bundled in app/fonts so builds never depend on reaching Google Fonts
const inter = localFont({
  src: "./fonts/inter-latin-var.woff2",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
})
const sora = localFont({
  src: [
    { path: "./fonts/sora-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/sora-latin-700-normal.woff2", weight: "700" },
    { path: "./fonts/sora-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-display",
  display: "swap",
})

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
          <AuthSync />
        </ThemeProvider>
      </body>
    </html>
  )
}
