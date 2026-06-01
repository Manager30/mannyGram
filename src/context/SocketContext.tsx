'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { getSession } from 'next-auth/react'

interface SocketContextType {
  socket: any | null
  onlineUsers: Set<string>
  sendMessage: (recipientId: string, content: string) => void
  typing: (recipientId: string, isTyping: boolean) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState<any | null>(null)
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Socket.IO is only available in development
    // In production (Vercel), use REST APIs instead
    if (!user) {
      return
    }

    if (process.env.NODE_ENV === 'production') {
      // Socket.IO disabled in production - REST APIs will be used
      return
    }

    try {
      const { io } = require('socket.io-client')

      const newSocket = io('http://localhost:3000', {
        autoConnect: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
        transports: ['websocket', 'polling']
      })

      newSocket.on('connect', () => {
        console.log('Socket connected')
        newSocket.emit('user-online', user.id)
      })

      newSocket.on('user-status', ({ userId, status }: any) => {
        setOnlineUsers(prev => {
          const updated = new Set(prev)
          if (status === 'online') {
            updated.add(userId)
          } else {
            updated.delete(userId)
          }
          return updated
        })
      })

      newSocket.on('new-message', (message: any) => {
        console.log('New message received:', message)
        window.dispatchEvent(new CustomEvent('new-message', { detail: message }))
      })

      newSocket.on('user-typing', ({ senderId, isTyping }: any) => {
        window.dispatchEvent(new CustomEvent('user-typing', { detail: { senderId, isTyping } }))
      })

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected')
      })

      newSocket.on('connect_error', (error: any) => {
        console.warn('Socket connection error:', error)
      })

      queueMicrotask(() => setSocket(newSocket))

      return () => {
        newSocket.disconnect()
      }
    } catch (error) {
      console.warn('Socket.IO not available:', error)
    }
  }, [user])

  const sendMessage = (recipientId: string, content: string) => {
    if (!user) return

    // Only use socket if available (development)
    if (socket) {
      socket.emit('send-message', {
        sender: user.id,
        recipient: recipientId,
        content,
        createdAt: new Date()
      })
    }
    // In production, the messages page will use REST APIs
  }

  const typing = (recipientId: string, isTyping: boolean) => {
    if (!user || !socket) return

    socket.emit('typing', {
      recipientId,
      isTyping,
      senderId: user.id
    })
  }

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, sendMessage, typing }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider')
  }
  return context
}