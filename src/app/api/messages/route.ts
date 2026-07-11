import User from '@/lib/models/User'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'
import Conversation from '@/lib/models/Conversation'

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { recipient, content } = body

    // Verify the sender is the authenticated user
    const senderId = session.user.id

    await connectDB()

    // Create the message
    const message = new Message({
      sender: senderId,
      recipient: recipient,
      content: content,
      read: false
    })

    await message.save()

    // Update or create conversation
    await Conversation.findOneAndUpdate(
      {
        participants: { $all: [senderId, recipient], $size: 2 }
      },
      {
        participants: [senderId, recipient],
        lastMessage: {
          content: content,
          sender: senderId,
          createdAt: new Date()
        },
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    )

    // Populate sender info for response
    await message.populate('sender', 'name username avatar')

    return NextResponse.json({
      message: {
        _id: message._id,
        sender: message.sender,
        recipient: message.recipient,
        content: message.content,
        read: message.read,
        createdAt: message.createdAt
      }
    })
  } catch (error) {
    console.error('Error sending message:', error)
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        {
          messages: [],
          success: false,
          error: 'Unauthorized',
        },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const conversationId = searchParams.get('conversationId')

    await connectDB()

    if (conversationId) {
      // Get messages for a specific conversation
      const messages = await Message.find({
        $or: [
          { sender: session.user.id, recipient: conversationId },
          { sender: conversationId, recipient: session.user.id }
        ]
      })
      .populate('sender', 'name username avatar')
      .populate('recipient', 'name username avatar')
      .sort({ createdAt: 1 })
      .lean()

      return NextResponse.json({ messages })
    } else {
      // Get all conversations for the user
      const conversations = await Conversation.find({
        participants: session.user.id
      })
      .populate('participants', 'name username avatar')
      .populate('lastMessage.sender', 'name username avatar')
      .sort({ updatedAt: -1 })
      .lean()

      // Add unread count for each conversation
      const conversationsWithUnread = await Promise.all(
        conversations.map(async (conv) => {
          const unreadCount = await Message.countDocuments({
            sender: { $ne: session.user.id },
            recipient: session.user.id,
            read: false,
            $or: conv.participants.map((p: any) => ({
              sender: p._id,
              recipient: session.user.id
            }))
          })

          const otherParticipant = conv.participants.find((p: any) => p._id.toString() !== session.user.id)

          return {
            _id: conv._id,
            user: otherParticipant,
            lastMessage: conv.lastMessage,
            unreadCount,
            updatedAt: conv.updatedAt
          }
        })
      )

      return NextResponse.json({ conversations: conversationsWithUnread })
    }
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json(
      {
        messages: [],
        success: false,
        error: 'Failed to fetch messages',
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=30' }
      }
    )
  }
}
