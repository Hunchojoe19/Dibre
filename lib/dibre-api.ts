"use client"

import { useCallback, useEffect, useState } from "react"
import { API_MISSING_MESSAGE, apiConfigured, apiUrl, REQUEST_TIMEOUT_MS } from "./auth-client"
import { getIdToken } from "./firebase"
import { useAuthStore } from "./auth-store"

export type MatchStatus = "open" | "pending" | "scheduled" | "live" | "completed" | "disputed" | "declined" | "cancelled"

export interface TeamSummary {
  id: string
  name: string
  shortName: string | null
  logoUrl: string | null
  primaryColor: string | null
  city: string | null
  wins: number
  draws: number
  losses: number
}

export interface Player {
  id: string
  teamId: string
  name: string
  position: string
  jerseyNumber: number | null
  photoUrl: string | null
  isCaptain: boolean
  isViceCaptain: boolean
}

export interface MatchEvent {
  id: string
  type: string
  teamId: string | null
  data: unknown
  createdAt: string
}

export interface ApiMatch {
  id: string
  status: MatchStatus
  format: string
  kickoffAt: string
  durationMinutes: number
  venue: string
  notes: string | null
  homeScore: number | null
  awayScore: number | null
  startedAt: string | null
  completedAt: string | null
  awaitingTeamId: string | null
  homeTeam: TeamSummary
  awayTeam: TeamSummary | null
}

export interface ApiMatchDetail extends ApiMatch, MatchReports {
  events: MatchEvent[]
  lineups: { home: Player[]; away: Player[] }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public unreachable = false,
  ) {
    super(message)
  }
}

export async function api<T>(path: string, init?: RequestInit, retried = false): Promise<T> {
  const token = await getIdToken(retried)
  let res: Response
  try {
    if (!apiConfigured()) throw new Error("not-configured")
    res = await fetch(`${apiUrl()}${path}`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    })
  } catch (e) {
    throw networkError(e)
  }
  // Token expired between refreshes: get a brand-new one and retry once
  if (res.status === 401 && token && !retried) return api<T>(path, init, true)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body.error || `Request failed (${res.status})`, res.status)
  return body as T
}

