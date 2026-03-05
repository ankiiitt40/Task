/**
 * components/AuthGuard.tsx
 *
 * Client-side route protection that redirects to /login
 * if no auth token is found.
 *
 * Works in tandem with the Next.js middleware:
 * - Middleware checks the session_active cookie (quick edge check)
 * - AuthGuard checks the actual token (client-side safety net)
 */

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from './AuthContext'
import { Loader2, Zap } from 'lucide-react'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // After hydration check, redirect if not authenticated
    if (!isLoading && !token) {
      router.replace('/login')
    }
  }, [token, isLoading, router])

  // Show a loading screen while checking localStorage
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Zap className="w-5 h-5 text-white" fill="currentColor" />
          </div>
          <Loader2 className="w-5 h-5 text-white/30 animate-spin" />
        </div>
      </div>
    )
  }

  // Don't render children if unauthenticated (redirect is in progress)
  if (!token) return null

  return <>{children}</>
}
