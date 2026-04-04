'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useAuth } from './AuthContext'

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
    // Socket.IO is currently disabled
    // To enable: Set up a custom Next.js server with Socket.IO
    // Uncomment below when ready:
    
    /*
    if (!user) return

    const { io } = require('socket.io-client')
    
    const newSocket = io('http://localhost:3000', {
      autoConnect: true,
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
      // Handle incoming message
      console.log('New message:', message)
    })

    newSocket.on('user-typing', ({ senderId, isTyping }: any) => {
      // Handle typing indicator
      console.log('User typing:', senderId, isTyping)
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
    */

    console.log('Socket.IO is disabled - requires custom server setup')
  }, [user])

  const sendMessage = (recipientId: string, content: string) => {
    if (!socket || !user) {
      console.log('Socket.IO not configured - message not sent')
      return
    }

    socket.emit('send-message', {
      sender: user.id,
      recipient: recipientId,
      content,
      createdAt: new Date()
    })
  }

  const typing = (recipientId: string, isTyping: boolean) => {
    if (!socket || !user) {
      console.log('Socket.IO not configured - typing indicator not sent')
      return
    }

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