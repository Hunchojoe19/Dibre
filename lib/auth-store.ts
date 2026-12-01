import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth"
import { TokenManager } from "./axios"
import { API_MISSING_MESSAGE, apiConfigured, apiUrl, REQUEST_TIMEOUT_MS } from "./auth-client"
import { FIREBASE_MISSING_MESSAGE, firebaseAuth, firebaseConfigured, firebaseErrorMessage } from "./firebase"
import type { AuthStore, User } from "@/types"

/**
 * Sign-in is handled by Firebase Authentication (Google + email/password).
 * After Firebase signs the user in, we call the Dibre API's /me with the
 * Firebase ID token; the API creates/links the Dibre user and returns it.
 */

type ApiUser = { id: string; email: string; name: string; role?: string | null; image?: string | null }

const toUser = (u: ApiUser): User => ({
  id: u.id,
  email: u.email,
  name: u.name,
  role: u.role ?? "user",
  image: u.image ?? undefined,
})

class MeError extends Error {}

/** Where we remember the address a sign-in link was sent to (same-device completion). */
export const EMAIL_FOR_SIGN_IN = "dibre.emailForSignIn"
const NAME_FOR_SIGN_UP = "dibre.nameForSignUp"

/** Ask the API who we are (creates the Dibre user on first sign-in). */
async function fetchMe(fbUser: FirebaseUser, init?: { method?: string; body?: unknown }): Promise<{ user: User; token: string }> {
  if (!apiConfigured()) throw new MeError(API_MISSING_MESSAGE)
  const token = await fbUser.getIdToken()
  let res: Response
  try {
    res = await fetch(`${apiUrl()}/me`, {
      method: init?.method ?? "GET",
      headers: { Authorization: `Bearer ${token}`, ...(init?.body ? { "Content-Type": "application/json" } : {}) },
      body: init?.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new MeError("Can't reach Dibre right now — the server didn't respond. Please try again.")
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new MeError(body.error || `Sign-in failed (${res.status})`)
  return { user: toUser(body.user), token }
}

const messageFor = (e: unknown, fallback?: string) => (e instanceof MeError ? e.message : firebaseErrorMessage(e, fallback))

/** Firebase + API both configured? Returns an error message if not. */
function setupProblem() {
  if (!firebaseConfigured()) return FIREBASE_MISSING_MESSAGE
  if (!apiConfigured()) return API_MISSING_MESSAGE
  return null
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => {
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
      const clear = () => {
        TokenManager.removeToken()
        set({ user: null, token: null, isAuthenticated: false, isLoading: false })
      }

      return {
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        authChecked: false,

        login: async (email, password) => {
          const problem = setupProblem()
          if (problem) return fail(problem)
          set({ isLoading: true, error: null })
          try {
            const cred = await signInWithEmailAndPassword(firebaseAuth()!, email, password)
            const me = await fetchMe(cred.user)
            return finish(me.user, me.token)
          } catch (e) {
            return fail(messageFor(e, "Couldn't sign you in"))
          }
        },

        register: async (email, password, name) => {
          const problem = setupProblem()
          if (problem) return fail(problem)
          set({ isLoading: true, error: null })
          try {
            const cred = await createUserWithEmailAndPassword(firebaseAuth()!, email, password)
            await updateProfile(cred.user, { displayName: name }).catch(() => {})
            // Save the name on the Dibre profile too
            const me = await fetchMe(cred.user, { method: "PATCH", body: { name } })
            return finish(me.user, me.token)
          } catch (e) {
            return fail(messageFor(e, "Couldn't create your account"))
          }
        },

        // Google popup; falls back to a full-page redirect if the browser blocks popups.
        loginWithGoogle: async () => {
          const problem = setupProblem()
          if (problem) {
            fail(problem)
            return
          }
          set({ isLoading: true, error: null })
          const provider = new GoogleAuthProvider()
          provider.setCustomParameters({ prompt: "select_account" })
          try {
            const cred = await signInWithPopup(firebaseAuth()!, provider)
            const me = await fetchMe(cred.user)
            finish(me.user, me.token)
          } catch (e) {
            const code = (e as { code?: string })?.code
            if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
              await signInWithRedirect(firebaseAuth()!, provider) // comes back to /auth/callback via AuthSync
              return
            }
            fail(messageFor(e, "Google sign-in didn't work"))
          }
        },

        resetPassword: async (email) => {
          if (!firebaseConfigured()) return fail(FIREBASE_MISSING_MESSAGE)
          try {
            await sendPasswordResetEmail(firebaseAuth()!, email)
            set({ error: null })
            return true
          } catch (e) {
            return fail(messageFor(e, "Couldn't send the reset email"))
          }
        },

        sendSignInLink: async (email, opts) => {
          const problem = setupProblem()
          if (problem) return fail(problem)
          set({ isLoading: true, error: null })
          try {
            const next = opts?.next && opts.next.startsWith("/") ? opts.next : "/dashboard"
            await sendSignInLinkToEmail(firebaseAuth()!, email, {
              // The page that finishes sign-in. Its domain must be in Firebase → Authentication → Settings → Authorised domains.
              url: `${window.location.origin}/auth/email-link?next=${encodeURIComponent(next)}`,
              handleCodeInApp: true,
            })
            window.localStorage.setItem(EMAIL_FOR_SIGN_IN, email)
            if (opts?.name) window.localStorage.setItem(NAME_FOR_SIGN_UP, opts.name)
            else window.localStorage.removeItem(NAME_FOR_SIGN_UP)
            set({ isLoading: false, error: null })
            return true
          } catch (e) {
            return fail(messageFor(e, "Couldn't send the sign-in link"))
          }
        },

        completeSignInLink: async (email, link) => {
          const problem = setupProblem()
          if (problem) return fail(problem)
          set({ isLoading: true, error: null })
          try {
            const cred = await signInWithEmailLink(firebaseAuth()!, email, link)
            const name = window.localStorage.getItem(NAME_FOR_SIGN_UP)
            window.localStorage.removeItem(EMAIL_FOR_SIGN_IN)
            window.localStorage.removeItem(NAME_FOR_SIGN_UP)
            const isNew = getAdditionalUserInfo(cred)?.isNewUser
            if (name && isNew) await updateProfile(cred.user, { displayName: name }).catch(() => {})
            const me = await fetchMe(cred.user, name && isNew ? { method: "PATCH", body: { name } } : undefined)
            return finish(me.user, me.token)
          } catch (e) {
            return fail(messageFor(e, "That sign-in link didn't work"))
          }
        },

        // Re-sync with Firebase (on app load, after redirects, and when the token refreshes).
        syncSession: async () => {
          const auth = firebaseAuth()
          if (!auth) return false
          await auth.authStateReady()
          const fbUser = auth.currentUser
          if (!fbUser) {
            if (get().isAuthenticated) clear()
            return false
          }
          try {
            const current = get().user
            if (current && get().isAuthenticated) {
              // Already know who this is — just refresh the stored token
              finish(current, await fbUser.getIdToken())
              return true
            }
            const me = await fetchMe(fbUser)
            return finish(me.user, me.token)
          } catch (e) {
            fail(messageFor(e))
            return false
          }
        },

        logout: async () => {
          const auth = firebaseAuth()
          if (auth) await signOut(auth).catch(() => {})
          clear()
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
