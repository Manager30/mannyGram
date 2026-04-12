import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const currentUserId = session.user.id

    await connectDB()

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, recipient: id },
        { sender: id, recipient: currentUserId }
      ]
    })
    .populate('sender', 'name username avatar')
    .populate('recipient', 'name username avatar')
    .sort({ createdAt: 1 })
    .lean()

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
