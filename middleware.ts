/**
 * middleware.ts (root level)
 *
 * Next.js Edge Middleware runs before every matched request.
 * Here we protect the /dashboard route by verifying the JWT stored
 * in the Authorization header via a cookie or redirect if missing.
 *
 * Since we're using localStorage on the client, the middleware checks
 * for a special cookie that the client sets, OR we redirect to /login
 * and let the client-side AuthGuard component handle protection.
 *
 * NOTE: For a more robust setup you'd use httpOnly cookies.
 * This implementation uses a "logged_in" cookie (set by client) as
 * a lightweight signal — the actual token is validated server-side per API call.
 */

import { NextRequest, NextResponse } from 'next/server'

// Routes that require authentication
const PROTECTED_ROUTES = ['/dashboard']
// Routes that should redirect to dashboard if already logged in
const AUTH_ROUTES = ['/login', '/register']

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Check for our lightweight session cookie
  const isLoggedIn = req.cookies.has('session_active')

  // Redirect logged-in users away from auth pages
  if (AUTH_ROUTES.some((r) => pathname.startsWith(r)) && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Redirect unauthenticated users away from protected pages
  if (PROTECTED_ROUTES.some((r) => pathname.startsWith(r)) && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
}

export const config = {
  // Apply middleware only to these paths (skip static files, API, etc.)
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
