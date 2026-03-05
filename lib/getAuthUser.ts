/**
 * lib/getAuthUser.ts
 *
 * Extracts and verifies the JWT from the Authorization header.
 * Used inside protected API routes to identify the current user.
 */

import { NextRequest } from 'next/server'
import { verifyToken, JwtPayload } from './jwt'

export function getAuthUser(req: NextRequest): JwtPayload | null {
  // Expect: "Authorization: Bearer <token>"
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null

  const token = authHeader.slice(7) // Strip "Bearer " prefix
  return verifyToken(token)
}
