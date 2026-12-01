"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DibreMark } from "@/components/brand/logo"
import { useAuthStore } from "@/lib/auth-store"

function Callback() {
  const router = useRouter()
  const params = useSearchParams()
  const syncSession = useAuthStore((s) => s.syncSession)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const next = params.get("next") || "/dashboard"
    syncSession().then((ok) => {
      if (ok) router.replace(next.startsWith("/") ? next : "/dashboard")
      else setFailed(true)
    })
  }, [params, router, syncSession])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-pitch-night text-white">
      <DibreMark className="h-16 w-16 animate-spin-slow text-white" />
      {failed ? (
        <div className="text-center">
          <p className="font-semibold">We couldn't finish signing you in.</p>
          <button onClick={() => router.replace("/login?error=google")} className="mt-3 text-lime underline underline-offset-4">
            Back to sign in
          </button>
        </div>
      ) : (
        <p className="text-white/70">Signing you in…</p>
      )}
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense>
      <Callback />
    </Suspense>
  )
}
