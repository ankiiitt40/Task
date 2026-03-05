/**
 * lib/mongodb.ts
 *
 * Singleton pattern for MongoDB connection via Mongoose.
 * In Next.js, API routes run in a serverless-like environment, so we cache
 * the connection on the global object to avoid creating a new connection
 * on every function invocation during development (hot reloads).
 */

import mongoose from 'mongoose'

const MONGO_URI = process.env.MONGO_URI!

if (!MONGO_URI) {
  throw new Error('MONGO_URI is not defined in environment variables.')
}

// Extend globalThis to hold the cached connection across hot reloads
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: {
    conn: typeof mongoose | null
    promise: Promise<typeof mongoose> | null
  }
}

// Initialize the cache if it doesn't exist
const cached = global.mongooseCache ?? { conn: null, promise: null }
global.mongooseCache = cached

export async function connectDB(): Promise<typeof mongoose> {
  // Return existing connection if available
  if (cached.conn) return cached.conn

  // Reuse an in-progress connection promise (avoids duplicate connections)
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGO_URI, {
      bufferCommands: false,
    })
  }

  cached.conn = await cached.promise
  return cached.conn
}
