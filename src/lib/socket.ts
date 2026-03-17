import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { verifyToken } from './auth'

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


let io: SocketIOServer<ClientToServerEvents, ServerToClientEvents> | null = null

export function initializeSocket(httpServer: HTTPServer) {
  if (io) return io

  const origin = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_URL || '*'
  
  io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: origin,
      methods: ['GET', 'POST']
    }
  })

  const onlineUsers = new Map<string, string>() // userId -> socketId

  io.use((socket, next) => {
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

  io.on('connection', (socket) => {
    const userId = socket.data.userId
    
    // User comes online
    onlineUsers.set(userId, socket.id)
    io?.emit('user-online', userId)

    console.log(`User connected: ${userId}`)

    // Join personal room
    socket.join(userId)

    // Handle sending messages
    socket.on('send-message', (message) => {
      const recipientSocketId = onlineUsers.get(message.recipient)
      
      if (recipientSocketId) {
        io?.to(recipientSocketId).emit('receive-message', message)
      }
      
      // Also send to sender for confirmation
      socket.emit('receive-message', message)
    })

    // Handle typing indicators
    socket.on('typing', ({ recipientId, isTyping }) => {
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