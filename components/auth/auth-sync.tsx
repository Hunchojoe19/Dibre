"use client"

import { useEffect } from "react"
import { getRedirectResult, onIdTokenChanged } from "firebase/auth"
import { TokenManager } from "@/lib/axios"
import { useAuthStore } from "@/lib/auth-store"
import { firebaseAuth } from "@/lib/firebase"

/**
 * Keeps the app's signed-in state in step with Firebase:
 * finishes Google redirect sign-ins, stores refreshed ID tokens (hourly),
 * and signs the app out if Firebase does.
 */
export function AuthSync() {
  useEffect(() => {
    const auth = firebaseAuth()
    const done = () => useAuthStore.setState({ authChecked: true })
    if (!auth) {
      // Firebase isn't configured: any remembered session is stale
      if (useAuthStore.getState().isAuthenticated) useAuthStore.getState().logout().finally(done)
      else done()
      return
    }
    // Reconcile the remembered session with Firebase before pages trust it
    auth
      .authStateReady()
      .then(async () => {
        const store = useAuthStore.getState()
        if (!auth.currentUser && store.isAuthenticated) await store.logout()
        else if (auth.currentUser && !store.isAuthenticated) await store.syncSession()
      })
      .finally(done)
    getRedirectResult(auth)
      .then((res) => res && useAuthStore.getState().syncSession())
      .catch(() => {})
    return onIdTokenChanged(auth, async (fbUser) => {
      const store = useAuthStore.getState()
      if (!fbUser) {
        if (store.isAuthenticated) await store.logout()
        return
      }
      if (store.isAuthenticated) TokenManager.setToken(await fbUser.getIdToken())
      else if (!store.isLoading) await store.syncSession()
    })
  }, [])
  return null
}
