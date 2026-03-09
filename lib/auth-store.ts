import { create } from "zustand"
import { persist } from "zustand/middleware"
import { TokenManager } from "./axios"
import type { User, AuthStore } from "@/types"

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          })

          if (response.ok) {
            const data = await response.json()
            const { user, token } = data

            // Store in localStorage
            TokenManager.setToken(token)
            TokenManager.setUser(user)

            // Update store
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            })

            return true
          } else {
            set({ isLoading: false })
            return false
          }
        } catch (error) {
          console.error("Login error:", error)
          set({ isLoading: false })
          return false
        }
      },

      register: async (email: string, password: string, name: string) => {
        set({ isLoading: true })
        try {
          const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name }),
          })

          if (response.ok) {
            const data = await response.json()
            const { user, token } = data

            // Store in localStorage
            TokenManager.setToken(token)
            TokenManager.setUser(user)

            // Update store
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            })

            return true
          } else {
            set({ isLoading: false })
            return false
          }
        } catch (error) {
          console.error("Register error:", error)
          set({ isLoading: false })
          return false
        }
      },

      logout: () => {
        TokenManager.removeToken()
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      setUser: (user: User, token: string) => {
        TokenManager.setToken(token)
        TokenManager.setUser(user)
        set({
          user,
          token,
          isAuthenticated: true,
        })
      },

      checkAuth: () => {
        const token = TokenManager.getToken()
        const user = TokenManager.getUser()

        if (token && user) {
          set({
            user,
            token,
            isAuthenticated: true,
          })
        } else {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          })
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
