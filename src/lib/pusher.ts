import Pusher from 'pusher'
import PusherClient from 'pusher-js'

// Server-side Pusher instance
export const pusherServer = process.env.PUSHER_SECRET
  ? new Pusher({
      appId: process.env.NEXT_PUBLIC_PUSHER_APP_ID!,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      useTLS: true,
    })
  : null

// Client-side Pusher instance
export const pusherClient =
  typeof window !== 'undefined' && process.env.NEXT_PUBLIC_PUSHER_KEY
    ? new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      })
    : null

export const isPusherAvailable = () => pusherServer !== null && pusherClient !== null

// Channel naming conventions for messages
export const getMessageChannelName = (conversationId: string) =>
  `private-conversation-${conversationId}`

export const getConversationListChannelName = (userId: string) =>
  `private-user-conversations-${userId}`

export const getTypingIndicatorChannelName = (conversationId: string) =>
  `presence-conversation-${conversationId}-typing`

// Event names
export const MESSAGE_EVENTS = {
  NEW_MESSAGE: 'new-message',
  MESSAGE_UPDATED: 'message-updated',
  MESSAGE_DELETED: 'message-deleted',
  TYPING_INDICATOR: 'typing',
  TYPING_STOPPED: 'typing-stopped',
  CONVERSATION_UPDATED: 'conversation-updated',
}