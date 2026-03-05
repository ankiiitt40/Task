/**
 * lib/types.ts
 *
 * Shared TypeScript types used across the frontend.
 */

export type TaskStatus = 'Pending' | 'Completed'

export interface Task {
  _id: string
  title: string
  description?: string
  status: TaskStatus
  userId: string
  createdAt: string
  updatedAt: string
}

export type FilterTab = 'all' | 'pending' | 'completed'
