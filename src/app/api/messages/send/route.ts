import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'
import User from '@/lib/models/User' // Ensure User schema is registered

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const userId = (session.user as any).id || (session.user as any)._id
    if (!userId) {
      return NextResponse.json({ error: 'User ID missing' }, { status: 401 })
    }

    // Validate user ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ error: 'Invalid user ID format' }, { status: 400 })
    }

    const body = await request.json()
    const recipientId = body.recipient || body.recipientId || body.to || body.userId
    const messageText = body.content || body.text || body.message || body.msg

    if (!recipientId) {
      return NextResponse.json({ 
        error: 'Recipient required', 
        received: Object.keys(body) 
      }, { status: 400 })
    }

    // Validate recipient ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(recipientId)) {
      return NextResponse.json({ error: 'Invalid recipient ID format' }, { status: 400 })
    }

    if (!messageText?.trim()) {
      return NextResponse.json({ 
        error: 'Message text required', 
        received: Object.keys(body) 
      }, { status: 400 })
    }

    await connectDB()

    // Simple message creation - NO Conversation model to avoid MongoDB error
    const message = await Message.create({
      sender: userId,
      recipient: recipientId,
      content: messageText.trim(),
      read: false
    })

    await message.populate('sender', 'name username avatar')
    await message.populate('recipient', 'name username avatar')

    return NextResponse.json({ 
      success: true, 
      message 
    })

  } catch (error: any) {
    console.error('Send message error:', error)
    return NextResponse.json({ 
      error: 'Failed to send message', 
      details: error.message 
    }, { status: 500 })
  }
}
