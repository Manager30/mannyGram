export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Message from '@/lib/models/Message'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ conversations: [] })
    const currentUserId = (session.user as any).id || (session.user as any)._id
    if (!currentUserId) return NextResponse.json({ conversations: [] })

    await connectDB()

    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { recipient: currentUserId }]
    })
      .populate('sender', 'name username avatar isVerified')
      .populate('recipient', 'name username avatar isVerified')
      .sort({ createdAt: -1 })
      .lean()

    const conversationMap = new Map()

    for (const msg of messages) {
      const sender = msg.sender as any
      const recipient = msg.recipient as any
      if (!sender?._id || !recipient?._id) continue

      const partnerId =
        sender._id.toString() === currentUserId.toString()
          ? recipient._id.toString()
          : sender._id.toString()

      const partner =
        sender._id.toString() === currentUserId.toString() ? recipient : sender

      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          user: partner,
          lastMessage: msg,
          unreadCount: 0
        })
      }

      if (
        recipient._id.toString() === currentUserId.toString() &&
        !(msg as any).read
      ) {
        conversationMap.get(partnerId).unreadCount++
      }
    }

    return NextResponse.json({ conversations: Array.from(conversationMap.values()) })
  } catch (error: any) {
    console.error('Conversations error:', error)
    return NextResponse.json({ conversations: [] })
  }
}
