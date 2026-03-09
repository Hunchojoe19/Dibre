import api from "./axios"
import type {
  Tournament,
  Match,
  Team,
  User,
  ApiResponse,
  PaginatedResponse,
  TournamentQueryParams,
  MatchQueryParams,
  TeamQueryParams,
} from "@/types"

// Tournament API
export const tournamentApi = {
  getAll: (params?: TournamentQueryParams) => api.get<PaginatedResponse<Tournament>>("/tournaments", { params }),

  getById: (id: number) => api.get<ApiResponse<Tournament>>(`/tournaments/${id}`),

  create: (tournament: Omit<Tournament, "id" | "createdAt" | "updatedAt">) =>
    api.post<ApiResponse<Tournament>>("/tournaments", tournament),

  update: (id: number, tournament: Partial<Tournament>) =>
    api.put<ApiResponse<Tournament>>(`/tournaments/${id}`, tournament),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/tournaments/${id}`),

  getMatches: (id: number) => api.get<ApiResponse<Match[]>>(`/tournaments/${id}/matches`),

  getTeams: (id: number) => api.get<ApiResponse<Team[]>>(`/tournaments/${id}/teams`),
}

// Match API
export const matchApi = {
  getAll: (params?: MatchQueryParams) => api.get<PaginatedResponse<Match>>("/matches", { params }),

  getById: (id: number) => api.get<ApiResponse<Match>>(`/matches/${id}`),

  create: (match: Omit<Match, "id" | "createdAt" | "updatedAt">) => api.post<ApiResponse<Match>>("/matches", match),

  update: (id: number, match: Partial<Match>) => api.put<ApiResponse<Match>>(`/matches/${id}`, match),

  updateScore: (id: number, homeScore: number, awayScore: number) =>
    api.patch<ApiResponse<Match>>(`/matches/${id}/score`, { homeScore, awayScore }),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/matches/${id}`),
}

// Team API
export const teamApi = {
  getAll: (params?: TeamQueryParams) => api.get<PaginatedResponse<Team>>("/teams", { params }),

  getById: (id: number) => api.get<ApiResponse<Team>>(`/teams/${id}`),

  create: (team: Omit<Team, "id" | "createdAt" | "updatedAt">) => api.post<ApiResponse<Team>>("/teams", team),

  update: (id: number, team: Partial<Team>) => api.put<ApiResponse<Team>>(`/teams/${id}`, team),

  delete: (id: number) => api.delete<ApiResponse<null>>(`/teams/${id}`),

  getMatches: (id: number) => api.get<ApiResponse<Match[]>>(`/teams/${id}/matches`),
}

// User API
export const userApi = {
  getProfile: () => api.get<ApiResponse<User>>("/users/profile"),

  updateProfile: (user: Partial<User>) => api.put<ApiResponse<User>>("/users/profile", user),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<ApiResponse<null>>("/users/change-password", { currentPassword, newPassword }),
}

// Auth API
export const authApi = {
  register: (userData: { email: string; password: string; name: string }) =>
    api.post<ApiResponse<User>>("/auth/register", userData),

  forgotPassword: (email: string) => api.post<ApiResponse<null>>("/auth/forgot-password", { email }),

  resetPassword: (token: string, password: string) =>
    api.post<ApiResponse<null>>("/auth/reset-password", { token, password }),
}

export default api
