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
    if (!user) return

    const { io } = require('socket.io-client')

    const newSocket = io(process.env.NODE_ENV === 'production'
      ? process.env.NEXT_PUBLIC_APP_URL || 'https://manny-gram.vercel.app'
      : 'http://localhost:3000', {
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
      // Handle incoming message - we'll need to update the messages state
      console.log('New message received:', message)
      // Emit a custom event that the messages page can listen to
      window.dispatchEvent(new CustomEvent('new-message', { detail: message }))
    })

    newSocket.on('user-typing', ({ senderId, isTyping }: any) => {
      // Handle typing indicator
      window.dispatchEvent(new CustomEvent('user-typing', { detail: { senderId, isTyping } }))
    })

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected')
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [user])

  const sendMessage = (recipientId: string, content: string) => {
    if (!socket || !user) {
      console.log('Socket not connected - message not sent')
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
      console.log('Socket not connected - typing indicator not sent')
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