"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { isSignInWithEmailLink } from "firebase/auth"
import { Loader2 } from "lucide-react"
import { AuthShell, FormError } from "@/components/auth/auth-shell"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { EMAIL_FOR_SIGN_IN, useAuthStore } from "@/lib/auth-store"
import { firebaseAuth } from "@/lib/firebase"

/** Landing page for passwordless sign-in links (Firebase email link). */
function FinishEmailLink() {
  const router = useRouter()
  const params = useSearchParams()
  const next = (params.get("next") || "/dashboard").startsWith("/") ? params.get("next") || "/dashboard" : "/dashboard"
  const { completeSignInLink, isLoading, error } = useAuthStore()
  const [state, setState] = useState<"checking" | "need-email" | "invalid" | "working">("checking")
  const [email, setEmail] = useState("")
  const started = useRef(false)

  async function finish(address: string) {
    setState("working")
    if (await completeSignInLink(address, window.location.href)) router.replace(next)
    else setState("need-email")
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    const auth = firebaseAuth()
    if (!auth || !isSignInWithEmailLink(auth, window.location.href)) return setState("invalid")
    const stored = window.localStorage.getItem(EMAIL_FOR_SIGN_IN)
    // Opened on another device/browser: Firebase needs the email again (prevents session fixation)
    if (stored) finish(stored)
    else setState("need-email")
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (state === "invalid") {
    return (
      <AuthShell title="Link not valid" subtitle="This sign-in link is incomplete or has already been used." footer={<Link href="/login" className="font-semibold text-foreground hover:underline">Back to sign in</Link>}>
        <Link href="/login" className="flex h-12 w-full items-center justify-center rounded-xl bg-pitch-night font-semibold text-white">
          Request a new link
        </Link>
      </AuthShell>
    )
  }

  if (state === "need-email") {
    return (
      <AuthShell
        title="Confirm your email"
        subtitle="For your security, enter the email address the sign-in link was sent to."
        footer={<Link href="/login" className="font-semibold text-foreground hover:underline">Back to sign in</Link>}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            finish(email.trim())
          }}
          className="space-y-4"
        >
          <FormError message={error} />
          <div className="space-y-2">
            <Label htmlFor="confirm-email">Email</Label>
            <Input id="confirm-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-12 rounded-xl" />
          </div>
          <button type="submit" disabled={isLoading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-pitch-night font-semibold text-white disabled:opacity-60">
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} Continue
          </button>
        </form>
      </AuthShell>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-pitch-night text-white">
      <Loader2 className="h-10 w-10 animate-spin text-lime" />
      <p className="text-white/70">Signing you in…</p>
    </div>
  )
}

export default function EmailLinkPage() {
  return (
    <Suspense>
      <FinishEmailLink />
    </Suspense>
  )
}
