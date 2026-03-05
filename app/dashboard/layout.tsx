/**
 * app/dashboard/layout.tsx
 *
 * Dashboard layout — wraps all dashboard pages with:
 * - AuthProvider (provides useAuth() context)
 * - AuthGuard (client-side check that user is logged in)
 * - Navbar
 */

import { AuthProvider } from '@/components/AuthContext'
import { AuthGuard } from '@/components/AuthGuard'
import { Navbar } from '@/components/Navbar'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <AuthGuard>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
        </div>
      </AuthGuard>
    </AuthProvider>
  )
}
