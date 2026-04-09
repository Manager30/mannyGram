import { Server as HTTPServer } from 'http'
import { Server as HTTPSServer } from 'https'
import { verifyToken } from './jwt'

// Try to import socket.io, fallback to mock if not available
let io: any = null
let Server: any = null

try {
  const socketIO = require('socket.io')
  Server = socketIO.Server
} catch (error) {
  console.warn('Socket.IO not available, using mock implementation')
}

export type ServerToClientEvents = {
  'receive-message': (message: any) => void
  'user-online': (userId: string) => void
  'user-offline': (userId: string) => void
  'typing': (data: { userId: string; isTyping: boolean }) => void
}

export type ClientToServerEvents = {
  'send-message': (message: any) => void
  'join-room': (userId: string) => void
  'typing': (data: { recipientId: string; isTyping: boolean }) => void
}

export function initializeSocket(server?: HTTPServer | HTTPSServer) {
  if (!Server || !server) {
    console.warn('Socket.IO not available or no server provided')
    return null
  }

  io = new Server(server, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  })

  const onlineUsers = new Map<string, string>() // userId -> socketId

  io.use((socket: any, next: any) => {
    const token = socket.handshake.auth.token
    if (!token) {
      return next(new Error('Authentication error'))
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return next(new Error('Invalid token'))
    }

    socket.data.userId = decoded.userId
    next()
  })

  io.on('connection', (socket: any) => {
    const userId = socket.data.userId

    // User comes online
    onlineUsers.set(userId, socket.id)
    io?.emit('user-online', userId)

    console.log(`User connected: ${userId}`)

    // Join personal room
    socket.join(userId)

    // Handle sending messages
    socket.on('send-message', (message: any) => {
      const recipientSocketId = onlineUsers.get(message.recipient)

      if (recipientSocketId) {
        io?.to(recipientSocketId).emit('receive-message', message)
      }

      // Also send to sender for confirmation
      socket.emit('receive-message', message)
    })

    // Handle typing indicators
    socket.on('typing', ({ recipientId, isTyping }: { recipientId: string; isTyping: boolean }) => {
      const recipientSocketId = onlineUsers.get(recipientId)
      if (recipientSocketId) {
        io?.to(recipientSocketId).emit('typing', { userId, isTyping })
      }
    })

    // Handle disconnect
    socket.on('disconnect', () => {
      onlineUsers.delete(userId)
      io?.emit('user-offline', userId)
      console.log(`User disconnected: ${userId}`)
    })
  })

  return io
}

export function getIO() {
  if (!io) throw new Error('Socket.IO not initialized')
  return io
}