import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'
import { getAuthUser } from '@/lib/auth'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const currentUserId = await getAuthUser()

    if (!currentUserId) {
      return NextResponse.json({ messages: [] })
    }

    const { userId } = await params

    await connectDB()

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, recipient: userId },
        { sender: userId, recipient: currentUserId }
      ]
    })
      .populate('sender', 'name username avatar')
      .populate('recipient', 'name username avatar')
      .sort({ createdAt: 1 })
      .lean()

    // Mark messages as read
    await Message.updateMany(
      { sender: userId, recipient: currentUserId, read: false },
      { read: true }
    )

    return NextResponse.json({ messages })
  } catch (error: any) {
    console.error('Messages GET error:', error)
    return NextResponse.json({ messages: [] })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const currentUserId = await getAuthUser()

    if (!currentUserId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { userId } = await params
    const body = await request.json()
    const { text } = body

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message cannot be empty' },
        { status: 400 }
      )
    }

    await connectDB()

    const message = await Message.create({
      sender: currentUserId,
      recipient: userId,
      text: text.trim(),
      read: false
    })

    await message.populate('sender', 'name username avatar')
    await message.populate('recipient', 'name username avatar')

    return NextResponse.json({ message })
  } catch (error: any) {
    console.error('Messages POST error:', error)
    return NextResponse.json(
      { error: 'Failed to send message', details: error.message },
      { status: 500 }
    )
  }
}