/**
 * app/dashboard/page.tsx
 *
 * Main dashboard page — shows stats header, task creation form,
 * and the task list with filter tabs.
 *
 * This is a client component because it uses useAuth() and
 * TanStack Query hooks via child components.
 */

'use client'

import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/components/AuthContext'
import { CreateTaskForm } from '@/components/CreateTaskForm'
import { TaskList } from '@/components/TaskList'
import { fetchTasks } from '@/lib/api'
import { CheckCheck, Clock3, ListTodo, Sparkles } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()

  // Fetch all tasks for the stats header
  const { data: allTasks = [] } = useQuery({
    queryKey: ['tasks', 'all'],
    queryFn: () => fetchTasks(),
  })

  // Compute stats from the task list
  const totalCount = allTasks.length
  const pendingCount = allTasks.filter((t) => t.status === 'Pending').length
  const completedCount = allTasks.filter((t) => t.status === 'Completed').length
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  // Extract first name from email for a friendly greeting
  const firstName = user?.email.split('@')[0] ?? 'there'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Page header */}
      <div className="mb-8 animate-slide-up">
        <div className="flex items-center gap-2 text-xs text-indigo-400 font-medium mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Dashboard
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Hey, {firstName} 👋
        </h1>
        <p className="text-sm text-white/40 mt-1">
          {pendingCount > 0
            ? `You have ${pendingCount} pending task${pendingCount > 1 ? 's' : ''} to complete.`
            : totalCount > 0
            ? "You're all caught up! Great work."
            : "Let's get started — add your first task below."}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-8 animate-fade-in">
        <StatCard
          icon={<ListTodo className="w-4 h-4 text-white/50" />}
          label="Total"
          value={totalCount}
          color="default"
        />
        <StatCard
          icon={<Clock3 className="w-4 h-4 text-amber-400" />}
          label="Pending"
          value={pendingCount}
          color="amber"
        />
        <StatCard
          icon={<CheckCheck className="w-4 h-4 text-emerald-400" />}
          label="Done"
          value={completedCount}
          sub={totalCount > 0 ? `${completionRate}%` : undefined}
          color="emerald"
        />
      </div>

      {/* Main content: 2-column on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* Left: Create task form */}
        <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>
          <CreateTaskForm />
        </div>

        {/* Right: Task list */}
        <div className="animate-slide-up" style={{ animationDelay: '150ms' }}>
          <TaskList />
        </div>
      </div>
    </div>
  )
}

// ─── Stat card sub-component ──────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number
  sub?: string
  color: 'default' | 'amber' | 'emerald'
}

function StatCard({ icon, label, value, sub, color }: StatCardProps) {
  const colorMap = {
    default: 'bg-white/[0.03] border-white/[0.07]',
    amber: 'bg-amber-500/[0.05] border-amber-500/[0.15]',
    emerald: 'bg-emerald-500/[0.05] border-emerald-500/[0.15]',
  }

  return (
    <div
      className={`rounded-xl border p-4 flex flex-col gap-2 ${colorMap[color]}`}
    >
      <div className="flex items-center justify-between">
        {icon}
        {sub && (
          <span className="text-xs font-medium text-emerald-400">{sub}</span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        <p className="text-xs text-white/35 mt-0.5">{label}</p>
      </div>
    </div>
  )
}
