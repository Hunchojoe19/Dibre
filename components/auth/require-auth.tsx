"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { DibreMark } from "@/components/brand/logo"
import { useSignedIn } from "@/lib/dibre-api"

/** Calm full-page placeholder while we find out who's signed in. */
export function AuthLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-pitch-night text-white">
      <DibreMark className="h-12 w-12 animate-pulse text-white" />
      <p className="text-sm text-white/60">{label}</p>
    </div>
  )
}

/**
 * Wrap pages that need a signed-in user. Signed-in users (remembered session)
 * see the page immediately; everyone else waits for Firebase to confirm, then is
 * sent to /login?next=… — no flash of the login page for people who are signed in.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { ready, signedIn } = useSignedIn()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (ready && !signedIn) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [ready, signedIn, router, pathname])

  if (signedIn) return <>{children}</>
  return <AuthLoading label={ready ? "Taking you to sign in…" : "Loading…"} />
}
