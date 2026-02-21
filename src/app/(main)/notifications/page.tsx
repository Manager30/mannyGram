'use client'

export const dynamic = 'force-dynamic'





import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, MessageCircle, UserPlus, Repeat2, ArrowLeft, Settings, Check, CheckCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Notification {
  id: string
  type: 'like' | 'comment' | 'follow' | 'repost' | 'mention'
  user: {
    name: string
    username: string
    avatar: string
  }
  message?: string
  timestamp: string
  read: boolean
}

export default function NotificationsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'all' | 'mentions'>('all')
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'like',
      user: { name: 'Sarah Chen', username: '@sarahchen', avatar: '/avatars/default.jpg' },
      message: 'liked your post',
      timestamp: '2m ago',
      read: false,
    },
    {
      id: '2',
      type: 'follow',
      user: { name: 'Mike Johnson', username: '@mikej', avatar: 'Ã°Å¸â€˜Â¨Ã¢â‚¬ÂÃ°Å¸â€™Â»' },
      content: 'started following you',
      timestamp: '1h ago',
      read: false,
    },
    {
      id: '3',
      type: 'comment',
      user: { name: 'Emma Wilson', username: '@emmaw', avatar: 'Ã°Å¸â€˜Â©Ã¢â‚¬ÂÃ°Å¸Å½Â¨' },
      content: 'commented on your post: "This is amazing!"',
      timestamp: '3h ago',
      read: true,
    },
    {
      id: '4',
      type: 'repost',
      user: { name: 'Alex Rivera', username: '@alexr', avatar: 'Ã°Å¸Â§â€˜Ã¢â‚¬ÂÃ°Å¸â€™Â»' },
      content: 'reposted your post',
      timestamp: '5h ago',
      read: true,
    },
  ])

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="text-pink-500 fill-pink-500" size={20} />
      case 'comment':
        return <MessageCircle className="text-blue-500" size={20} />
      case 'follow':
        return <UserPlus className="text-purple-500" size={20} />
      case 'repost':
        return <Repeat2 className="text-green-500" size={20} />
      default:
        return null
    }
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto">
        <div className="sticky top-0 backdrop-blur-xl bg-black/80 border-b border-gray-800 z-10">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="p-2 hover:bg-white/5 rounded-full transition-all"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-xl font-bold">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-500">{unreadCount} new</p>
                )}
              </div>
            </div>
            <button
              onClick={() => router.push('/settings/notifications')}
              className="p-2 hover:bg-white/5 rounded-full transition-all"
            >
              <Settings size={20} />
            </button>
          </div>

          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-4 font-bold transition-all ${
                activeTab === 'all'
                  ? 'border-b-4 border-purple-500 text-white'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveTab('mentions')}
              className={`flex-1 py-4 font-bold transition-all ${
                activeTab === 'mentions'
                  ? 'border-b-4 border-purple-500 text-white'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              Mentions
            </button>
          </div>
        </div>

        {unreadCount > 0 && (
          <div className="p-4 border-b border-gray-800">
            <button
              onClick={markAllAsRead}
              className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors"
            >
              Mark all as read
            </button>
          </div>
        )}

        <div className="divide-y divide-gray-800">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 hover:bg-white/5 transition-all cursor-pointer ${
                !notification.read ? 'bg-purple-500/5' : ''
              }`}
              onClick={() => {
                setNotifications(prev =>
                  prev.map(n =>
                    n.id === notification.id ? { ...n, read: true } : n
                  )
                )
              }}
            >
              <div className="flex gap-3">
                <div className="shrink-0 mt-1">
                  {getIcon(notification.type)}
                </div>

                <div className="shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">
                    {notification.user.avatar}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-bold hover:underline">
                      {notification.user.name}
                    </span>{' '}
                    <span className="text-gray-400">
                      {notification.content}
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {notification.timestamp}
                  </p>
                </div>

                {!notification.read && (
                  <div className="shrink-0">
                    <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {notifications.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <div className="text-6xl mb-4">Ã°Å¸â€â€</div>
            <p className="text-lg font-medium">No notifications yet</p>
            <p className="text-sm mt-2">
              When someone interacts with you, you'll see it here
            </p>
          </div>
        )}
      </div>
    </div>
  )
}


