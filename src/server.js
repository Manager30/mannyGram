import dotenv from 'dotenv'
import net from 'net'
import { createServer } from 'http'
import { parse } from 'url'
import { resolve } from 'path'
import next from 'next'
import { Server } from 'socket.io'
import connectDB from './lib/mongodb.ts'
import Message from './lib/models/Message.ts'

dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const startPort = parseInt(process.env.PORT || '3000', 10)
let port = Number.isNaN(startPort) ? 3000 : startPort

async function findAvailablePort(start, maxAttempts = 10) {
  let currentPort = start

  while (currentPort < start + maxAttempts) {
    const isAvailable = await new Promise((resolve) => {
      const tester = net.createServer()
        .once('error', (err) => {
          tester.close(() => resolve(false))
        })
        .once('listening', () => {
          tester.close(() => resolve(true))
        })
        .listen(currentPort, hostname)
    })

    if (isAvailable) {
      return currentPort
    }

    currentPort += 1
  }

  throw new Error('Unable to bind to a free port after multiple retries')
}

const resolvedPort = await findAvailablePort(port)
port = resolvedPort
process.env.PORT = String(port)
process.env.NEXTAUTH_URL = `http://${hostname}:${port}`

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  })

  const onlineUsers = new Map()

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id)

    socket.on('user-online', (userId) => {
      onlineUsers.set(userId, socket.id)
      io.emit('user-status', { userId, status: 'online' })
    })

    socket.on('send-message', async (data) => {
      const { recipient, sender, content } = data

      try {
        // Save message to database
        await connectDB()

        const message = new Message({
          sender,
          recipient,
          content,
          read: false
        })

        await message.save()
        await message.populate('sender', 'name username avatar')

        const messageData = {
          _id: message._id,
          sender: message.sender,
          recipient: message.recipient,
          content: message.content,
          read: message.read,
          createdAt: message.createdAt
        }

        const recipientSocketId = onlineUsers.get(recipient)
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('new-message', messageData)
        }

        socket.emit('message-sent', { success: true, message: messageData })
      } catch (error) {
        console.error('Error saving message:', error)
        socket.emit('message-sent', { success: false, error: error.message })
      }
    })

    socket.on('typing', ({ recipientId, isTyping, senderId }) => {
      const recipientSocketId = onlineUsers.get(recipientId)
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('user-typing', { senderId, isTyping })
      }
    })

    socket.on('disconnect', () => {
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId)
          io.emit('user-status', { userId, status: 'offline' })
          break
        }
      }
      console.log('User disconnected:', socket.id)
    })
  })

  server.listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
    })
})