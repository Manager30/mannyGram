'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, Send, Volume2, VolumeX, Pause, Play, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'

interface Story {
  _id: string
  mediaUrl: string
  mediaType: 'image' | 'video'
  thumbnail?: string
  duration?: number
  caption?: string
  createdAt: string
  viewCount: number
  likeCount: number
  hasViewed: boolean
  isLiked: boolean
}

interface StoryGroup {
  user: {
    _id: string
    username: string
    name: string
    avatar?: string
  }
  stories: Story[]
  hasUnviewed: boolean
}

interface Props {
  storyGroups: StoryGroup[]
  initialGroupIndex: number
  currentUserId: string
  onClose: () => void
}

export default function StoryViewer({ storyGroups, initialGroupIndex, currentUserId, onClose }: Props) {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(initialGroupIndex)
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [replyText, setReplyText] = useState('')
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [viewCount, setViewCount] = useState(0)
  const [showLikeAnim, setShowLikeAnim] = useState(false)
  const [sendingReply, setSendingReply] = useState(false)
  const [replySent, setReplySent] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)
  const longPressRef = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const currentGroup = storyGroups[currentGroupIndex]
  const currentStory = currentGroup?.stories[currentStoryIndex]
  const isOwnStory = currentGroup?.user._id === currentUserId
  const DURATION = (currentStory?.duration || 5) * 1000

  // ── MARK VIEWED ──
  useEffect(() => {
    if (currentStory && !currentStory.hasViewed && !isOwnStory) {
      fetch(`/api/stories/${currentStory._id}/view`, { method: 'POST' })
        .then(r => r.json())
        .then(d => { if (d.viewCount) setViewCount(d.viewCount) })
        .catch(() => {})
    }
  }, [currentStory?._id])

  // ── SYNC LIKE / COUNT STATE ──
  useEffect(() => {
    if (currentStory) {
      setIsLiked(currentStory.isLiked)
      setLikeCount(currentStory.likeCount)
      setViewCount(currentStory.viewCount)
    }
  }, [currentStory?._id])

  // ── NEXT / PREV ──
  const handleNext = useCallback(() => {
    if (currentStoryIndex < currentGroup.stories.length - 1) {
      setCurrentStoryIndex(p => p + 1)
      setProgress(0)
      startRef.current = null
    } else if (currentGroupIndex < storyGroups.length - 1) {
      setCurrentGroupIndex(p => p + 1)
      setCurrentStoryIndex(0)
      setProgress(0)
      startRef.current = null
    } else {
      onClose()
    }
  }, [currentGroupIndex, currentStoryIndex, currentGroup, storyGroups.length, onClose])

  const handlePrevious = useCallback(() => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(p => p - 1)
      setProgress(0)
      startRef.current = null
    } else if (currentGroupIndex > 0) {
      const prevGroup = storyGroups[currentGroupIndex - 1]
      setCurrentGroupIndex(p => p - 1)
      setCurrentStoryIndex(prevGroup.stories.length - 1)
      setProgress(0)
      startRef.current = null
    }
  }, [currentGroupIndex, currentStoryIndex, storyGroups])

  // ── PROGRESS ANIMATION ──
  useEffect(() => {
    if (isPaused || !currentStory) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      return
    }
    startRef.current = null
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts
      const elapsed = ts - startRef.current
      const p = Math.min((elapsed / DURATION) * 100, 100)
      setProgress(p)
      if (p >= 100) {
        handleNext()
      } else {
        rafRef.current = requestAnimationFrame(animate)
      }
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [currentStoryIndex, currentGroupIndex, isPaused, DURATION, handleNext])

  // ── VIDEO CONTROL ──
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (isPaused) v.pause()
    else v.play().catch(() => {})
  }, [isPaused])

  useEffect(() => {
    const v = videoRef.current
    if (v && currentStory?.mediaType === 'video') {
      v.currentTime = 0
      v.muted = isMuted
      if (!isPaused) v.play().catch(() => {})
    }
  }, [currentStory?._id])

  // ── KEYBOARD ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevious()
      else if (e.key === 'ArrowRight') handleNext()
      else if (e.key === ' ') { e.preventDefault(); setIsPaused(p => !p) }
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleNext, handlePrevious, onClose])

  // ── TOUCH HANDLERS ──
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    longPressRef.current = setTimeout(() => setIsPaused(true), 180)
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (longPressRef.current) { clearTimeout(longPressRef.current); longPressRef.current = null }
    setIsPaused(false)
    const dx = touchStartX.current - e.changedTouches[0].clientX
    const dy = touchStartY.current - e.changedTouches[0].clientY
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      dx > 0 ? handleNext() : handlePrevious()
    }
  }

  // ── LIKE ──
  const handleLike = async () => {
    if (isOwnStory) return
    const newLiked = !isLiked
    setIsLiked(newLiked)
    setLikeCount(c => newLiked ? c + 1 : c - 1)
    setShowLikeAnim(true)
    setTimeout(() => setShowLikeAnim(false), 800)
    try {
      const r = await fetch(`/api/stories/${currentStory._id}/like`, { method: 'POST' })
      if (r.ok) {
        const d = await r.json()
        setIsLiked(d.isLiked ?? d.liked ?? newLiked)
        setLikeCount(d.likeCount ?? likeCount)
      }
    } catch {
      setIsLiked(!newLiked)
      setLikeCount(c => newLiked ? c - 1 : c + 1)
    }
  }

  // ── REPLY / COMMENT ──
  const handleReply = async () => {
    if (!replyText.trim() || isOwnStory || sendingReply) return
    setSendingReply(true)
    try {
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: currentGroup.user._id,
          content: replyText.trim(),
          replyToStory: currentStory._id,
        }),
      })
      setReplySent(true)
      setReplyText('')
      setTimeout(() => setReplySent(false), 2000)
    } catch {
      // fail silently
    } finally {
      setSendingReply(false)
      setIsPaused(false)
    }
  }

  if (!currentGroup || !currentStory) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => { if (longPressRef.current) clearTimeout(longPressRef.current); setIsPaused(false) }}
    >
      {/* Ambient background glow */}
      <div className="absolute inset-0 opacity-30 blur-[80px] saturate-150 transition-all duration-1000 pointer-events-none">
        {currentStory.mediaType === 'image' && (
          <img src={currentStory.mediaUrl} alt="" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Nav arrows — desktop only */}
      {(currentGroupIndex > 0 || currentStoryIndex > 0) && (
        <button onClick={handlePrevious} className="absolute left-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white hidden md:flex items-center justify-center">
          <ChevronLeft size={22} />
        </button>
      )}
      {(currentGroupIndex < storyGroups.length - 1 || currentStoryIndex < currentGroup.stories.length - 1) && (
        <button onClick={handleNext} className="absolute right-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white hidden md:flex items-center justify-center">
          <ChevronRight size={22} />
        </button>
      )}

      {/* Story card */}
      <div className="relative w-full h-full md:h-[92vh] md:max-w-[420px] md:rounded-3xl overflow-hidden bg-zinc-950 flex flex-col shadow-[0_0_80px_rgba(0,0,0,0.8)]">

        {/* ── TOP OVERLAY ── */}
        <div className="absolute top-0 left-0 right-0 z-40 px-3 pt-3 pb-8 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none">
          {/* Progress bars */}
          <div className="flex gap-1.5 mb-4 pointer-events-none">
            {currentGroup.stories.map((s, idx) => (
              <div key={s._id} className="flex-1 h-[3px] bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-none"
                  style={{
                    width: idx === currentStoryIndex ? `${progress}%`
                      : idx < currentStoryIndex ? '100%' : '0%'
                  }}
                />
              </div>
            ))}
          </div>

          {/* User info row */}
          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex-shrink-0">
                <div className="w-full h-full rounded-full bg-black p-0.5">
                  {currentGroup.user.avatar ? (
                    <img src={currentGroup.user.avatar} className="w-full h-full rounded-full object-cover" alt="" />
                  ) : (
                    <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center text-white text-xs font-bold">
                      {currentGroup.user.name[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <p className="text-white text-sm font-bold leading-tight">{currentGroup.user.username}</p>
                <p className="text-white/50 text-[10px] uppercase tracking-wider">{getTimeAgo(currentStory.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {currentStory.mediaType === 'video' && (
                <button
                  onClick={() => setIsMuted(m => !m)}
                  className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
                >
                  {isMuted ? <VolumeX size={19} /> : <Volume2 size={19} />}
                </button>
              )}
              <button
                onClick={() => setIsPaused(p => !p)}
                className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
              >
                {isPaused ? <Play size={19} /> : <Pause size={19} />}
              </button>
              <button onClick={onClose} className="p-2 text-white hover:bg-white/10 rounded-full transition-colors">
                <X size={22} />
              </button>
            </div>
          </div>
        </div>

        {/* ── MEDIA ── */}
        <div className="relative flex-1 bg-zinc-900">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory._id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0"
            >
              {currentStory.mediaType === 'image' ? (
                <Image
                  src={currentStory.mediaUrl}
                  alt="Story"
                  fill
                  className="object-contain"
                  priority
                />
              ) : (
                <video
                  ref={videoRef}
                  src={currentStory.mediaUrl}
                  className="w-full h-full object-contain"
                  autoPlay
                  muted={isMuted}
                  playsInline
                  onEnded={handleNext}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Tap zones */}
          <div className="absolute inset-0 flex z-10">
            <div className="w-1/3 h-full cursor-pointer" onClick={handlePrevious} />
            <div className="w-1/3 h-full cursor-pointer" onClick={() => setIsPaused(p => !p)} />
            <div className="w-1/3 h-full cursor-pointer" onClick={handleNext} />
          </div>

          {/* Double-tap to like animation */}
          <AnimatePresence>
            {showLikeAnim && (
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 1.6, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
              >
                <Heart size={80} className="text-red-500 fill-red-500 drop-shadow-2xl" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Caption */}
          {currentStory.caption && (
            <div className="absolute bottom-4 left-0 right-0 px-5 z-20 pointer-events-none">
              <div className="inline-block px-4 py-2 rounded-2xl bg-black/50 backdrop-blur-md border border-white/10 text-white text-sm text-center w-full">
                {currentStory.caption}
              </div>
            </div>
          )}
        </div>

        {/* ── BOTTOM BAR ── */}
        <div className="relative z-40 px-4 py-4 bg-gradient-to-t from-black/95 to-transparent">
          {isOwnStory ? (
            /* OWN STORY — show view count */
            <div className="flex items-center gap-2 text-white/50 text-xs font-semibold uppercase tracking-widest">
              <Eye size={15} />
              <span>{viewCount} {viewCount === 1 ? 'view' : 'views'}</span>
              {likeCount > 0 && (
                <>
                  <span className="text-white/20">·</span>
                  <Heart size={13} className="fill-red-400 text-red-400" />
                  <span>{likeCount}</span>
                </>
              )}
            </div>
          ) : (
            /* VIEWER — reply + like + send */
            <div className="flex items-center gap-2.5">
              {/* Reply input */}
              <div className="flex-1 flex items-center bg-white/8 backdrop-blur-lg rounded-full border border-white/15 px-4 py-2.5 focus-within:border-white/30 focus-within:bg-white/12 transition-all">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={replySent ? '✓ Sent!' : `Reply to ${currentGroup.user.username}...`}
                  className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-white/40"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => { if (!replyText) setIsPaused(false) }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleReply() }}
                  disabled={sendingReply}
                />
                {replyText && (
                  <button
                    onClick={handleReply}
                    disabled={sendingReply}
                    className="ml-2 text-white/60 hover:text-white transition-colors disabled:opacity-50 flex-shrink-0"
                  >
                    {sendingReply
                      ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <Send size={16} />
                    }
                  </button>
                )}
              </div>

              {/* Like button */}
              <motion.button
                whileTap={{ scale: 1.4 }}
                onClick={handleLike}
                className="relative flex-shrink-0 p-2.5 rounded-full bg-white/8 border border-white/15 hover:bg-white/15 transition-all"
              >
                <Heart
                  size={22}
                  className={isLiked ? 'fill-red-500 text-red-500' : 'text-white'}
                />
                {likeCount > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full flex items-center justify-center border border-black">
                    <span className="text-[9px] text-white font-black">
                      {likeCount > 99 ? '99+' : likeCount}
                    </span>
                  </div>
                )}
              </motion.button>

              {/* Share / forward button */}
              <button className="flex-shrink-0 p-2.5 rounded-full bg-white/8 border border-white/15 hover:bg-white/15 transition-all">
                <Send size={22} className="text-white" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function getTimeAgo(dateString: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  return `${Math.floor(seconds / 86400)}d`
}