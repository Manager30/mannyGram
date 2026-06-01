'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart, MessageCircle, UserPlus, AtSign,
  Bell, Check, Loader2, Sparkles, ArrowRight,
  Inbox, Eye, ArrowLeft, RefreshCw
} from 'lucide-react'

interface Notification {
  _id: string
  type: 'like' | 'comment' | 'follow' | 'mention' | 'story_view' | 'story_like'
  sender: {
    _id: string
    name: string
    username: string
    avatar?: string
  }
  comment?: string
  post?: string
  story?: string
  read: boolean
  createdAt: string
}

function getTimeAgo(d: string): string {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000)
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

function notificationText(n: Notification): string {
  switch (n.type) {
    case 'like': return 'liked your post'
    case 'comment': return n.comment ? `commented: "${n.comment}"` : 'commented on your post'
    case 'follow': return 'started following you'
    case 'mention': return 'mentioned you'
    case 'story_view': return 'viewed your story'
    case 'story_like': return 'liked your story'
    default: return 'interacted with you'
  }
}

function TypeIcon({ type }: { type: string }) {
  const map: Record<string, { Icon: any; color: string; bg: string }> = {
    like:       { Icon: Heart,         color: 'text-rose-400',    bg: 'bg-rose-500/20' },
    comment:    { Icon: MessageCircle, color: 'text-sky-400',     bg: 'bg-sky-500/20' },
    follow:     { Icon: UserPlus,      color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
    mention:    { Icon: AtSign,        color: 'text-amber-400',   bg: 'bg-amber-500/20' },
    story_view: { Icon: Eye,           color: 'text-purple-400',  bg: 'bg-purple-500/20' },
    story_like: { Icon: Heart,         color: 'text-pink-400',    bg: 'bg-pink-500/20' },
  }
  const { Icon, color, bg } = map[type] || { Icon: Bell, color: 'text-zinc-400', bg: 'bg-zinc-800' }
  return (
    <div className={`w-6 h-6 rounded-full ${bg} border border-white/10 flex items-center justify-center flex-shrink-0`}>
      <Icon size={11} className={`${color} ${type === 'like' ? 'fill-rose-400' : ''}`} />
    </div>
  )
}

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<'all' | 'mentions'>('all')
  const [markingAll, setMarkingAll] = useState(false)

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(() => fetchNotifications(true), 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const res = await fetch('/api/notifications')
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
      }
    } catch {}
    finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const markAllRead = async () => {
    setMarkingAll(true)
    try {
      await fetch('/api/notifications/read', { method: 'PUT' })
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch {}
    finally { setMarkingAll(false) }
  }

  const markOneRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n))
    try {
      await fetch('/api/notifications/read', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: id })
      })
    } catch {}
  }

  const unreadCount = notifications.filter(n => !n.read).length
  const filtered = filter === 'mentions' ? notifications.filter(n => n.type === 'mention') : notifications

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="max-w-2xl mx-auto">

        {/* ── HEADER ── */}
        <div className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5 px-4 pt-5 pb-4">

          {/* Top row: back + title + refresh */}
          <div className="flex items-center gap-3 mb-5">
            <button
              onClick={() => router.push('/')}
              className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all flex-shrink-0"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Sparkles size={12} className="text-blue-400 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-500">Activity</span>
              </div>
              <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                Notifications
                {unreadCount > 0 && (
                  <span className="ml-2 text-sm font-black text-blue-400">({unreadCount})</span>
                )}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchNotifications(true)}
                className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all"
              >
                <RefreshCw size={15} className={refreshing ? 'animate-spin text-blue-400' : 'text-zinc-500'} />
              </button>

              {unreadCount > 0 && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={markAllRead}
                  disabled={markingAll}
                  className="flex items-center gap-1.5 px-3 py-2 bg-zinc-900 border border-white/10 rounded-2xl hover:bg-white hover:text-black transition-all text-xs font-black disabled:opacity-50"
                >
                  {markingAll ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                  Clear all
                </motion.button>
              )}
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 p-1 bg-zinc-900/60 border border-white/5 rounded-2xl">
            {(['all', 'mentions'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`relative flex-1 py-2.5 rounded-xl text-[11px] font-black transition-all duration-300 ${
                  filter === tab ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {filter === tab && (
                  <motion.div
                    layoutId="notifTab"
                    className="absolute inset-0 bg-gradient-to-tr from-zinc-700 to-zinc-800 border border-white/10 rounded-xl"
                  />
                )}
                <span className="relative z-10 uppercase tracking-widest">
                  {tab === 'mentions' ? '@ Mentions' : 'All Activity'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div className="px-4 py-3 space-y-2">
          {loading ? (
            <div className="flex flex-col items-center py-24 gap-4">
              <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
              <p className="text-zinc-500 text-xs font-medium animate-pulse">Loading notifications...</p>
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center py-24 gap-4 text-center"
            >
              <div className="w-16 h-16 rounded-3xl bg-zinc-900 flex items-center justify-center border border-white/5">
                <Inbox size={24} className="text-zinc-700" />
              </div>
              <div>
                <p className="text-zinc-400 font-semibold">All quiet here</p>
                <p className="text-zinc-600 text-sm mt-1">
                  {filter === 'mentions' ? 'No mentions yet' : 'Activity from others will appear here'}
                </p>
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filtered.map((n, i) => (
                <motion.div
                  key={n._id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: i * 0.025, ease: [0.23, 1, 0.32, 1] }}
                  onClick={() => !n.read && markOneRead(n._id)}
                  className={`group relative flex items-center gap-3 p-4 rounded-3xl border cursor-pointer transition-all duration-400 ${
                    !n.read
                      ? 'bg-gradient-to-r from-blue-500/[0.06] to-transparent border-blue-500/20'
                      : 'bg-zinc-900/30 border-white/[0.04] hover:border-white/10 hover:bg-zinc-900/50'
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-2xl overflow-hidden bg-zinc-800 border border-white/10">
                      {n.sender?.avatar ? (
                        <img
                          src={n.sender.avatar}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          alt=""
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900 text-sm font-black">
                          {n.sender?.name?.[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 group-hover:scale-110 transition-transform">
                      <TypeIcon type={n.type} />
                    </div>
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug">
                      <span className="font-black text-white group-hover:text-blue-400 transition-colors">
                        {n.sender?.name || n.sender?.username}
                      </span>
                      {' '}
                      <span className="text-zinc-400">{notificationText(n)}</span>
                    </p>
                    {n.comment && (
                      <p className="text-xs text-zinc-600 italic mt-0.5 line-clamp-1">&quot;{n.comment}&quot;</p>
                    )}
                    <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider mt-1">
                      {getTimeAgo(n.createdAt)}
                    </p>
                  </div>

                  {/* Arrow */}
                  <ArrowRight size={14} className="text-zinc-700 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all flex-shrink-0" />

                  {/* Unread pulse */}
                  {!n.read && (
                    <span className="absolute top-4 right-4 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  )
}