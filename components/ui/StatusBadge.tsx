/**
 * components/ui/StatusBadge.tsx
 *
 * Pill badge showing task status with color coding.
 */

import { TaskStatus } from '@/lib/types'

export function StatusBadge({ status }: { status: TaskStatus }) {
  const styles: Record<TaskStatus, string> = {
    Pending:
      'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    Completed:
      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  }

  const dots: Record<TaskStatus, string> = {
    Pending: 'bg-amber-400',
    Completed: 'bg-emerald-400',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  )
}
