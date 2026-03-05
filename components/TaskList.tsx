/**
 * components/TaskList.tsx
 *
 * Displays the list of tasks with filter tabs (All / Pending / Completed).
 *
 * Uses TanStack Query's useQuery to fetch tasks.
 * The query key includes the active filter, so switching tabs
 * automatically triggers a new fetch with the right status param.
 *
 * Uses useMutation for toggling task status optimistically.
 */

'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchTasks, toggleTask } from '@/lib/api'
import { FilterTab, Task } from '@/lib/types'
import { TaskCard } from './TaskCard'
import { Loader2, ListTodo, CheckCheck, Clock3 } from 'lucide-react'

// Filter tab configuration
const TABS: { key: FilterTab; label: string; icon: React.ReactNode }[] = [
  { key: 'all', label: 'All', icon: <ListTodo className="w-3.5 h-3.5" /> },
  { key: 'pending', label: 'Pending', icon: <Clock3 className="w-3.5 h-3.5" /> },
  { key: 'completed', label: 'Completed', icon: <CheckCheck className="w-3.5 h-3.5" /> },
]

export function TaskList() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all')
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const queryClient = useQueryClient()

  // Fetch tasks — query key includes the filter so it refetches on tab change
  const { data: tasks = [], isLoading, isError } = useQuery({
    queryKey: ['tasks', activeFilter],
    queryFn: () =>
      fetchTasks(activeFilter === 'all' ? undefined : activeFilter),
  })

  // Toggle mutation with optimistic update pattern
  const { mutate: toggle } = useMutation({
    mutationFn: toggleTask,
    onMutate: (taskId) => setTogglingId(taskId),
    onSuccess: () => {
      // Invalidate all task queries (affects all filter tabs)
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
    onSettled: () => setTogglingId(null),
  })

  // Count tasks for tab badges
  const allTasks: Task[] = queryClient.getQueryData(['tasks', 'all']) ?? []

  return (
    <div className="flex flex-col gap-4">
      {/* Filter tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.03] border border-white/[0.06] w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              activeFilter === tab.key
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-white/40 hover:text-white/70 hover:bg-white/[0.05]'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Task count */}
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium text-white/35 uppercase tracking-wider">
          {isLoading ? '...' : `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`}
        </h2>
      </div>

      {/* Task list content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
        </div>
      ) : isError ? (
        <div className="text-center py-16">
          <p className="text-sm text-red-400">Failed to load tasks. Please try again.</p>
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState filter={activeFilter} />
      ) : (
        <div className="flex flex-col gap-2.5 animate-fade-in">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggle={toggle}
              isToggling={togglingId === task._id}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState({ filter }: { filter: FilterTab }) {
  const messages: Record<FilterTab, { title: string; sub: string }> = {
    all: { title: 'No tasks yet', sub: 'Create your first task to get started.' },
    pending: { title: 'No pending tasks', sub: "You're all caught up!" },
    completed: { title: 'No completed tasks', sub: 'Complete a task to see it here.' },
  }

  const { title, sub } = messages[filter]

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-2">
      <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-2">
        <ListTodo className="w-5 h-5 text-white/20" />
      </div>
      <p className="text-sm font-medium text-white/50">{title}</p>
      <p className="text-xs text-white/25">{sub}</p>
    </div>
  )
}
