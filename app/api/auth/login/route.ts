/**
 * app/api/auth/login/route.ts
 *
 * POST /api/auth/login
 * Authenticates an existing user.
 *
 * Flow:
 * 1. Validate input
 * 2. Find user by email
 * 3. Compare password with bcrypt
 * 4. Return JWT token on success
 */

import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import { signToken } from '@/lib/jwt'
import { successResponse, errorResponse } from '@/lib/apiResponse'
import User from '@/models/User'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password } = body

    if (!email || !password) {
      return errorResponse('Email and password are required.', 400)
    }

    await connectDB()

    // Find user by email (we store emails lowercase)
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      // Use a generic message to avoid leaking whether the email exists
      return errorResponse('Invalid email or password.', 401)
    }

    // Compare the submitted password against the stored hash
    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      return errorResponse('Invalid email or password.', 401)
    }

    const token = signToken({ userId: user._id.toString(), email: user.email })

    return successResponse({
      token,
      user: { id: user._id, email: user.email },
    })
  } catch (err) {
    console.error('[LOGIN ERROR]', err)
    return errorResponse('Internal server error.', 500)
  }
}
