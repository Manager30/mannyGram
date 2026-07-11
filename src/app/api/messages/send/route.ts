import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { auth } from '@/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const userId = (session.user as any).id
    const { recipientId, content } = await req.json()
    if (!recipientId || !content?.trim()) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    await connectDB()
    const mongoose = await import('mongoose')
    const db = mongoose.default.connection.db!
    const message = { senderId: userId, recipientId, content: content.trim(), createdAt: new Date(), read: false }
    const result = await db.collection('messages').insertOne(message)
    return NextResponse.json({ success: true, message: { ...message, _id: result.insertedId } })
  } catch (error) {
    console.error('Message send error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
