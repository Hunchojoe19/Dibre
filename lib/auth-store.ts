import { create } from "zustand"
import { persist } from "zustand/middleware"
import { TokenManager } from "./axios"
import { API_MISSING_MESSAGE, apiConfigured, authClient } from "./auth-client"
import type { User, AuthStore } from "@/types"

type BetterAuthUser = { id: string; email: string; name: string; role?: string | null; image?: string | null; createdAt?: Date | string; updatedAt?: Date | string }

const toUser = (u: BetterAuthUser): User => ({
  id: u.id,
  email: u.email,
  name: u.name,
  role: u.role ?? "user",
  image: u.image ?? undefined,
  createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : undefined,
})

const errorMessage = (err: { message?: string; code?: string; status?: number } | null | undefined, fallback: string) => {
  if (!apiConfigured()) return API_MISSING_MESSAGE
  // network failure / timeout come back with no HTTP status
  if (err && !err.status && !err.code) return "Can't reach Dibre right now. Please try again."
  return err?.message || fallback
}

const NETWORK_ERROR = () => (apiConfigured() ? "Can't reach Dibre right now — the server didn't respond. Please try again." : API_MISSING_MESSAGE)

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => {
      const finish = (user: User, token: string) => {
        TokenManager.setToken(token)
        TokenManager.setUser(user)
        set({ user, token, isAuthenticated: true, isLoading: false, error: null })
        return true
      }
      const fail = (message: string) => {
        set({ isLoading: false, error: message })
        return false
      }

      return {
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,

        login: async (email, password) => {
          if (!apiConfigured()) {
            fail(API_MISSING_MESSAGE)
            return false
          }
          set({ isLoading: true, error: null })
          try {
            const { data, error } = await authClient.signIn.email({ email, password })
            if (error || !data) return fail(errorMessage(error, "Invalid email or password"))
            return finish(toUser(data.user as BetterAuthUser), data.token)
          } catch {
            return fail(NETWORK_ERROR())
          }
        },

        register: async (email, password, name) => {
          if (!apiConfigured()) {
            fail(API_MISSING_MESSAGE)
            return false
          }
          set({ isLoading: true, error: null })
          try {
            const { data, error } = await authClient.signUp.email({ email, password, name })
            if (error || !data) return fail(errorMessage(error, "Couldn't create your account"))
            return finish(toUser(data.user as BetterAuthUser), data.token ?? "")
          } catch {
            return fail(NETWORK_ERROR())
          }
        },

        // Redirects the browser to Google; we come back on /auth/callback.
        loginWithGoogle: async (redirectTo = "/dashboard") => {
          if (!apiConfigured()) {
            fail(API_MISSING_MESSAGE)
            return
          }
          set({ isLoading: true, error: null })
          const origin = window.location.origin
          try {
            const { error } = await authClient.signIn.social({
              provider: "google",
              callbackURL: `${origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
              errorCallbackURL: `${origin}/login?error=google`,
              newUserCallbackURL: `${origin}/auth/callback?next=${encodeURIComponent(redirectTo)}&new=1`,
            })
            if (error) {
              // The API has no Google keys yet (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)
              if (error.code === "PROVIDER_NOT_FOUND" || /provider not found/i.test(error.message ?? ""))
                fail("Google sign-in isn't set up on this server yet. Use email for now.")
              else fail(errorMessage(error, "Google sign-in isn't available right now"))
            }
          } catch {
            fail(NETWORK_ERROR())
          }
        },

        // Called after the Google redirect, and on app load, to sync the session.
        syncSession: async () => {
          try {
            const { data } = await authClient.getSession()
            if (data?.user) return finish(toUser(data.user as BetterAuthUser), data.session.token)
          } catch {
            /* network error: keep whatever we had */
            return false
          }
          TokenManager.removeToken()
          set({ user: null, token: null, isAuthenticated: false, isLoading: false })
          return false
        },

        logout: async () => {
          try {
            await authClient.signOut()
          } catch {
            /* ignore */
          }
          TokenManager.removeToken()
          set({ user: null, token: null, isAuthenticated: false, isLoading: false })
        },

        setUser: (user: User, token: string) => {
          finish(user, token)
        },

        checkAuth: () => {
          const token = TokenManager.getToken()
          const user = TokenManager.getUser()
          set(token && user ? { user, token, isAuthenticated: true } : { user: null, token: null, isAuthenticated: false })
        },
      }
    },
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    },
  ),
)
