import { NextResponse } from 'next/server'
import { auth } from '@/auth'
// import { prisma } from '@/lib/db/prisma'
// import { pusherServer } from '@/lib/pusher'

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { text, conversationId, senderId } = await req.json()

    // Verify the sender is the authenticated user
    if (senderId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // For now, return mock data
    // Uncomment below when you have Prisma and Pusher set up

    /*
    const message = await prisma.message.create({
      data: {
        text,
        conversationId,
        senderId,
        createdAt: new Date(),
      },
      include: { sender: true }
    })

    // Trigger real-time update
    await pusherServer.trigger(conversationId, 'new-message', message)

    return NextResponse.json(message)
    */

    // Mock response for now
    const mockMessage = {
      id: Date.now().toString(),
      text,
      conversationId,
      senderId,
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json(mockMessage)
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

    // For now, return mock data
    // Uncomment below when you have Prisma set up

    /*
    const messages = await prisma.message.findMany({
      where: { conversationId: conversationId || undefined },
      include: { sender: true },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json(messages)
    */

    // Mock messages
    const mockMessages = [
      {
        id: '1',
        text: 'Hey! How are you?',
        conversationId,
        senderId: 'user1',
        createdAt: new Date().toISOString(),
      },
    ]

    return NextResponse.json(mockMessages)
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
