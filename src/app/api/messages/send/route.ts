import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { recipientId, content } = await req.json()
    if (!recipientId || !content?.trim()) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    await connectDB()
    const mongoose = await import('mongoose')
    const db = mongoose.default.connection.db!
    const message = {
      senderId: token.userId as string,
      recipientId,
      content: content.trim(),
      createdAt: new Date(),
      read: false,
    }
    await db.collection('messages').insertOne(message)
    return NextResponse.json({ success: true, message })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}