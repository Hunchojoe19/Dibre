"use client"

import { useEffect } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { type Partner, useApi, useSignedIn } from "./dibre-api"

/**
 * Which account the user is acting as: their personal (player / captain)
 * account, or one of the partner accounts (club, academy, scout…) they own.
 */
export type ActiveAccount = { kind: "personal" } | { kind: "partner"; partnerId: string }

interface AccountState {
  active: ActiveAccount
  /** The user's partner accounts (null until loaded). Shared by every component. */
  partners: Partner[] | null
  setActive: (a: ActiveAccount) => void
  setPartners: (p: Partner[]) => void
  addPartner: (p: Partner) => void
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      active: { kind: "personal" },
      partners: null,
      setActive: (active) => set({ active }),
      setPartners: (partners) => set({ partners }),
      addPartner: (p) => set((s) => ({ partners: [...(s.partners ?? []).filter((x) => x.id !== p.id), p] })),
    }),
    { name: "dibre-active-account", partialize: (s) => ({ active: s.active }) },
  ),
)

/** The signed-in user's partner accounts + which account is active. */
export function useAccounts() {
  const { signedIn } = useSignedIn()
  const res = useApi<{ data: Partner[] }>(signedIn ? "/grassroots/partners/mine" : null)
  const { active, setActive, partners: stored, setPartners } = useAccountStore()

  useEffect(() => {
    if (res.data) setPartners(res.data.data)
  }, [res.data, setPartners])

  const partners = stored ?? []
  const activePartner = active.kind === "partner" ? partners.find((p) => p.id === active.partnerId) ?? null : null

  // The partner account no longer exists (or you signed in as someone else) → personal
  useEffect(() => {
    if (active.kind === "partner" && stored && !stored.some((p) => p.id === active.partnerId)) setActive({ kind: "personal" })
  }, [active, stored, setActive])

  return {
    partners,
    loading: stored === null,
    reload: res.reload,
    active,
    activePartner,
    isPartner: !!activePartner,
    switchTo: setActive,
  }
}
