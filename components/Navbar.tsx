/**
 * components/Navbar.tsx
 *
 * Top navigation bar for the dashboard.
 * Displays the app logo, current user email, and a logout button.
 */

'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from './AuthContext'
import { Button } from './ui/Button'
import { LogOut, Zap } from 'lucide-react'

export function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()

  function handleLogout() {
    logout()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#0a0a0f]/80 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Zap className="w-4 h-4 text-white" fill="currentColor" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-white">
            TaskPortal
          </span>
        </div>

        {/* User info + logout */}
        <div className="flex items-center gap-3">
          {user && (
            <span className="text-xs text-white/40 hidden sm:block">
              {user.email}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
