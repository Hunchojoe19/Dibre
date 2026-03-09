import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { FootballStore } from "@/types"

// Create store with persistence
export const useFootballStore = create<FootballStore>()(
  persist(
    (set, get) => ({
      tournaments: [],
      matches: [],
      teams: [],

      // Tournament actions
      addTournament: (tournament) =>
        set((state) => ({
          tournaments: [...state.tournaments, { ...tournament, id: Date.now() }],
        })),

      updateTournament: (id, tournament) =>
        set((state) => ({
          tournaments: state.tournaments.map((t) => (t.id === id ? { ...t, ...tournament } : t)),
        })),

      deleteTournament: (id) =>
        set((state) => ({
          tournaments: state.tournaments.filter((t) => t.id !== id),
        })),

      // Match actions
      addMatch: (match) =>
        set((state) => ({
          matches: [...state.matches, { ...match, id: Date.now() }],
        })),

      updateMatch: (id, match) =>
        set((state) => ({
          matches: state.matches.map((m) => (m.id === id ? { ...m, ...match } : m)),
        })),

      deleteMatch: (id) =>
        set((state) => ({
          matches: state.matches.filter((m) => m.id !== id),
        })),

      updateMatchScore: (id, homeScore, awayScore) =>
        set((state) => ({
          matches: state.matches.map((m) => (m.id === id ? { ...m, homeScore, awayScore, status: "Completed" } : m)),
        })),

      // Team actions
      addTeam: (team) =>
        set((state) => ({
          teams: [...state.teams, { ...team, id: Date.now() }],
        })),

      updateTeam: (id, team) =>
        set((state) => ({
          teams: state.teams.map((t) => (t.id === id ? { ...t, ...team } : t)),
        })),

      deleteTeam: (id) =>
        set((state) => ({
          teams: state.teams.filter((t) => t.id !== id),
        })),

      // Helper functions
      getMatchesByTournament: (tournamentId) => {
        const tournament = get().tournaments.find((t) => t.id === tournamentId)
        if (!tournament) return []
        return get().matches.filter((m) => m.tournament === tournament.name)
      },

      getTeamsByTournament: (tournamentId) => {
        const tournament = get().tournaments.find((t) => t.id === tournamentId)
        if (!tournament) return []
        return get().teams.filter((t) => t.tournaments.includes(tournament.name))
      },
    }),
    {
      name: "football-organizer-storage",
    },
  ),
)
