import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!
if (!MONGODB_URI) throw new Error('MONGODB_URI not defined')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = global as any
if (!g._mongoose) g._mongoose = { conn: null, promise: null }

export default async function connectDB() {
  if (g._mongoose.conn) return g._mongoose.conn
  if (!g._mongoose.promise) {
    g._mongoose.promise = mongoose.connect(MONGODB_URI)
  }
  g._mongoose.conn = await g._mongoose.promise

  // Register ALL models immediately to prevent MissingSchemaError
  if (!mongoose.models.User) {
    const { default: User } = await import('./models/User')
  }
  if (!mongoose.models.Post) {
    const { default: Post } = await import('./models/Post')
  }
  if (!mongoose.models.Story) {
    const { default: Story } = await import('./models/Story')
  }
  if (!mongoose.models.Message) {
    try { const { default: Message } = await import('./models/Message') } catch {}
  }
  if (!mongoose.models.Notification) {
    try { const { default: Notification } = await import('./models/Notification') } catch {}
  }

  return g._mongoose.conn
}
