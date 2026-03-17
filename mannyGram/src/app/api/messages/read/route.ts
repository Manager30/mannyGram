import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'
import { getAuthUser } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { userId } = await req.json()
    const currentUserId = await getAuthUser()

    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    await Message.updateMany(
      { sender: userId, recipient: currentUserId, read: false },
      { $set: { read: true } }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Mark as read error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
