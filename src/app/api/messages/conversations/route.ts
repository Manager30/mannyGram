import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { auth } from '@/auth'

export async function GET(_req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ conversations: [] })
    const currentUserId = (session.user as any).id
    await connectDB()
    const mongoose = await import('mongoose')
    const db = mongoose.default.connection.db!
    const messages = await db.collection('messages').find({
      $or: [{ senderId: currentUserId }, { recipientId: currentUserId }]
    }).sort({ createdAt: -1 }).toArray()
    const seen = new Set<string>()
    const conversations: any[] = []
    for (const msg of messages) {
      const otherId = msg.senderId === currentUserId ? msg.recipientId : msg.senderId
      if (!seen.has(otherId)) {
        seen.add(otherId)
        const other = await User.findById(otherId).select('name username avatar').lean()
        if (other && (other as any).name) conversations.push({ user: other, lastMessage: msg })
      }
    }
    return NextResponse.json({ conversations })
  } catch (error) {
    console.error('Conversations error:', error)
    return NextResponse.json({ conversations: [] })
  }
}
