/**
 * lib/api.ts
 *
 * API client functions that call our Next.js API routes.
 * These are used as the `queryFn` and `mutationFn` in TanStack Query hooks.
 * Each function reads the token from localStorage to attach to requests.
 */

import { Task } from './types'

/** Get auth headers for protected API calls */
function authHeaders(): HeadersInit {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

/** Generic error handler — throws with the server's error message */
async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json()
  if (!json.success) {
    throw new Error(json.error || 'Something went wrong')
  }
  return json.data as T
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function registerUser(email: string, password: string) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  return handleResponse<{ token: string; user: { id: string; email: string } }>(res)
}

export async function loginUser(email: string, password: string) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  return handleResponse<{ token: string; user: { id: string; email: string } }>(res)
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

/** Fetch tasks, optionally filtered by status */
export async function fetchTasks(status?: 'pending' | 'completed'): Promise<Task[]> {
  const url = status ? `/api/tasks?status=${status}` : '/api/tasks'
  const res = await fetch(url, { headers: authHeaders() })
  return handleResponse<Task[]>(res)
}

/** Create a new task */
export async function createTask(data: {
  title: string
  description?: string
}): Promise<Task> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  })
  return handleResponse<Task>(res)
}

/** Toggle a task's status between Pending and Completed */
export async function toggleTask(taskId: string): Promise<Task> {
  const res = await fetch(`/api/tasks/${taskId}/toggle`, {
    method: 'PATCH',
    headers: authHeaders(),
  })
  return handleResponse<Task>(res)
}
