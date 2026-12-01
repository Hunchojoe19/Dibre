"use client"

import { useCallback, useEffect, useState } from "react"
import { apiUrl } from "./auth-client"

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

export interface ApiMatchDetail extends ApiMatch {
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

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
  let res: Response
  try {
    res = await fetch(`${apiUrl()}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    })
  } catch {
    throw new ApiError(`Can't reach the Dibre API at ${apiUrl()}`, 0, true)
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body.error || `Request failed (${res.status})`, res.status)
  return body as T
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
