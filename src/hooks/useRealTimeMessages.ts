'use client'

import { useEffect, useCallback, useRef } from 'react'
import { pusherClient, getMessageChannelName, getConversationListChannelName, MESSAGE_EVENTS } from '@/lib/pusher'

interface UseRealTimeMessagesProps {
  conversationId: string
  userId: string
  onNewMessage?: (message: any) => void
  onMessageUpdated?: (message: any) => void
  onMessageDeleted?: (messageId: string) => void
  onConversationUpdated?: (conversation: any) => void
  enabled?: boolean
}

export function useRealTimeMessages({
  conversationId,
  userId,
  onNewMessage,
  onMessageUpdated,
  onMessageDeleted,
  onConversationUpdated,
  enabled = true,
}: UseRealTimeMessagesProps) {
  const channelRef = useRef<ReturnType<typeof pusherClient.subscribe> | null>(null)
  const conversationListChannelRef = useRef<ReturnType<typeof pusherClient.subscribe> | null>(null)

  const subscribeToMessages = useCallback(() => {
    if (!pusherClient || !enabled) return

    try {
      // Subscribe to conversation messages
      const messageChannelName = getMessageChannelName(conversationId)
      const channel = pusherClient.subscribe(messageChannelName)
      channelRef.current = channel

      channel.bind(MESSAGE_EVENTS.NEW_MESSAGE, (data: any) => {
        onNewMessage?.(data)
      })

      channel.bind(MESSAGE_EVENTS.MESSAGE_UPDATED, (data: any) => {
        onMessageUpdated?.(data)
      })

      channel.bind(MESSAGE_EVENTS.MESSAGE_DELETED, (data: any) => {
        onMessageDeleted?.(data.messageId)
      })

      // Subscribe to conversation list updates
      const conversationListChannelName = getConversationListChannelName(userId)
      const conversationListChannel = pusherClient.subscribe(conversationListChannelName)
      conversationListChannelRef.current = conversationListChannel

      conversationListChannel.bind(MESSAGE_EVENTS.CONVERSATION_UPDATED, (data: any) => {
        onConversationUpdated?.(data)
      })
    } catch (error) {
      console.error('Failed to subscribe to real-time messages:', error)
    }

    return () => {
      if (channelRef.current) {
        channelRef.current.unbind_all()
        pusherClient?.unsubscribe(getMessageChannelName(conversationId))
      }
      if (conversationListChannelRef.current) {
        conversationListChannelRef.current.unbind_all()
        pusherClient?.unsubscribe(getConversationListChannelName(userId))
      }
    }
  }, [conversationId, userId, enabled, onNewMessage, onMessageUpdated, onMessageDeleted, onConversationUpdated])

  useEffect(() => {
    const cleanup = subscribeToMessages()
    return cleanup
  }, [subscribeToMessages])
}

/**
 * Hook to broadcast typing indicators
 */
export function useTypingIndicator(conversationId: string, userId: string, username: string) {
  const sendTypingIndicator = useCallback(() => {
    if (!pusherClient) return
    
    const channel = pusherClient.channels.channels[
      `presence-conversation-${conversationId}-typing`
    ] as any
    
    if (channel) {
      channel.trigger('client-typing', { userId, username })
    }
  }, [conversationId, userId, username])

  const sendTypingStopped = useCallback(() => {
    if (!pusherClient) return
    
    const channel = pusherClient.channels.channels[
      `presence-conversation-${conversationId}-typing`
    ] as any
    
    if (channel) {
      channel.trigger('client-typing-stopped', { userId, username })
    }
  }, [conversationId, userId, username])

  return { sendTypingIndicator, sendTypingStopped }
}
