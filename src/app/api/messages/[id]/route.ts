import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { auth } from '@/auth'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const currentUserId = (session.user as any).id
    const { id } = await params
    await connectDB()
    const mongoose = await import('mongoose')
    const db = mongoose.default.connection.db!
    const messages = await db.collection('messages').find({
      $or: [
        { senderId: currentUserId, recipientId: id },
        { senderId: id, recipientId: currentUserId }
      ]
    }).sort({ createdAt: 1 }).limit(100).toArray()
    return NextResponse.json({ messages })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
