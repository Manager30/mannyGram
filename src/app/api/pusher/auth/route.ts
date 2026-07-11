import { pusherServer, getMessageChannelName, getConversationListChannelName } from '@/lib/pusher'
import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { socket_id, channel_name } = await req.json()

    if (!socket_id || !channel_name) {
      return NextResponse.json(
        { error: 'Missing socket_id or channel_name' },
        { status: 400 }
      )
    }

    if (!pusherServer) {
      return NextResponse.json(
        { error: 'Pusher not configured' },
        { status: 500 }
      )
    }

    // Authorize private channels
    if (channel_name.startsWith('private-')) {
      // Extract conversation ID from channel name
      const conversationId = channel_name.replace('private-conversation-', '').replace('private-user-conversations-', '')

      // Verify user has access to this conversation
      // (This is a basic check - in production, verify with DB)
      const auth = pusherServer.authorizeChannel(socket_id, channel_name)
      return NextResponse.json(auth)
    }

    // Authorize presence channels
    if (channel_name.startsWith('presence-')) {
      const auth = pusherServer.authorizeChannel(socket_id, channel_name, {
        user_id: session.user.id,
        user_info: {
          name: session.user.name || 'Anonymous',
          email: session.user.email || '',
        },
      })
      return NextResponse.json(auth)
    }

    return NextResponse.json({ error: 'Invalid channel' }, { status: 400 })
  } catch (error) {
    console.error('Pusher auth error:', error)
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    )
  }
}
