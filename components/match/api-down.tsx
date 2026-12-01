"use client"

import { PlugZap, RefreshCw } from "lucide-react"
import type { ApiError } from "@/lib/dibre-api"
import { apiUrl, isLocalHost } from "@/lib/auth-client"

/** Friendly panel shown when the backend isn't running / reachable. */
export function ApiProblem({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border bg-card p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-500">
        <PlugZap className="h-7 w-7" />
      </div>
      <h2 className="mt-5 font-display text-2xl font-bold">{error.unreachable ? "Can't reach the Dibre API" : "Something went wrong"}</h2>
      {error.unreachable && typeof window !== "undefined" && isLocalHost(window.location.hostname) ? (
        <>
          <p className="mt-2 text-muted-foreground">
            This page loads data from <code className="rounded bg-muted px-1.5 py-0.5 text-sm">{apiUrl()}</code>. Start it in a second
            terminal:
          </p>
          <pre className="mt-5 overflow-x-auto rounded-2xl bg-pitch-night p-4 text-left text-sm text-lime">
            {`cd backend
npm install
npm run setup   # first time: database + demo data
npm run dev`}
          </pre>
        </>
      ) : (
        <p className="mt-2 text-muted-foreground">{error.message}</p>
      )}
      <button
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-pitch-night px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105 dark:bg-lime dark:text-pitch-night"
      >
        <RefreshCw className="h-4 w-4" /> Try again
      </button>
    </div>
  )
}
