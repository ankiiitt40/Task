/**
 * app/api/auth/register/route.ts
 *
 * POST /api/auth/register
 * Creates a new user account.
 *
 * Flow:
 * 1. Validate input (email + password)
 * 2. Check if email already exists
 * 3. Hash password with bcrypt
 * 4. Save user to MongoDB
 * 5. Return JWT token so user is immediately logged in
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

    // Basic input validation
    if (!email || !password) {
      return errorResponse('Email and password are required.', 400)
    }
    if (password.length < 6) {
      return errorResponse('Password must be at least 6 characters.', 400)
    }

    await connectDB()

    // Prevent duplicate accounts
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return errorResponse('An account with this email already exists.', 409)
    }

    // Hash the password — bcrypt salt rounds of 12 is a good balance of security vs speed
    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
    })

    // Sign a JWT containing just userId and email
    const token = signToken({ userId: user._id.toString(), email: user.email })

    return successResponse(
      {
        token,
        user: { id: user._id, email: user.email },
      },
      201
    )
  } catch (err) {
    console.error('[REGISTER ERROR]', err)
    return errorResponse('Internal server error.', 500)
  }
}
