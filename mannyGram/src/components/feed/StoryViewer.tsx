'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, Send, Volume2, VolumeX, Pause, Play, Eye, ChevronLeft, ChevronRight, Share2, Music } from 'lucide-react'
import Image from 'next/image'

// Add helper for time formatting
const getTimeAgo = (dateStr: string): string => {
  const date = new Date(dateStr)
  const s = Math.floor((Date.now() - date.getTime()) / 1000)
  if (s < 60) return 'now'
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h}h` : `${Math.floor(h / 24)}d`
}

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

const EMOJIS = ['❤️', '🔥', '👏', '😂', '😮', '😢', '😍', '🙌']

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
  const [floatingReactions, setFloatingReactions] = useState<{ id: number, emoji: string, x: number }[]>([])

  const videoRef = useRef<HTMLVideoElement>(null)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)
  const longPressRef = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const reactionIdRef = useRef(0)

  const currentGroup = storyGroups[currentGroupIndex]
  const currentStory = currentGroup?.stories[currentStoryIndex]
  const isOwnStory = currentGroup?.user._id === currentUserId
  const DURATION = (currentStory?.duration || 5) * 1000

  // ── REACTION HANDLER ──
  const handleReaction = (emoji: string) => {
    const id = reactionIdRef.current++
    const x = Math.random() * 60 - 30 // random horizontal offset
    setFloatingReactions(prev => [...prev, { id, emoji, x }])
    
    // Auto remove after animation
    setTimeout(() => {
      setFloatingReactions(prev => prev.filter(r => r.id !== id))
    }, 2000)

    // Optional: send to backend
    if (!isOwnStory) {
      fetch('/api/stories/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyId: currentStory._id, emoji })
      }).catch(() => {})
    }
  }

  // ── MARK VIEWED ──
  useEffect(() => {
    if (currentStory?._id && !currentStory.hasViewed && !isOwnStory) {
      fetch(`/api/stories/${currentStory._id}/view`, { method: 'POST' })
        .then(r => r.json())
        .then(d => { if (d.viewCount) setViewCount(d.viewCount) })
        .catch(() => {})
    }
  }, [currentStory?._id, isOwnStory])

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
        setIsLiked(d.isLiked)
        setLikeCount(d.likeCount)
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => { if (longPressRef.current) clearTimeout(longPressRef.current); setIsPaused(false) }}
    >
      {/* Floating Reactions Overlay */}
      <div className="absolute inset-0 pointer-events-none z-50">
        <AnimatePresence>
          {floatingReactions.map(reaction => (
            <motion.div
              key={reaction.id}
              initial={{ y: '80vh', x: `calc(50% + ${reaction.x}px)`, opacity: 0, scale: 0.5 }}
              animate={{ y: '20vh', opacity: 1, scale: 1.5 }}
              exit={{ opacity: 0, scale: 2 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute text-4xl"
            >
              {reaction.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Ambient background glow */}
      <div className="absolute inset-0 opacity-40 blur-[100px] saturate-200 transition-all duration-1000 pointer-events-none scale-110">
        {currentStory.mediaUrl && (
          <img src={currentStory.mediaUrl} alt="" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Story card container with Drag-to-dismiss */}
      <motion.div 
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.7}
        onDragEnd={(_, info) => {
          if (info.offset.y > 150) onClose()
        }}
        className="relative w-full h-full md:h-[92vh] md:max-w-[420px] md:rounded-3xl overflow-hidden bg-black flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.9)] transition-transform"
      >
        {/* ── TOP OVERLAY ── */}
        <div className="absolute top-0 left-0 right-0 z-40 px-3 pt-3 pb-10 bg-gradient-to-b from-black/90 via-black/40 to-transparent pointer-events-none">
          {/* Progress bars */}
          <div className="flex gap-1.5 mb-4 pointer-events-none">
            {currentGroup.stories.map((s, idx) => (
              <div key={s._id} className="flex-1 h-[2.5px] bg-white/20 rounded-full overflow-hidden">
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
            <div className="flex items-center gap-2.5 group cursor-pointer" onClick={() => router.push(`/profile/${currentGroup.user._id}`)}>
              <div className="relative w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex-shrink-0 animate-gradient-xy">
                <div className="w-full h-full rounded-full bg-black p-0.5">
                  {currentGroup.user.avatar ? (
                    <img src={currentGroup.user.avatar} className="w-full h-full rounded-full object-cover" alt="" />
                  ) : (
                    <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center text-white text-xs font-black">
                      {currentGroup.user.name[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <div className="drop-shadow-lg">
                <p className="text-white text-[13px] font-black leading-tight flex items-center gap-1.5">
                  {currentGroup.user.username}
                  <span className="w-1 h-1 bg-white/40 rounded-full" />
                  <span className="text-white/60 text-[11px] font-medium lowercase">{getTimeAgo(currentStory.createdAt)}</span>
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Music size={10} className="text-white/60" />
                  <p className="text-white/60 text-[10px] font-medium tracking-tight">Original Audio • {currentGroup.user.name}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              {currentStory.mediaType === 'video' && (
                <button
                  onClick={(e) => { e.stopPropagation(); setIsMuted(m => !m) }}
                  className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-90"
                >
                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); setIsPaused(p => !p) }}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-90"
              >
                {isPaused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onClose() }} 
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* ── MEDIA ── */}
        <div className="relative flex-1 bg-zinc-950 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory._id}
              initial={{ opacity: 0, scale: 1.1, x: 100 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -100 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {currentStory.mediaType === 'image' ? (
                <div className="relative w-full h-full">
                  <Image
                    src={currentStory.mediaUrl}
                    alt="Story"
                    fill
                    className="object-contain"
                    priority
                    draggable={false}
                  />
                </div>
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
            <div className="w-1/4 h-full cursor-pointer" onClick={handlePrevious} title="Previous" />
            <div className="w-1/2 h-full cursor-pointer" onClick={() => setIsPaused(p => !p)} title={isPaused ? "Play" : "Pause"} />
            <div className="w-1/4 h-full cursor-pointer" onClick={handleNext} title="Next" />
          </div>

          {/* Double-tap to like animation */}
          <AnimatePresence>
            {showLikeAnim && (
              <motion.div
                initial={{ scale: 0, opacity: 0, rotate: -20 }}
                animate={{ scale: [0, 1.5, 1.2], opacity: [0, 1, 0], rotate: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
              >
                <Heart size={100} className="text-white fill-white drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Caption / Stickers Overlay */}
          {currentStory.caption && (
            <div className="absolute bottom-24 left-0 right-0 px-8 z-20 pointer-events-none">
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="inline-block px-4 py-2.5 rounded-xl bg-black/40 backdrop-blur-xl border border-white/10 text-white text-[15px] font-medium text-center w-full shadow-2xl"
              >
                {currentStory.caption}
              </motion.div>
            </div>
          )}
        </div>

        {/* ── BOTTOM BAR ── */}
        <div className="relative z-40 px-4 pt-4 pb-8 bg-gradient-to-t from-black via-black/80 to-transparent">
          {/* Reaction Bubbles (Visible when paused or on tap) */}
          <AnimatePresence>
            {isPaused && !replyText && !isOwnStory && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="flex justify-between items-center mb-6 px-2"
              >
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className="text-2xl hover:scale-150 transition-transform active:scale-90 p-1"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {isOwnStory ? (
            /* OWN STORY — show detailed analytics */
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-5 text-white/90">
                <div className="flex items-center gap-1.5 cursor-pointer hover:text-white">
                  <Eye size={18} strokeWidth={2.5} />
                  <span className="text-sm font-black">{viewCount}</span>
                </div>
                <div className="flex items-center gap-1.5 cursor-pointer hover:text-white">
                  <Heart size={18} strokeWidth={2.5} />
                  <span className="text-sm font-black">{likeCount}</span>
                </div>
              </div>
              <button className="text-white/60 hover:text-white text-[11px] font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full border border-white/10 transition-colors">
                Insights
              </button>
            </div>
          ) : (
            /* VIEWER — reply + like + share */
            <div className="flex items-center gap-3">
              {/* Reply input */}
              <div className="flex-1 flex items-center bg-zinc-900/80 backdrop-blur-2xl rounded-full border border-white/10 px-5 py-3.5 focus-within:border-white/30 focus-within:bg-zinc-800 transition-all shadow-inner">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={replySent ? '✓ Message Sent' : 'Send message...'}
                  className="bg-transparent border-none outline-none text-white text-[15px] font-medium w-full placeholder-white/30"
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
                    className="ml-2 text-blue-400 hover:text-blue-300 font-bold text-sm transition-colors disabled:opacity-50 flex-shrink-0"
                  >
                    {sendingReply
                      ? <div className="w-4 h-4 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                      : 'Send'
                    }
                  </button>
                )}
              </div>

              {/* Like button */}
              <motion.button
                whileTap={{ scale: 1.5 }}
                onClick={handleLike}
                className="relative flex-shrink-0 p-3 rounded-full hover:bg-white/5 transition-all"
              >
                <Heart
                  size={26}
                  strokeWidth={2.5}
                  className={isLiked ? 'fill-red-500 text-red-500' : 'text-white'}
                />
              </motion.button>

              {/* Share button */}
              <button className="flex-shrink-0 p-3 rounded-full hover:bg-white/5 transition-all">
                <Share2 size={26} strokeWidth={2.5} className="text-white" />
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Nav arrows — desktop only */}
      <div className="hidden lg:contents">
        {(currentGroupIndex > 0 || currentStoryIndex > 0) && (
          <button 
            onClick={handlePrevious} 
            className="absolute left-10 z-50 p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-xl border border-white/10 text-white transition-all hover:scale-110 active:scale-90"
          >
            <ChevronLeft size={32} strokeWidth={2.5} />
          </button>
        )}
        {(currentGroupIndex < storyGroups.length - 1 || currentStoryIndex < currentGroup.stories.length - 1) && (
          <button 
            onClick={handleNext} 
            className="absolute right-10 z-50 p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-xl border border-white/10 text-white transition-all hover:scale-110 active:scale-90"
          >
            <ChevronRight size={32} strokeWidth={2.5} />
          </button>
        )}
      </div>

      <style jsx global>{`
        @keyframes gradient-xy {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-xy {
          background-size: 200% 200%;
          animation: gradient-xy 3s ease infinite;
        }
      `}</style>
    </motion.div>
  )
}