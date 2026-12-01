import { type NextRequest, NextResponse } from "next/server"

/**
 * Sign-in lives in the browser (Firebase), so pages are NOT protected here: a
 * server-side cookie check can't see the real Firebase session and used to bounce
 * signed-in people to /login for a moment. Protected pages use <RequireAuth>
 * (components/auth/require-auth.tsx) instead, which waits for Firebase.
 *
 * Only the legacy Next.js /api routes still need a bearer token.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname.startsWith("/api") && !pathname.startsWith("/api/auth") && !pathname.startsWith("/api/public")) {
    const token = request.headers.get("authorization")?.replace("Bearer ", "") || request.cookies.get("auth_token")?.value
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
}
