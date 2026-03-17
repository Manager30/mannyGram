'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, Heart, MessageCircle, UserPlus, Eye } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'

import { pusherClient } from '@/lib/pusher'

interface Notification {
  _id: string
  sender: {
    name: string
    username: string
    avatar: string
  }
  type: 'like' | 'comment' | 'follow' | 'mention' | 'story_view'
  post?: {
    content: string
  }
  comment?: string
  read: boolean
  createdAt: string
}

export default function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      loadNotifications()
    }
  }, [isOpen])

  useEffect(() => {
    const channel = pusherClient.subscribe('notifications')
    channel.bind('new-notification', (newNotification: Notification) => {
      setNotifications((prev) => [newNotification, ...prev])
      setUnreadCount((prev) => prev + 1)
    })

    return () => {
      channel.unbind('new-notification')
      pusherClient.unsubscribe('notifications')
    }
  }, [])

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/notifications')
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setUnreadCount(data.unreadCount || 0)
      }
    } catch (error) {
      console.error('Failed to load notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId?: string) => {
    try {
      await fetch('/api/notifications/read', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId })
      })
      
      if (notificationId) {
        // Mark single notification as read
        setNotifications(notifications.map(n => 
          n._id === notificationId ? { ...n, read: true } : n
        ))
        setUnreadCount(Math.max(0, unreadCount - 1))
      } else {
        // Mark all as read
        setNotifications(notifications.map(n => ({ ...n, read: true })))
        setUnreadCount(0)
      }
    } catch (error) {
      console.error('Mark as read error:', error)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
      case 'liked your post':
        return <Heart size={18} className="text-pink-500" fill="currentColor" />
      case 'comment':
      case 'commented on your story':
        return <MessageCircle size={18} className="text-blue-500" />
      case 'follow':
      case 'started following you':
        return <UserPlus size={18} className="text-purple-500" />
      case 'story_view':
        return <Eye size={18} className="text-green-500" />
      case 'mention':
      case 'mentioned you in a comment':
        return <AtSign size={18} className="text-indigo-500" />
      default:
        return <Bell size={18} className="text-gray-500" />
    }
  }

  const getNotificationText = (notification: Notification) => {
    switch (notification.type) {
      case 'like':
        return 'liked your post'
      case 'comment':
        return `commented: "${notification.comment?.substring(0, 50) || ''}..."`
      case 'follow':
        return 'started following you'
      case 'story_view':
        return 'viewed your story'
      case 'mention':
        return 'mentioned you in a comment'
      default:
        return notification.type
    }
  }

  return (
    <div ref={dropdownRef} className="relative">
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-white/5 rounded-full transition-colors"
        aria-label="Notifications"
      >
        <Bell size={24} className="text-gray-400 hover:text-white transition-colors" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-96 bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[200]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h3 className="font-bold text-lg">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={() => markAsRead()}
                  className="text-xs text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-[500px] overflow-y-auto scrollbar-hide">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Bell size={40} className="mx-auto mb-4 opacity-50" />
                  <p className="text-sm">No notifications yet</p>
                  <p className="text-xs text-gray-600 mt-2">
                    You'll see notifications here when someone likes, comments, or follows you
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <motion.button
                    key={notification._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => {
                      if (!notification.read) {
                        markAsRead(notification._id)
                      }
                    }}
                    className={`w-full p-4 border-b border-white/5 hover:bg-white/5 transition-colors text-left relative ${
                      !notification.read ? 'bg-purple-500/5' : ''
                    }`}
                  >
                    {!notification.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-purple-500" />
                    )}
                    <div className="flex gap-3">
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <img
                          src={notification.sender.avatar || '/default-avatar.png'}
                          alt={notification.sender.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        {/* Icon Badge */}
                        <div className="absolute -bottom-1 -right-1 bg-[#111] rounded-full p-0.5">
                          {getNotificationIcon(notification.type)}
                        </div>
                      </div>

                      {/* Content */}
                      <div>
                        <p className="text-sm">
                          <span className="font-bold">{notification.sender.name}</span>
                          <span className="text-gray-400"> {getNotificationText(notification)}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                          {getNotificationIcon(notification.type)}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 mb-1">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm leading-snug">
                              <span className="font-semibold">{notification.sender.name}</span>
                              {' '}
                              <span className="text-gray-400">
                                {getNotificationText(notification)}
                              </span>
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-1.5" />
                          )}
                        </div>
                        
                        {/* Post Preview */}
                        {notification.post && (
                          <p className="text-xs text-gray-600 mt-1 truncate">
                            {notification.post.content}
                          </p>
                        )}
                        
                        {/* Timestamp */}
                        <p className="text-xs text-gray-600 mt-1">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-white/5 text-center">
                <button 
                  onClick={() => {
                    setIsOpen(false)
                    
                  }}
                  className="text-sm text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  See all notifications
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}