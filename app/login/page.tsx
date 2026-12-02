"use client"

import type React from "react"
import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthRedirecting, AuthShell, FormError, OrDivider } from "@/components/auth/auth-shell"
import { GoogleButton } from "@/components/auth/google-button"
import { type AuthMethod, EmailLinkForm, MethodToggle } from "@/components/auth/email-link"
import { useAuthStore } from "@/lib/auth-store"
import { useSignedIn } from "@/lib/dibre-api"
import { toast } from "sonner"

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get("next") || "/dashboard"
  const { login, loginWithGoogle, resetPassword, isLoading, isAuthenticated, authChecked, error } = useAuthStore()
  const { signedIn: signedInNow } = useSignedIn()
  const [form, setForm] = useState({ email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [method, setMethod] = useState<AuthMethod>("password")
  const googleError = params.get("error") ? "Google sign-in was cancelled or failed. Please try again." : null

  useEffect(() => {
    // Only skip the form when Firebase has confirmed a real session
    if (authChecked && isAuthenticated) router.replace(next)
  }, [authChecked, isAuthenticated, router, next])

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (await login(form.email, form.password)) router.push(next)
  }

  const onGoogle = async () => {
    setGoogleLoading(true)
    await loginWithGoogle(next)
    setGoogleLoading(false)
  }

  // Already signed in: don't flash the form, just head on
  if (signedInNow) return <AuthRedirecting />

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your teams and matches."
      footer={
        <>
          New to Dibre?{" "}
          <Link href={params.get("next") ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="font-semibold text-foreground underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton onClick={onGoogle} loading={googleLoading} />
      <OrDivider />
      <MethodToggle value={method} onChange={(m) => (setMethod(m), useAuthStore.setState({ error: null }))} />
      {method === "link" ? (
        <EmailLinkForm mode="login" next={next} initialEmail={form.email} />
      ) : (
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={error || googleError} />
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required placeholder="you@example.com" className="h-12 rounded-xl" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <button
              type="button"
              onClick={async () => {
                if (!form.email) return toast.error("Enter your email first, then tap “Forgot password?”")
                if (await resetPassword(form.email)) toast.success(`Password reset link sent to ${form.email}`)
              }}
              className="text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={onChange}
              required
              placeholder="Your password"
              className="h-12 rounded-xl pr-12"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword((s) => !s)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-pitch-night font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(198,244,50,0.6)] disabled:opacity-60 dark:bg-lime dark:text-pitch-night"
        >
          {isLoading && !googleLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in
        </button>
      </form>
      )}
      {process.env.NODE_ENV !== "production" && (
        <div className="mt-6 rounded-2xl border border-dashed p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Demo accounts (local only)</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Seeded by <code>npm run setup</code> in /backend. Create them once in Firebase (Authentication → Users → Add user) with
            password <code>password123</code>; the first sign-in links them to the demo teams.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              { email: "demo@dibre.local", who: "Ada · Lekki, Surulere, Festac" },
              { email: "rival@dibre.local", who: "Rival · Yaba, Ikeja, Ajah" },
            ].map((d) => (
              <button
                key={d.email}
                type="button"
                disabled={isLoading}
                onClick={async () => {
                  setForm({ email: d.email, password: "password123" })
                  if (await login(d.email, "password123")) router.push(next)
                }}
                className="rounded-xl border bg-muted/40 p-3 text-left text-xs transition-colors hover:bg-muted"
              >
                <span className="block font-semibold text-foreground">{d.email}</span>
                <span className="text-muted-foreground">{d.who}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
