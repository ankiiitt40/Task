/**
 * lib/apiResponse.ts
 *
 * Consistent JSON response helpers for API routes.
 * Using Next.js NextResponse makes it easy to return typed responses.
 */

import { NextResponse } from 'next/server'

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status })
}
