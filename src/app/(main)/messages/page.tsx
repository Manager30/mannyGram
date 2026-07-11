'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  Send, Search, Phone, Video, Info, ArrowLeft,
  Smile, ImageIcon, Heart, ChevronDown, Edit,
  CheckCheck, Check, Loader2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { CallButtons } from '@/components/calling/CallButtons'
import { useSocket } from '@/context/SocketContext'
import { useRealTimeMessages } from '@/hooks/useRealTimeMessages'

function HeartBurst({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.3, 1], opacity: [0, 1, 0] }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
        >
          <Heart size={80} fill="white" className="text-white drop-shadow-2xl" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function MessagesPage() {
  const sessionHook = useSession()
  const session = sessionHook?.data
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedUserId = searchParams.get('user')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pollRef = useRef<NodeJS.Timeout | null>(null)
  const { socket, sendMessage: socketSendMessage, typing: socketTyping, onlineUsers } = useSocket()
  const isProduction = typeof window !== 'undefined' && process.env.NODE_ENV === 'production'

  const [conversations, setConversations] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showHeart, setShowHeart] = useState(false)
  const [likedMsgs, setLikedMsgs] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [otherUserTyping, setOtherUserTyping] = useState(false)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const currentUserId = (session?.user as any)?.id || (session?.user as any)?._id

  // Generate conversation ID from two user IDs
  const conversationId = selectedUserId && currentUserId
    ? [currentUserId, selectedUserId].sort().join('-')
    : null

  // Real-time message subscription via Pusher
  useRealTimeMessages({
    conversationId: conversationId || '',
    userId: currentUserId || '',
    onNewMessage: (message) => {
      setMessages(prev => {
        const exists = prev.some(m => m._id === message._id)
        if (!exists) {
          setTimeout(scrollToBottom, 50)
          return [...prev, message]
        }
        return prev
      })
      loadConversations()
    },
    onMessageUpdated: (message) => {
      setMessages(prev =>
        prev.map(m => m._id === message._id ? message : m)
      )
    },
    onMessageDeleted: (messageId) => {
      setMessages(prev => prev.filter(m => m._id !== messageId))
    },
    onConversationUpdated: (conversation) => {
      loadConversations()
    },
    enabled: !!(conversationId && currentUserId),
  })

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/messages/conversations')
      if (!res.ok) return
      const data = await res.json()
      setConversations(data.conversations || [])
    } catch (e) {
      console.error('Conv load error:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadMessages = useCallback(async (userId: string) => {
    try {
      const res = await fetch(`/api/messages/${userId}`)
      if (!res.ok) return
      const data = await res.json()
      setMessages(data.messages || [])
      setTimeout(scrollToBottom, 100)
    } catch (e) {
      console.error('Messages load error:', e)
    }
  }, [scrollToBottom])

  const loadUser = useCallback(async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`)
      if (res.ok) {
        const data = await res.json()
        setSelectedUser(data.user || data)
        return
      }
      const res2 = await fetch(`/api/user/${userId}`)
      if (res2.ok) {
        const data = await res2.json()
        setSelectedUser(data.user || data)
      }
    } catch (e) {
      console.error('User load error:', e)
    }
  }, [])

  const startPolling = useCallback((userId: string) => {
    if (pollRef.current) clearInterval(pollRef.current)
    let retryCount = 0
    const maxRetries = 3
    
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/messages/${userId}`, {
          method: 'GET',
          headers: { 'Cache-Control': 'no-cache' }
        })
        
        if (res.ok) {
          const data = await res.json()
          const newMsgs = data.messages || []
          setMessages(prev => {
            if (newMsgs.length > prev.length) {
              setTimeout(scrollToBottom, 50)
              return newMsgs
            }
            return prev
          })
          retryCount = 0 // Reset on success
        } else if (res.status >= 500) {
          // Server error - could be temporary
          retryCount++
          if (retryCount > maxRetries) {
            console.warn('Max retries reached for messages polling')
            retryCount = 0
          }
        }
      } catch (error) {
        retryCount++
        if (retryCount <= maxRetries) {
          console.debug(`Poll retry ${retryCount}/${maxRetries}:`, error)
        } else {
          console.warn('Messages polling failed after retries')
          retryCount = 0
        }
      }
    }, 3000)
  }, [scrollToBottom])

  useEffect(() => {
    loadConversations()
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [loadConversations])

  useEffect(() => {
    if (selectedUserId) {
      loadUser(selectedUserId)
      loadMessages(selectedUserId)
      // On production, use polling; on development, socket events will handle updates
      if (isProduction) {
        startPolling(selectedUserId)
      }
    } else {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [selectedUserId, loadUser, loadMessages, startPolling, isProduction])

  // Socket event listeners (development only)
  useEffect(() => {
    if (isProduction) return

    const handleNewMessage = (event: CustomEvent) => {
      const message = event.detail
      if (message.sender === selectedUserId || message.recipient === currentUserId) {
        setMessages(prev => {
          const exists = prev.some(m => m._id === message._id || 
            (m.sender === message.sender && m.content === message.content && 
             Math.abs(new Date(m.createdAt).getTime() - new Date(message.createdAt).getTime()) < 1000))
          if (!exists) {
            setTimeout(scrollToBottom, 50)
            return [...prev, message]
          }
          return prev
        })
        loadConversations()
      }
    }

    const handleUserTyping = (event: CustomEvent) => {
      const { senderId, isTyping } = event.detail
      if (senderId === selectedUserId) {
        setOtherUserTyping(isTyping)
      }
    }

    window.addEventListener('new-message', handleNewMessage as EventListener)
    window.addEventListener('user-typing', handleUserTyping as EventListener)

    return () => {
      window.removeEventListener('new-message', handleNewMessage as EventListener)
      window.removeEventListener('user-typing', handleUserTyping as EventListener)
    }
  }, [selectedUserId, currentUserId, scrollToBottom, loadConversations, isProduction])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedUserId || sending) return

    const text = newMessage.trim()
    setNewMessage('')
    setSending(true)

    const tempId = `temp_${Date.now()}`
    const optimistic = {
      _id: tempId,
      sender: currentUserId,
      recipient: selectedUserId,
      content: text,
      read: false,
      createdAt: new Date().toISOString(),
      _optimistic: true
    }
    setMessages(prev => [...prev, optimistic])
    setTimeout(scrollToBottom, 50)

    try {
      // Use REST API (works on Vercel)
      const res = await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          recipientId: selectedUserId, 
          content: text,
          conversationId: conversationId 
        })
      })

      const data = await res.json()

      if (res.ok && data.message) {
        setMessages(prev =>
          prev.map(m => (m._id === tempId ? data.message : m))
        )
        loadConversations()
      } else {
        setMessages(prev => prev.filter(m => m._id !== tempId))
        console.error('Send failed:', data.error)
      }
    } catch (err) {
      setMessages(prev => prev.filter(m => m._id !== tempId))
      console.error('Send error:', err)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  const sendHeart = async () => {
    if (!selectedUserId) return
    const heartEmoji = '❤️'
    const tempId = `temp_heart_${Date.now()}`
    setMessages(prev => [...prev, {
      _id: tempId, 
      sender: currentUserId,
      content: heartEmoji, 
      read: false, 
      createdAt: new Date().toISOString()
    }])
    setTimeout(scrollToBottom, 50)
    try {
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: selectedUserId, content: heartEmoji })
      })
      loadConversations()
    } catch (error) {
      console.error('Failed to send heart:', error)
    }
  }

  const handleDoubleClick = (msgId: string) => {
    setShowHeart(true)
    setLikedMsgs(prev => new Set([...prev, msgId]))
    setTimeout(() => setShowHeart(false), 800)
  }

  const filteredConversations = conversations.filter(c =>
    !searchQuery || c.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.user?.username?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="h-screen flex bg-[#0a0a0a] text-white overflow-hidden">

      {/* SIDEBAR - Conversations List */}
      <aside className={`w-full lg:w-[360px] border-r border-white/[0.06] flex flex-col bg-[#0d0d0d] ${selectedUserId ? 'hidden lg:flex' : 'flex'}`}>
        <div className="px-5 py-4 flex items-center justify-between border-b border-white/[0.06]">
          <div className="flex items-center gap-1">
            <span className="text-lg font-bold">{(session?.user as any)?.username || 'Messages'}</span>
            <ChevronDown size={16} className="text-gray-500" />
          </div>
          <button 
            onClick={() => router.push('/explore')} 
            className="p-2 hover:bg-white/5 rounded-full transition"
            aria-label="New message"
          >
            <Edit size={20} />
          </button>
        </div>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              type="text"
              placeholder="Search"
              className="w-full bg-white/[0.06] rounded-xl py-2 pl-9 pr-4 text-sm outline-none focus:ring-1 focus:ring-purple-500/40 transition placeholder:text-gray-600"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center pt-10">
              <Loader2 className="animate-spin text-purple-500" size={24} />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600 text-sm mb-3">No conversations yet</p>
              <button 
                onClick={() => router.push('/explore')} 
                className="text-purple-400 text-sm font-semibold hover:text-purple-300"
              >
                Find people →
              </button>
            </div>
          ) : (
            filteredConversations.map(conv => {
              const isActive = selectedUserId === conv.user?._id?.toString()
              const lastMsg = conv.lastMessage
              return (
                <button
                  key={conv.user?._id}
                  onClick={() => router.push(`/messages?user=${conv.user?._id}`)}
                  className={`w-full px-4 py-3 flex items-center gap-3 transition-colors text-left ${isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
                >
                  <div className="relative shrink-0">
                    <img 
                      src={conv.user?.avatar || '/default-avatar.png'} 
                      className="w-12 h-12 rounded-full object-cover" 
                      alt={conv.user?.name || 'User'} 
                    />
                    {conv.unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-500 rounded-full text-[10px] font-bold flex items-center justify-center">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm truncate">{conv.user?.name}</span>
                      {lastMsg?.createdAt && (
                        <span className="text-[11px] text-gray-600 shrink-0 ml-2">
                          {formatDistanceToNow(new Date(lastMsg.createdAt), { addSuffix: false })}
                        </span>
                      )}
                    </div>
                    <p className={`text-[13px] truncate ${conv.unreadCount > 0 ? 'text-white font-medium' : 'text-gray-500'}`}>
                      {lastMsg?.content || 'Start a conversation'}
                    </p>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </aside>

      {/* MAIN - Message Thread */}
      <main className={`flex-1 flex flex-col relative ${!selectedUserId ? 'hidden lg:flex' : 'flex'}`}>
        {selectedUser ? (
          <>
            <HeartBurst show={showHeart} />

            {/* Header */}
            <header className="h-16 px-5 flex items-center justify-between border-b border-white/[0.06] bg-[#0d0d0d]/80 backdrop-blur-xl shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => router.push('/')} 
                  className="p-1 text-gray-400 hover:text-white"
                  aria-label="Back to Home"
                >
                  <ArrowLeft size={22} />
                </button>
                <button 
                  onClick={() => router.push(`/profile/${selectedUser._id}`)} 
                  className="flex items-center gap-3 hover:opacity-70 transition"
                >
                  <img 
                    src={selectedUser?.avatar || '/default-avatar.png'} 
                    className="w-9 h-9 rounded-full object-cover" 
                    alt={selectedUser?.name} 
                  />
                  <div className="text-left">
                    <p className="font-semibold text-sm leading-tight">{selectedUser?.name}</p>
                    <p className="text-[11px] text-gray-500">@{selectedUser?.username}</p>
                  </div>
                </button>
              </div>
              <div className="flex items-center gap-1">
                <CallButtons 
                  userId={selectedUser._id} 
                  userName={selectedUser?.name} 
                  userAvatar={selectedUser?.avatar} 
                />
                <button className="p-2 hover:bg-white/5 rounded-full transition text-gray-400 hover:text-white" aria-label="Info">
                  <Info size={20} />
                </button>
              </div>
            </header>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-1 scroll-smooth">
              <div className="flex flex-col items-center py-8 gap-2">
                <img 
                  src={selectedUser?.avatar || '/default-avatar.png'} 
                  className="w-20 h-20 rounded-full object-cover border-2 border-white/10" 
                  alt={selectedUser?.name} 
                />
                <p className="font-bold text-lg">{selectedUser?.name}</p>
                <p className="text-sm text-gray-500">@{selectedUser?.username} · Mannygram</p>
                <button 
                  onClick={() => router.push(`/profile/${selectedUser._id}`)} 
                  className="mt-1 px-4 py-1.5 bg-white/[0.06] hover:bg-white/10 rounded-lg text-sm font-semibold transition"
                >
                  View profile
                </button>
              </div>

              {messages.length === 0 && (
                <p className="text-center text-gray-600 text-sm py-4">
                  No messages yet. Say hi! 👋
                </p>
              )}

              {messages.map((msg: any, idx: number) => {
                const isMe = msg.sender?.toString() === currentUserId?.toString() ||
                             msg.sender?._id?.toString() === currentUserId?.toString()
                const isFirst = idx === 0 || (
                  (messages[idx-1].sender?.toString() || messages[idx-1].sender?._id?.toString()) !==
                  (msg.sender?.toString() || msg.sender?._id?.toString())
                )
                const isLiked = likedMsgs.has(msg._id)

                return (
                  <motion.div
                    key={msg._id}
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.15 }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${isFirst ? 'mt-4' : 'mt-0.5'}`}
                  >
                    {!isMe && isFirst && (
                      <img 
                        src={selectedUser?.avatar || '/default-avatar.png'} 
                        className="w-6 h-6 rounded-full object-cover self-end mr-2 mb-0.5 shrink-0" 
                        alt="" 
                      />
                    )}
                    {!isMe && !isFirst && <div className="w-8 shrink-0" />}

                    <div className="relative max-w-[72%]">
                      <div
                        onDoubleClick={() => handleDoubleClick(msg._id)}
                        className={`px-4 py-2.5 text-[14.5px] leading-snug cursor-pointer select-none transition-opacity ${
                          isMe
                            ? 'bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-[20px] rounded-br-[5px]'
                            : 'bg-white/[0.08] text-white rounded-[20px] rounded-bl-[5px]'
                        } ${msg._optimistic ? 'opacity-70' : 'opacity-100'}`}
                      >
                        {msg.content}
                      </div>
                      {isLiked && (
                        <motion.div 
                          initial={{ scale: 0 }} 
                          animate={{ scale: 1 }} 
                          className="absolute -bottom-2 right-0"
                        >
                          <Heart size={14} fill="red" className="text-red-500" />
                        </motion.div>
                      )}
                      {isMe && (
                        <div className="flex justify-end mt-0.5 pr-1">
                          {msg._optimistic ? (
                            <Loader2 size={10} className="animate-spin text-gray-600" />
                          ) : msg.read ? (
                            <CheckCheck size={12} className="text-purple-400" />
                          ) : (
                            <Check size={12} className="text-gray-600" />
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })}

              {/* Typing indicator */}
              {otherUserTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="flex justify-start mt-2"
                >
                  <img 
                    src={selectedUser?.avatar || '/default-avatar.png'} 
                    className="w-6 h-6 rounded-full object-cover self-end mr-2 mb-0.5 shrink-0" 
                    alt="" 
                  />
                  <div className="bg-white/[0.08] text-white rounded-[20px] rounded-bl-[5px] px-4 py-2.5">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Message Input */}
            <div className="px-4 py-3 border-t border-white/[0.06] bg-[#0d0d0d] shrink-0">
              <form 
                onSubmit={sendMessage} 
                className="flex items-center gap-3 bg-white/[0.06] border border-white/[0.08] rounded-full px-4 py-2.5 focus-within:border-purple-500/30 transition-colors"
              >
                <button 
                  type="button" 
                  className="text-gray-500 hover:text-white transition shrink-0"
                  aria-label="Add emoji"
                >
                  <Smile size={22} />
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={newMessage}
                  onChange={e => {
                    setNewMessage(e.target.value)
                    
                    // Handle typing indicators
                    if (selectedUserId && socket) {
                      if (!isTyping) {
                        setIsTyping(true)
                        socketTyping(selectedUserId, true)
                      }
                      
                      // Clear existing timeout
                      if (typingTimeoutRef.current) {
                        clearTimeout(typingTimeoutRef.current)
                      }
                      
                      // Set new timeout to stop typing
                      typingTimeoutRef.current = setTimeout(() => {
                        setIsTyping(false)
                        socketTyping(selectedUserId, false)
                      }, 1000)
                    }
                  }}
                  onKeyDown={e => { 
                    if (e.key === 'Enter' && !e.shiftKey) { 
                      e.preventDefault()
                      sendMessage(e as any) 
                    }
                  }}
                  placeholder="Message..."
                  className="flex-1 bg-transparent outline-none text-[14.5px] placeholder:text-gray-600"
                />
                <AnimatePresence mode="wait">
                  {newMessage.trim() ? (
                    <motion.button
                      key="send"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      type="submit"
                      disabled={sending}
                      className="text-purple-400 font-bold text-sm hover:text-purple-300 transition shrink-0 disabled:opacity-50"
                    >
                      {sending ? <Loader2 size={16} className="animate-spin" /> : 'Send'}
                    </motion.button>
                  ) : (
                    <motion.div 
                      key="icons" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      className="flex items-center gap-2 shrink-0"
                    >
                      <button 
                        type="button" 
                        className="text-gray-500 hover:text-white transition"
                        aria-label="Add image"
                      >
                        <ImageIcon size={20} />
                      </button>
                      <button 
                        type="button" 
                        onClick={sendHeart} 
                        className="text-gray-500 hover:text-red-400 transition"
                        aria-label="Send heart"
                      >
                        <Heart size={20} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mb-5 border border-purple-500/20">
              <Send size={36} className="text-purple-400 -rotate-12 translate-x-0.5" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Your Messages</h2>
            <p className="text-gray-500 text-sm max-w-xs mb-6">
              Send private messages to friends and followers
            </p>
            <button 
              onClick={() => router.push('/explore')} 
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-full font-semibold transition text-sm"
            >
              Find People
            </button>
          </div>
        )}
      </main>
    </div>
  )
}