import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'
import User from '@/lib/models/User' // Ensure User schema is registered

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      console.error('❌ Messages: No session user ID')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const currentUserId = session.user.id

    console.log('📱 Messages fetch - currentUserId:', currentUserId, 'recipientId:', id)

    // Validate IDs are valid MongoDB ObjectIds
    if (!mongoose.Types.ObjectId.isValid(currentUserId)) {
      console.error('❌ Invalid currentUserId format:', currentUserId)
      return NextResponse.json({ error: 'Invalid user ID format' }, { status: 400 })
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.error('❌ Invalid recipient ID format:', id)
      return NextResponse.json({ error: 'Invalid recipient ID format' }, { status: 400 })
    }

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
  } catch (error: any) {
    console.error('❌ Error fetching messages:', error?.message || error)
    return NextResponse.json({ error: 'Server error', details: error?.message }, { status: 500 })
  }
}
