import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getToken } from 'next-auth/jwt'

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const currentUserId = token.userId as string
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
        if (other) conversations.push({ user: other, lastMessage: msg })
      }
    }
    return NextResponse.json({ conversations })
  } catch (error) {
    console.error('Conversations error:', error)
    return NextResponse.json({ conversations: [] })
  }
}