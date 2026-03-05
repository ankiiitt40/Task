/**
 * lib/jwt.ts
 *
 * Helper functions for signing and verifying JWT tokens.
 * We keep the payload minimal: just the userId so tokens stay small.
 */

import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET!

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined in environment variables.')
}

export interface JwtPayload {
  userId: string
  email: string
}

/** Sign a JWT token that expires in 7 days */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

/** Verify a JWT token and return the decoded payload, or null if invalid */
export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}
