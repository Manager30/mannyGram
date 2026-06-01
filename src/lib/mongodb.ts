import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!
if (!MONGODB_URI) throw new Error('MONGODB_URI not defined')

 
const globalWithMongoose = global as typeof globalThis & { mongoose: any }
if (!globalWithMongoose.mongoose) globalWithMongoose.mongoose = { conn: null, promise: null }
const cached = globalWithMongoose.mongoose

export default async function connectDB() {
  if (cached.conn) return cached.conn
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then(m => m)
  }
  cached.conn = await cached.promise

  // Auto-register all models to prevent MissingSchemaError
  try {
    await import('@/lib/models/User')
    await import('@/lib/models/Post')
    await import('@/lib/models/Story')
    await import('@/lib/models/Message')
    await import('@/lib/models/Notification')
  } catch {}

  return cached.conn
}
