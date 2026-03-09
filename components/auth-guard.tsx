"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { TokenManager } from "@/lib/axios"
import type { AuthGuardProps } from "@/types"

export function AuthGuard({ children, requireAuth = true, requiredRoles = [], fallback = null }: AuthGuardProps) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      const isAuthenticated = TokenManager.isAuthenticated()
      const user = TokenManager.getUser()

      if (requireAuth && !isAuthenticated) {
        router.push("/login")
        return
      }

      if (requiredRoles.length > 0 && user && !requiredRoles.includes(user.role)) {
        router.push("/dashboard") // Redirect to dashboard if insufficient permissions
        return
      }

      setIsAuthorized(true)
      setIsLoading(false)
    }

    checkAuth()
  }, [requireAuth, requiredRoles, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthorized) {
    return fallback || null
  }

  return <>{children}</>
}
