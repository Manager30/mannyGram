import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { getToken } from 'next-auth/jwt'
import User from '@/lib/models/User'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const currentUserId = token.userId as string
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
