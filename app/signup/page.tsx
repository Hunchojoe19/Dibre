"use client"

import type React from "react"
import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Check, Eye, EyeOff, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthRedirecting, AuthShell, FormError, OrDivider } from "@/components/auth/auth-shell"
import { GoogleButton } from "@/components/auth/google-button"
import { type AuthMethod, EmailLinkForm, MethodToggle } from "@/components/auth/email-link"
import { useAuthStore } from "@/lib/auth-store"
import { useSignedIn } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

function SignupForm() {
  const router = useRouter()
  const params = useSearchParams()
  const nextParam = params.get("next")
  const next = nextParam && nextParam.startsWith("/") ? nextParam : "/dashboard"
  const { register, loginWithGoogle, isLoading, isAuthenticated, authChecked, error } = useAuthStore()
  const { signedIn: signedInNow } = useSignedIn()
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [method, setMethod] = useState<AuthMethod>("password")

  useEffect(() => {
    // Only skip the form when Firebase has confirmed a real session
    if (authChecked && isAuthenticated) router.replace(next)
  }, [authChecked, isAuthenticated, router, next])

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const checks = [
    { ok: form.password.length >= 8, label: "8+ characters" },
    { ok: /[0-9]/.test(form.password), label: "A number" },
    { ok: form.password.length > 0 && form.password === form.confirmPassword, label: "Passwords match" },
  ]

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)
    if (form.password !== form.confirmPassword) return setLocalError("Passwords do not match")
    if (form.password.length < 8) return setLocalError("Password must be at least 8 characters")
    if (await register(form.email, form.password, form.name)) router.push(next)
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
      title="Create your account"
      subtitle="Set up your team and start challenging others in minutes."
      footer={
        <>
          Already on Dibre?{" "}
          <Link href={nextParam ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton onClick={onGoogle} loading={googleLoading} label="Sign up with Google" />
      <OrDivider />
      <MethodToggle value={method} onChange={(m) => (setMethod(m), useAuthStore.setState({ error: null }))} />
      {method === "link" ? (
        <EmailLinkForm mode="signup" next={next} initialEmail={form.email} />
      ) : (
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={localError || error} />
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" value={form.name} onChange={onChange} required placeholder="Ada Okafor" className="h-12 rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required placeholder="you@example.com" className="h-12 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={onChange}
                required
                className="h-12 rounded-xl pr-11"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={onChange}
              required
              className="h-12 rounded-xl"
            />
          </div>
        </div>
        <ul className="flex flex-wrap gap-2">
          {checks.map((c) => (
            <li
              key={c.label}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors duration-300",
                c.ok ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300" : "text-muted-foreground",
              )}
            >
              <Check className={cn("h-3 w-3 transition-transform duration-300", c.ok ? "scale-100" : "scale-0")} />
              {c.label}
            </li>
          ))}
        </ul>
        <button
          type="submit"
          disabled={isLoading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-pitch-night font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(198,244,50,0.6)] disabled:opacity-60 dark:bg-lime dark:text-pitch-night"
        >
          {isLoading && !googleLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </button>
        <p className="text-center text-xs text-muted-foreground">
          By continuing you agree to Dibre's{" "}
          <Link href="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
          <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
        </p>
      </form>
      )}
    </AuthShell>
  )
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  )
}