/** Turn a failed fetch (not configured, timed out, offline) into a readable ApiError. */
function networkError(e: unknown) {
  if (!apiConfigured()) return new ApiError(API_MISSING_MESSAGE, 0, true)
  if (e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError"))
    return new ApiError(`The Dibre API at ${apiUrl()} didn't respond in time`, 0, true)
  return new ApiError(`Can't reach the Dibre API at ${apiUrl()}`, 0, true)
}

/** Tiny data hook: { data, error, loading, reload }. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(!!path)

  const load = useCallback(async () => {
    if (!path) return
    setLoading(true)
    setError(null)
    try {
      setData(await api<T>(path))
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(String(e), 0))
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => {
    load()
  }, [load])

  return { data, error, loading, reload: load }
}

export const POSITION_LABEL: Record<string, string> = {
  GK: "Goalkeeper",
  RB: "Right back",
  CB: "Centre back",
  LB: "Left back",
  RWB: "Right wing-back",
  LWB: "Left wing-back",
  DM: "Defensive midfielder",
  CM: "Central midfielder",
  AM: "Attacking midfielder",
  RM: "Right midfielder",
  LM: "Left midfielder",
  RW: "Right winger",
  LW: "Left winger",
  CF: "Centre forward",
  ST: "Striker",
}

export type PositionGroup = "Goalkeepers" | "Defenders" | "Midfielders" | "Forwards"

export function positionGroup(pos: string): PositionGroup {
  if (pos === "GK") return "Goalkeepers"
  if (["RB", "CB", "LB", "RWB", "LWB"].includes(pos)) return "Defenders"
  if (["DM", "CM", "AM", "RM", "LM"].includes(pos)) return "Midfielders"
  return "Forwards"
}

// ---------------------------------------------------------------------------
// Extra types + helpers
// ---------------------------------------------------------------------------

export interface MatchReports {
  homeReportHome: number | null
  homeReportAway: number | null
  awayReportHome: number | null
  awayReportAway: number | null
  homeTeamId: string
  awayTeamId: string | null
  tournamentId: string | null
}

export type MyTeam = TeamSummary & { myRole: "captain" | "manager" | "player" }

export interface TeamDetail extends TeamSummary {
  ownerId: string
  goalsFor: number
  goalsAgainst: number
  members: { id: string; name: string; image: string | null; role: string; jerseyNumber: number | null }[]
  players: Player[]
}

export interface Tournament {
  id: string
  name: string
  type: "league" | "knockout"
  matchFormat: string
  status: "registration" | "upcoming" | "active" | "completed" | "cancelled"
  location: string | null
  description: string | null
  prize: string | null
  maxTeams: number
  startDate: string
  endDate: string | null
  accentColor: string | null
  organizerId: string
}

export type TournamentEntry = TeamSummary & {
  entryStatus: "pending" | "approved" | "rejected"
  message: string | null
  appliedBy: string | null
  appliedAt: string
}

export interface TournamentListItem extends Tournament {
  teams: TeamSummary[]
  teamCount: number
  pendingCount: number
  matchCount: number
  completedCount: number
}

export interface StandingRow {
  position: number
  team: TeamSummary
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
  form: ("W" | "D" | "L")[]
}

export interface TournamentDetail extends Tournament {
  teams: TournamentEntry[]
  applications: TournamentEntry[]
  myEntry: { teamId: string; status: "pending" | "approved" } | null
  spotsLeft: number
  matches: (ApiMatch & MatchReports)[]
  standings: StandingRow[]
  isOrganizer: boolean
}

export const post = <T,>(path: string, body?: unknown) => api<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) })
export const patch = <T,>(path: string, body?: unknown) => api<T>(path, { method: "PATCH", body: JSON.stringify(body ?? {}) })
export const del = <T,>(path: string) => api<T>(path, { method: "DELETE" })

export const MANAGER_ROLES = ["captain", "manager"]
export const FORMATS = ["5-a-side", "6-a-side", "7-a-side", "9-a-side", "11-a-side"] as const
export const POSITIONS = Object.keys(POSITION_LABEL)

/**
 * Signed-in state that is safe to use during hydration.
 * - `ready`: Firebase has confirmed whether someone is signed in (don't show
 *   signed-out UI or redirect before this, or signed-in users see a flash).
 * - `signedIn`: there is a signed-in user (known from the remembered session
 *   straight away, then confirmed by Firebase).
 */
export function useSignedIn() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const authed = useAuthStore((s) => s.isAuthenticated)
  const authChecked = useAuthStore((s) => s.authChecked)
  const user = useAuthStore((s) => s.user)
  return { ready: mounted && authChecked, signedIn: mounted && authed, user: mounted ? user : null }
}

export function useMyTeams() {
  const { signedIn } = useSignedIn()
  const res = useApi<{ data: MyTeam[] }>(signedIn ? "/teams/mine" : null)
  return { ...res, teams: res.data?.data ?? [] }
}

/** Upload a file as multipart/form-data (field "file"). */
export async function uploadFile<T>(path: string, file: Blob, filename = "upload") {
  const token = await getIdToken()
  const form = new FormData()
  form.append("file", file, filename)
  let res: Response
  try {
    if (!apiConfigured()) throw new Error("not-configured")
    res = await fetch(`${apiUrl()}${path}`, {
      signal: AbortSignal.timeout(60_000),
      method: "POST",
      body: form,
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
  } catch (e) {
    throw networkError(e)
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body.error || `Upload failed (${res.status})`, res.status)
  return body as T
}

export const uploadTeamLogo = (teamId: string, blob: Blob) =>
  uploadFile<{ data: { logoUrl: string } }>(`/teams/${teamId}/logo`, blob, `logo.${blob.type.split("/")[1] ?? "png"}`)
