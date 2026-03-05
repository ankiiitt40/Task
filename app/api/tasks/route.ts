/**
 * app/api/tasks/route.ts
 *
 * GET  /api/tasks               — fetch all tasks for the authenticated user
 * GET  /api/tasks?status=pending   — filter by Pending status
 * GET  /api/tasks?status=completed — filter by Completed status
 * POST /api/tasks               — create a new task
 *
 * All routes are protected: they require a valid JWT in the Authorization header.
 */

import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { getAuthUser } from '@/lib/getAuthUser'
import { successResponse, errorResponse } from '@/lib/apiResponse'
import Task from '@/models/Task'

// ─── GET /api/tasks ──────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    // Verify the JWT and extract user info
    const user = getAuthUser(req)
    if (!user) return errorResponse('Unauthorized.', 401)

    await connectDB()

    // Build the query — always scoped to the current user
    const query: Record<string, unknown> = { userId: user.userId }

    // Optional status filter from query string: ?status=pending|completed
    const statusParam = req.nextUrl.searchParams.get('status')
    if (statusParam === 'pending') query.status = 'Pending'
    if (statusParam === 'completed') query.status = 'Completed'

    // Sort by newest first
    const tasks = await Task.find(query).sort({ createdAt: -1 }).lean()

    return successResponse(tasks)
  } catch (err) {
    console.error('[GET TASKS ERROR]', err)
    return errorResponse('Internal server error.', 500)
  }
}

// ─── POST /api/tasks ─────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const user = getAuthUser(req)
    if (!user) return errorResponse('Unauthorized.', 401)

    const body = await req.json()
    const { title, description } = body

    if (!title?.trim()) {
      return errorResponse('Title is required.', 400)
    }

    await connectDB()

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || undefined,
      status: 'Pending', // New tasks always start as Pending
      userId: user.userId,
    })

    return successResponse(task, 201)
  } catch (err) {
    console.error('[CREATE TASK ERROR]', err)
    return errorResponse('Internal server error.', 500)
  }
}
