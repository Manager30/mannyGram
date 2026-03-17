'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, MessageCircle, Repeat2, Send, BadgeCheck } from 'lucide-react'
import { motion } from 'framer-motion'

interface PostCardProps {
  id?: string
  author: string
  handle?: string
  username?: string
  content: string
  timestamp?: string
  time?: string
  image?: string
  avatar?: string
  likes?: number
  comments?: number
  reposts?: number
  verified?: boolean
  initial?: string
  isLiked?: boolean
  onLikeToggle?: (id: string, newLiked: boolean, newCount: number) => void
}

function getTimeAgo(dateString?: string): string {
  if (!dateString) return ''
  const s = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

export default function PostCard({
  id, author, handle, username, content, timestamp, time,
  image, avatar, likes = 0, comments = 0, reposts = 0, views = 0,
  verified = false, initial, isLiked: initialLiked = false,
  onLikeToggle
}: PostCardProps) {
  const router = useRouter()
  const [liked, setLiked] = useState(initialLiked)
  const [likeCount, setLikeCount] = useState(likes)
  const [liking, setLiking] = useState(false)
  const [imgError, setImgError] = useState(false)

  const displayTime = timestamp ? getTimeAgo(timestamp) : (time || '')
  const displayHandle = handle || (username ? `@${username}` : '')
  const displayInitial = initial || author?.[0]?.toUpperCase() || '?'

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!id || liking) return
    setLiking(true)
    const newLiked = !liked
    setLiked(newLiked)
    setLikeCount(c => newLiked ? c + 1 : c - 1)
    try {
      const res = await fetch(`/api/posts/${id}/like`, { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setLiked(data.isLiked)
        setLikeCount(data.likeCount)
        onLikeToggle?.(id, data.isLiked, data.likeCount)
      } else {
        // Revert on failure
        setLiked(!newLiked)
        setLikeCount(c => newLiked ? c - 1 : c + 1)
      }
    } catch {
      setLiked(!newLiked)
      setLikeCount(c => newLiked ? c - 1 : c + 1)
    } finally {
      setLiking(false)
    }
  }

  const handleCardClick = () => {
    if (id) {
      fetch(`/api/posts/${id}/view`, { method: 'POST' })
      router.push(`/post/${id}`)
    }
  }

  // Skip posts with broken local image paths
  const hasValidImage = image && !imgError && !image.startsWith('/images/')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleCardClick}
      className="border-b border-white/8 px-4 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer group"
    >
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-sm flex-shrink-0 overflow-hidden">
          {avatar && !imgError
            ? <img src={avatar} alt="" className="w-full h-full object-cover" onError={() => setImgError(true)} />
            : <span className="text-white">{displayInitial}</span>
          }
        </div>

        <div className="flex-1 min-w-0">
          {/* Author row */}
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <span className="font-bold text-white text-sm">{author}</span>
            {verified && <BadgeCheck size={15} className="text-blue-400 flex-shrink-0" />}
            {displayHandle && <span className="text-white/40 text-sm truncate">{displayHandle}</span>}
            {displayTime && <><span className="text-white/20 text-xs">·</span><span className="text-white/40 text-xs">{displayTime}</span></>}
          </div>

          {/* Content */}
          <p className="text-white/90 text-sm leading-relaxed mb-3 whitespace-pre-wrap break-words">
            {content}
          </p>

          {/* Image — only show if valid Cloudinary/external URL */}
          {hasValidImage && (
            <div className="rounded-2xl overflow-hidden mb-3 border border-white/10">
              <img
                src={image}
                alt=""
                className="w-full object-cover max-h-[400px]"
                onError={() => setImgError(true)}
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between -ml-2">
            <div className="flex items-center gap-1">
              {/* Comment */}
              <button
                onClick={(e) => { e.stopPropagation(); if (id) router.push(`/post/${id}`) }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-white/40 hover:text-blue-400 hover:bg-blue-400/10 transition-all"
              >
                <MessageCircle size={18} />
                <span>{comments > 0 ? comments.toLocaleString() : ''}</span>
              </button>

              {/* Repost */}
              <button
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-white/40 hover:text-green-400 hover:bg-green-400/10 transition-all"
              >
                <Repeat2 size={18} />
                <span>{reposts > 0 ? reposts.toLocaleString() : ''}</span>
              </button>

              {/* Like */}
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={handleLike}
                disabled={liking}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  liked
                    ? 'text-red-400'
                    : 'text-white/40 hover:text-red-400'
                }`}
              >
                <Heart size={18} className={liked ? 'fill-red-400' : ''} />
                <span>{likeCount > 0 ? likeCount.toLocaleString() : ''}</span>
              </motion.button>

              {/* Views */}
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-white/40">
                <BarChart2 size={18} />
                <span>{views > 0 ? views.toLocaleString() : ''}</span>
              </div>
            </div>

            {/* Share */}
            <button
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-white/40 hover:text-purple-400 hover:bg-purple-400/10 transition-all"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}