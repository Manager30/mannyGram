'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, MessageCircle, Repeat2, Send, BadgeCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { useLikePost } from '@/app/hooks/use-posts'
import { useToast } from '@/app/hooks/use-toast'

interface QuotedPost {
  authorName?: string
  authorUsername?: string
  authorAvatar?: string
  authorVerified?: boolean
  content?: string
  image?: string
}

interface PostCardProps {
  id?: string
  author: string
  handle?: string
  username?: string
  content: string
  timestamp?: string
  time?: string
  image?: string
  images?: string[]
  avatar?: string
  likes?: number
  comments?: number
  reposts?: number
  quotedPost?: QuotedPost
  verified?: boolean
  initial?: string
  isLiked?: boolean
  onLikeToggle?: (id: string, newLiked: boolean, newCount: number) => void
  onQuote?: () => void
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
  image, images, avatar, likes = 0, comments = 0, reposts = 0,
  quotedPost, verified = false, initial, isLiked: initialLiked = false,
  onLikeToggle, onQuote
}: PostCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const likeMutation = useLikePost()
  const [liked, setLiked] = useState(initialLiked)
  const [likeCount, setLikeCount] = useState(likes)
  const [liking, setLiking] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setLiked(initialLiked)
    setLikeCount(likes)
  }, [initialLiked, likes])
  const lastTap = useRef<number>(0)
  const skipNavigation = useRef(false)

  const displayTime = timestamp ? getTimeAgo(timestamp) : (time || '')
  const displayHandle = handle || (username ? `@${username}` : '')
  const displayInitial = initial || author?.[0]?.toUpperCase() || '?'

  const handleLikeAction = async () => {
    if (!id || liking) return
    const previousLiked = liked
    const previousCount = likeCount
    const newLiked = !previousLiked

    setLiking(true)
    setLiked(newLiked)
    setLikeCount((current) => Math.max(0, newLiked ? current + 1 : current - 1))

    try {
      const data = await likeMutation.mutateAsync({ postId: id })
      setLiked(data.isLiked)
      setLikeCount(data.likeCount)
      onLikeToggle?.(id, data.isLiked, data.likeCount)
      toast({
        title: data.isLiked ? 'Post liked' : 'Like removed',
        description: data.isLiked
          ? 'Thanks for the like!'
          : 'You removed your like from this post.',
      })
    } catch (error) {
      setLiked(previousLiked)
      setLikeCount(previousCount)
      toast({
        title: 'Like failed',
        description: 'Unable to update like. Please try again.',
      })
    } finally {
      setLiking(false)
    }
  }

  const handleLike = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    await handleLikeAction()
  }

  const handleDoubleTap = async (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation()
    const now = Date.now()
    if (now - lastTap.current < 300) {
      skipNavigation.current = true
      await handleLikeAction()
      window.setTimeout(() => {
        skipNavigation.current = false
      }, 400)
    }
    lastTap.current = now
  }

  const handleCardClick = () => {
    if (skipNavigation.current) {
      return
    }
    if (id) router.push(`/post/${id}`)
  }

  const galleryImages = images?.filter(Boolean) ?? (image ? [image] : [])
  const hasValidImage = galleryImages.length > 0 && !imgError && !galleryImages[0].startsWith('/images/')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleCardClick}
      onDoubleClick={handleDoubleTap}
      onTouchEnd={handleDoubleTap}
      className="bg-slate-950/95 border border-white/10 shadow-[0_30px_70px_rgba(15,23,42,0.4)] rounded-4xl p-5 hover:border-blue-400/30 hover:shadow-[0_40px_90px_rgba(59,130,246,0.25)] transition-all cursor-pointer group"
    >
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full bg-linear-to-br from-sky-500 via-indigo-600 to-fuchsia-500 flex items-center justify-center font-bold text-sm text-white shrink-0 overflow-hidden shadow-lg">
          {avatar && !imgError
            ? <img src={avatar} alt="" className="w-full h-full object-cover" onError={() => setImgError(true)} />
            : <span className="text-white">{displayInitial}</span>
          }
        </div>

        <div className="flex-1 min-w-0">
          {/* Author row */}
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <span className="font-bold text-white text-sm">{author}</span>
            {verified && <BadgeCheck size={15} className="text-blue-400 shrink-0" />}
            {displayHandle && <span className="text-white/40 text-sm truncate">{displayHandle}</span>}
            {displayTime && <><span className="text-white/20 text-xs">·</span><span className="text-white/40 text-xs">{displayTime}</span></>}
          </div>

          {/* Content */}
          <p className="text-white/90 text-sm leading-relaxed mb-3 whitespace-pre-wrap wrap-break-word">
            {content}
          </p>

          {quotedPost && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 mb-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">{quotedPost.authorName || 'Quoted post'}</p>
                  {quotedPost.authorUsername && <p className="text-xs text-gray-400">@{quotedPost.authorUsername}</p>}
                </div>
                {quotedPost.authorVerified && <BadgeCheck size={16} className="text-blue-400" />}
              </div>
              <p className="mt-3 text-sm text-gray-200 whitespace-pre-wrap">{quotedPost.content}</p>
              {quotedPost.image && (
                <img
                  src={quotedPost.image}
                  alt="Quoted post image"
                  className="mt-3 w-full rounded-2xl object-cover"
                />
              )}
            </div>
          )}

          {/* Image — only show if valid Cloudinary/external URL */}
          {hasValidImage && (
            <div className={`rounded-2xl overflow-hidden mb-3 border border-white/10 ${galleryImages.length > 1 ? 'grid grid-cols-2 gap-2' : ''}`}>
              {galleryImages.map((src, index) => (
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt=""
                  className={`w-full object-cover ${galleryImages.length > 1 ? 'h-48' : 'max-h-100'}`}
                  onError={() => setImgError(true)}
                />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleLike}
              disabled={liking}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all ${
                liked
                  ? 'text-rose-400 bg-rose-400/10'
                  : 'text-slate-300 hover:text-rose-400 hover:bg-rose-400/10'
              }`}
            >
              <Heart size={16} className={liked ? 'fill-rose-400' : ''} />
              <span>{likeCount > 0 ? likeCount.toLocaleString() : 'Like'}</span>
            </motion.button>

            <button
              onClick={(e) => { e.stopPropagation(); if (id) router.push(`/post/${id}`) }}
              className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-slate-400 hover:text-sky-400 hover:bg-sky-400/10 transition-all"
            >
              <MessageCircle size={16} />
              <span>{comments > 0 ? comments.toLocaleString() : 'Reply'}</span>
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); onQuote?.() }}
              className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 transition-all"
            >
              <Repeat2 size={16} />
              <span>{reposts > 0 ? reposts.toLocaleString() : 'Quote'}</span>
            </button>

            <button
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-slate-400 hover:text-violet-400 hover:bg-violet-400/10 transition-all"
            >
              <Send size={16} />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}