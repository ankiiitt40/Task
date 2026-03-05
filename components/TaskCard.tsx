/**
 * components/TaskCard.tsx
 *
 * Individual task card displayed in the task list.
 * Shows title, description, status badge, creation time,
 * and a toggle button to change task status.
 */

'use client'

import { Task } from '@/lib/types'
import { StatusBadge } from './ui/StatusBadge'
import { Button } from './ui/Button'
import { CheckCircle2, Circle, Clock } from 'lucide-react'

interface TaskCardProps {
  task: Task
  onToggle: (taskId: string) => void
  isToggling: boolean
}

export function TaskCard({ task, onToggle, isToggling }: TaskCardProps) {
  const isCompleted = task.status === 'Completed'

  // Format the date in a human-readable way
  const formattedDate = new Date(task.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-300 ${
        isCompleted
          ? 'bg-white/[0.02] border-white/[0.05]'
          : 'bg-white/[0.04] border-white/[0.08] hover:border-indigo-500/30 hover:bg-white/[0.06]'
      }`}
    >
      {/* Left accent bar */}
      <div
        className={`absolute left-0 top-3 bottom-3 w-0.5 rounded-full transition-colors duration-300 ${
          isCompleted ? 'bg-emerald-500/40' : 'bg-indigo-500/60'
        }`}
      />

      <div className="px-5 py-4 pl-6">
        <div className="flex items-start gap-3">
          {/* Toggle button */}
          <button
            onClick={() => onToggle(task._id)}
            disabled={isToggling}
            className={`mt-0.5 flex-shrink-0 transition-all duration-200 hover:scale-110 disabled:opacity-50 ${
              isCompleted ? 'text-emerald-400' : 'text-white/30 hover:text-indigo-400'
            }`}
            title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>

          {/* Task content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h3
                className={`text-sm font-medium transition-colors duration-200 ${
                  isCompleted
                    ? 'text-white/40 line-through decoration-white/20'
                    : 'text-white/90'
                }`}
              >
                {task.title}
              </h3>
              <StatusBadge status={task.status} />
            </div>

            {task.description && (
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  isCompleted ? 'text-white/25' : 'text-white/45'
                }`}
              >
                {task.description}
              </p>
            )}

            {/* Footer */}
            <div className="mt-3 flex items-center gap-1.5 text-white/25">
              <Clock className="w-3 h-3" />
              <span className="text-xs">{formattedDate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
