import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import type { AuthTokenPayload, AuthenticatedRequest } from "@/types"

const JWT_SECRET = "your-super-secret-jwt-key" // In production, use environment variable

function verifyToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload
  } catch (error) {
    return null
  }
}

export function withAuth(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return async (req: AuthenticatedRequest) => {
    try {
      const authHeader = req.headers.get("authorization")

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return NextResponse.json({ error: "Unauthorized - No token provided" }, { status: 401 })
      }

      const token = authHeader.substring(7) // Remove "Bearer " prefix
      const payload = verifyToken(token)

      if (!payload) {
        return NextResponse.json({ error: "Unauthorized - Invalid token" }, { status: 401 })
      }

      // Add user info to request
      req.user = {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      }

      return handler(req)
    } catch (error) {
      console.error("Auth middleware error:", error)
      return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
  }
}

export function withRole(roles: string[]) {
  return (handler: (req: AuthenticatedRequest) => Promise<NextResponse>) =>
    withAuth(async (req: AuthenticatedRequest) => {
      if (!req.user || !roles.includes(req.user.role)) {
        return NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 })
      }
      return handler(req)
    })
}

// Helper function to extract user from request in API routes
export function getUserFromRequest(req: AuthenticatedRequest) {
  return req.user
}
