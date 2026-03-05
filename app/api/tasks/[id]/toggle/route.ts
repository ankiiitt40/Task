/**
 * app/api/tasks/[id]/toggle/route.ts
 *
 * PATCH /api/tasks/:id/toggle
 * Toggles a task's status between Pending and Completed.
 *
 * Security: We verify the task belongs to the requesting user
 * before updating, preventing users from toggling other users' tasks.
 */

import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { getAuthUser } from '@/lib/getAuthUser'
import { successResponse, errorResponse } from '@/lib/apiResponse'
import Task from '@/models/Task'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getAuthUser(req)
    if (!user) return errorResponse('Unauthorized.', 401)

    await connectDB()

    // Find the task and verify ownership in one query
    const task = await Task.findOne({ _id: params.id, userId: user.userId })
    if (!task) {
      return errorResponse('Task not found.', 404)
    }

    // Toggle: Pending → Completed, Completed → Pending
    task.status = task.status === 'Pending' ? 'Completed' : 'Pending'
    await task.save() // Triggers the updatedAt timestamp via Mongoose timestamps

    return successResponse(task)
  } catch (err) {
    console.error('[TOGGLE TASK ERROR]', err)
    return errorResponse('Internal server error.', 500)
  }
}
