import type React from "react"
// ============================================================================
// CENTRAL TYPES AND INTERFACES
// ============================================================================

// User and Authentication Types
export interface User {
  id: string
  email: string
  name: string
  role: string
  image?: string
  createdAt?: string
  updatedAt?: string
}

export interface AuthTokenPayload {
  userId: string
  email: string
  role: string
  iat: number
  exp: number
}

export interface AuthResponse {
  user: User
  token: string
  message?: string
}

// Core Entity Types
export interface Tournament {
  id: number
  name: string
  location: string
  startDate: string
  endDate: string
  teams: number
  status: string
  matches?: number[]
  teamIds?: number[]
  createdBy?: string
  createdAt?: string
  updatedAt?: string
}

export interface Match {
  id: number
  homeTeam: string
  awayTeam: string
  tournament: string
  date: string
  time: string
  venue: string
  status: string
  homeScore?: number
  awayScore?: number
  createdBy?: string
  createdAt?: string
  updatedAt?: string
}

export interface Team {
  id: number
  name: string
  logo?: string
  players: number
  tournaments: string[]
  wins: number
  draws: number
  losses: number
  createdBy?: string
  createdAt?: string
  updatedAt?: string
}

// API Response Types
export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  success: boolean
}

export interface ErrorResponse {
  error: string
  message?: string
  statusCode?: number
}

// Form Data Types
export interface TournamentFormData {
  name: string
  location: string
  startDate: string
  endDate: string
  teams: number
  status: string
}

export interface MatchFormData {
  homeTeam: string
  awayTeam: string
  tournament: string
  date: string
  time: string
  venue: string
  status: string
}

export interface TeamFormData {
  name: string
  logo: string
  players: number
  tournaments: string[]
  wins: number
  draws: number
  losses: number
}

export interface LoginFormData {
  email: string
  password: string
}

export interface SignupFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

// Store Types (Zustand)
export interface FootballStore {
  tournaments: Tournament[]
  matches: Match[]
  teams: Team[]

  // Tournament actions
  addTournament: (tournament: Omit<Tournament, "id">) => void
  updateTournament: (id: number, tournament: Partial<Tournament>) => void
  deleteTournament: (id: number) => void

  // Match actions
  addMatch: (match: Omit<Match, "id">) => void
  updateMatch: (id: number, match: Partial<Match>) => void
  deleteMatch: (id: number) => void
  updateMatchScore: (id: number, homeScore: number, awayScore: number) => void

  // Team actions
  addTeam: (team: Omit<Team, "id">) => void
  updateTeam: (id: number, team: Partial<Team>) => void
  deleteTeam: (id: number) => void

  // Helper functions
  getMatchesByTournament: (tournamentId: number) => Match[]
  getTeamsByTournament: (tournamentId: number) => Team[]
}

export interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  /** True once Firebase has confirmed whether someone is signed in (not persisted). */
  authChecked: boolean

  // Actions
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string) => Promise<boolean>
  loginWithGoogle: (redirectTo?: string) => Promise<void>
  resetPassword: (email: string) => Promise<boolean>
  /** Passwordless: email a one-time sign-in link (optionally with a name for new accounts). */
  sendSignInLink: (email: string, opts?: { name?: string; next?: string }) => Promise<boolean>
  /** Finish an email-link sign-in on /auth/email-link. */
  completeSignInLink: (email: string, link: string) => Promise<boolean>
  syncSession: () => Promise<boolean>
  logout: () => Promise<void>
  setUser: (user: User, token: string) => void
  checkAuth: () => void
}

// Component Props Types
export interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredRoles?: string[]
  fallback?: React.ReactNode
}

export interface FootballCarouselImage {
  src: string
  alt: string
  title: string
}

// API Query Parameters
export interface TournamentQueryParams {
  page?: number
  limit?: number
  search?: string
}

export interface MatchQueryParams {
  page?: number
  limit?: number
  tournament?: string
  status?: string
}

export interface TeamQueryParams {
  page?: number
  limit?: number
  search?: string
}

// Utility Types
export type TournamentStatus = "Planning" | "Registration Open" | "Upcoming" | "Active" | "Completed" | "Cancelled"
export type MatchStatus = "Scheduled" | "Live" | "Completed" | "Postponed" | "Cancelled"
export type UserRole = "admin" | "organizer" | "user"

// Request Types for API
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string
    email: string
    role: string
  }
}

// Statistics Types
export interface DashboardStats {
  tournaments: number
  upcomingMatches: number
  teams: number
  players: number
}

export interface TournamentProgress {
  id: number
  name: string
  teams: number
  matches: number
  completed: number
  progress: number
}

// Theme Types
export type Theme = "light" | "dark"

// Navigation Types
export interface NavItem {
  title: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
}

// Error Types
export interface FormError {
  field?: string
  message: string
}

export interface ValidationError {
  field: string
  message: string
}

// File Upload Types
export interface FileUpload {
  file: File
  preview?: string
  progress?: number
  error?: string
}

// Search and Filter Types
export interface SearchFilters {
  query?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  location?: string
}

// Notification Types
export interface Notification {
  id: string
  type: "success" | "error" | "warning" | "info"
  title: string
  message: string
  timestamp: Date
  read: boolean
}

// Export all types for easy importing
export type {
  // Re-export common React types for convenience
  React,
} from "react"
