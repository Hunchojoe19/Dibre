import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const token =
    request.cookies.get("auth_token")?.value ||
    request.cookies.get("dibre.session_token")?.value ||
    request.cookies.get("__Secure-dibre.session_token")?.value ||
    request.headers.get("authorization")?.replace("Bearer ", "")
  const isAuthPage = request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/signup")

  // Sign-in landing pages (Google redirect, email link) run before we have stored a token
  if (request.nextUrl.pathname.startsWith("/auth/")) {
    return NextResponse.next()
  }
  const isApiAuthRoute = request.nextUrl.pathname.startsWith("/api/auth")
  const isPublicApiRoute = request.nextUrl.pathname.startsWith("/api/public")
  const isPublicRoute =
    request.nextUrl.pathname === "/" ||
    request.nextUrl.pathname.startsWith("/tournaments") ||
    request.nextUrl.pathname.startsWith("/matches") ||
    request.nextUrl.pathname.startsWith("/teams")

  // Allow auth API routes
  if (isApiAuthRoute) {
    return NextResponse.next()
  }

  // Allow public API routes
  if (isPublicApiRoute) {
    return NextResponse.next()
  }

  // Allow public routes (but not create pages)
  if (isPublicRoute && !request.nextUrl.pathname.includes("/create")) {
    return NextResponse.next()
  }

  // Note: we don't bounce /login or /signup to the dashboard here. The auth_token
  // cookie can be stale (signed out of Firebase, expired token), which used to send
  // people to the dashboard instead of the login form. The pages check the real
  // Firebase session themselves.

  // Protect API routes (except auth and public routes)
  if (request.nextUrl.pathname.startsWith("/api") && !isApiAuthRoute && !isPublicApiRoute) {
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  // Protect dashboard and other authenticated routes
  if (
    !isAuthPage &&
    !isPublicRoute &&
    !token &&
    (request.nextUrl.pathname.startsWith("/dashboard") ||
      request.nextUrl.pathname.startsWith("/tournaments/create") ||
      request.nextUrl.pathname.startsWith("/matches/create") ||
      request.nextUrl.pathname.startsWith("/teams/create") ||
      request.nextUrl.pathname.startsWith("/profile") ||
      request.nextUrl.pathname.startsWith("/settings"))
  ) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Protect create routes (require authentication)
  if (request.nextUrl.pathname.includes("/create") && !token) {
    return NextResponse.redirect(new URL("/login", request.url))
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
