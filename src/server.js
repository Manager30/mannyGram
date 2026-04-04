const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const { Server } = require('socket.io')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = 3000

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
    

      const recipientSocketId = onlineUsers.get(recipient)
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('new-message', {
          sender,
          content,
          createdAt: new Date()
        })
      }

      socket.emit('message-sent', { success: true })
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

  server.listen(port, (err) => {
    if (err) throw err
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})