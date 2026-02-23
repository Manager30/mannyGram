'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Heart, Send, MoreVertical, Volume2, VolumeX, Pause, Play } from 'lucide-react'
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
  const [showReplyInput, setShowReplyInput] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [viewCount, setViewCount] = useState(0)

  const videoRef = useRef<HTMLVideoElement>(null)
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null)
  const touchStartXRef = useRef<number>(0)
  const touchStartYRef = useRef<number>(0)
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null)

  const currentGroup = storyGroups[currentGroupIndex]
  const currentStory = currentGroup?.stories[currentStoryIndex]
  const isOwnStory = currentGroup?.user._id === currentUserId

  const STORY_DURATION = (currentStory?.duration || 5) * 1000

  // Mark story as viewed
  useEffect(() => {
    if (currentStory && !currentStory.hasViewed && !isOwnStory) {
      markAsViewed(currentStory._id)
    }
  }, [currentStory?._id, isOwnStory])

  // Set initial like state
  useEffect(() => {
    if (currentStory) {
      setIsLiked(currentStory.isLiked)
      setLikeCount(currentStory.likeCount)
      setViewCount(currentStory.viewCount)
    }
  }, [currentStory?._id])

  const markAsViewed = async (storyId: string) => {
    try {
      const res = await fetch(`/api/stories/${storyId}/view`, {
        method: 'POST',
      })
      if (res.ok) {
        const data = await res.json()
        if (data.viewCount) {
          setViewCount(data.viewCount)
        }
      }
    } catch (error) {
      console.error('Failed to mark as viewed:', error)
    }
  }

  // Progress timer
  useEffect(() => {
    if (!currentStory || isPaused) {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current)
      }
      return
    }

    setProgress(0)
    const startTime = Date.now()

    const updateProgress = () => {
      const elapsed = Date.now() - startTime
      const newProgress = (elapsed / STORY_DURATION) * 100

      if (newProgress >= 100) {
        handleNext()
      } else {
        setProgress(newProgress)
      }
    }

    progressTimerRef.current = setInterval(updateProgress, 16)

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current)
      }
    }
  }, [currentGroupIndex, currentStoryIndex, isPaused, STORY_DURATION])

  // Video controls
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isPaused) {
      video.pause()
    } else {
      video.play().catch(err => console.error('Video play error:', err))
    }
  }, [isPaused, currentStory?._id])

  // Reset video when changing stories
  useEffect(() => {
    const video = videoRef.current
    if (video && currentStory?.mediaType === 'video') {
      video.currentTime = 0
      video.muted = isMuted
      if (!isPaused) {
        video.play().catch(err => console.error('Video play error:', err))
      }
    }
  }, [currentStory?._id, isMuted])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          handlePrevious()
          break
        case 'ArrowRight':
          handleNext()
          break
        case ' ':
          e.preventDefault()
          setIsPaused(p => !p)
          break
        case 'Escape':
          onClose()
          break
        case 'm':
        case 'M':
          if (currentStory?.mediaType === 'video') {
            setIsMuted(m => !m)
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentStory, currentGroupIndex, currentStoryIndex])

  const handleNext = useCallback(() => {
    if (currentStoryIndex < currentGroup.stories.length - 1) {
      setCurrentStoryIndex(prev => prev + 1)
      setProgress(0)
    } else if (currentGroupIndex < storyGroups.length - 1) {
      setCurrentGroupIndex(prev => prev + 1)
      setCurrentStoryIndex(0)
      setProgress(0)
    } else {
      onClose()
    }
  }, [currentGroupIndex, currentStoryIndex, currentGroup, storyGroups.length, onClose])

  const handlePrevious = useCallback(() => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1)
      setProgress(0)
    } else if (currentGroupIndex > 0) {
      const prevGroup = storyGroups[currentGroupIndex - 1]
      setCurrentGroupIndex(prev => prev - 1)
      setCurrentStoryIndex(prevGroup.stories.length - 1)
      setProgress(0)
    }
  }, [currentGroupIndex, currentStoryIndex, storyGroups])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX
    touchStartYRef.current = e.touches[0].clientY

    longPressTimerRef.current = setTimeout(() => {
      setIsPaused(true)
    }, 200)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      setIsPaused(false)
    }

    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY
    const diffX = touchStartXRef.current - touchEndX
    const diffY = touchStartYRef.current - touchEndY

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        handleNext()
      } else {
        handlePrevious()
      }
    }
  }

  const handleTouchCancel = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      setIsPaused(false)
    }
  }

  const handleLike = async () => {
    if (isOwnStory) return
    
    const newIsLiked = !isLiked
    const newLikeCount = newIsLiked ? likeCount + 1 : likeCount - 1
    
    setIsLiked(newIsLiked)
    setLikeCount(newLikeCount)

    try {
      const res = await fetch(`/api/stories/${currentStory._id}/like`, {
        method: 'POST',
      })
      if (res.ok) {
        const data = await res.json()
        setIsLiked(data.isLiked)
        setLikeCount(data.likeCount)
      }
    } catch (error) {
      console.error('Failed to like story:', error)
      setIsLiked(!newIsLiked)
      setLikeCount(likeCount)
    }
  }

  const handleReply = async () => {
    if (!replyText.trim() || isOwnStory) return

    const message = replyText.trim()
    setReplyText('')
    setShowReplyInput(false)

    try {
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: currentGroup.user._id,
          content: message,
          replyToStory: currentStory._id
        })
      })
    } catch (error) {
      console.error('Failed to send reply:', error)
    }
  }

  if (!currentGroup || !currentStory) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black z-[100]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors backdrop-blur-sm"
      >
        <X className="w-6 h-6 text-white" />
      </button>

      {(currentGroupIndex > 0 || currentStoryIndex > 0) && (
        <button
          onClick={handlePrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-black/50 hover:bg-black/70 transition-colors backdrop-blur-sm hidden md:flex"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
      )}

      {(currentGroupIndex < storyGroups.length - 1 || currentStoryIndex < currentGroup.stories.length - 1) && (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-black/50 hover:bg-black/70 transition-colors backdrop-blur-sm hidden md:flex"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      )}

      <div className="relative w-full h-full max-w-[500px] mx-auto flex flex-col">
        
        {/* Progress Bars */}
        <div className="absolute top-0 left-0 right-0 z-30 flex gap-1 p-2">
          {currentGroup.stories.map((story, index) => (
            <div
              key={story._id}
              className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
            >
              <motion.div
                className="h-full bg-white rounded-full"
                initial={{ width: '0%' }}
                animate={{
                  width: index === currentStoryIndex
                    ? `${progress}%`
                    : index < currentStoryIndex
                    ? '100%'
                    : '0%'
                }}
                transition={{ duration: 0.05, ease: 'linear' }}
              />
            </div>
          ))}
        </div>

        {/* User Header */}
        <div className="absolute top-4 left-0 right-0 z-30 px-4 pt-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white flex-shrink-0">
                {currentGroup.user.avatar ? (
                  <Image
                    src={currentGroup.user.avatar}
                    alt={currentGroup.user.username}
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                    {currentGroup.user.name[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">
                  {currentGroup.user.username}
                </p>
                <p className="text-white/70 text-xs">
                  {getTimeAgo(currentStory.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentStory.mediaType === 'video' && (
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors backdrop-blur-sm"
                >
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-white" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-white" />
                  )}
                </button>
              )}
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors backdrop-blur-sm"
              >
                {isPaused ? (
                  <Play className="w-5 h-5 text-white" />
                ) : (
                  <Pause className="w-5 h-5 text-white" />
                )}
              </button>
              <button className="p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors backdrop-blur-sm">
                <MoreVertical className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Media */}
        <div className="relative flex-1 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.2 }}
              className="relative w-full h-full"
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
                  loop={false}
                  onEnded={handleNext}
                />
              )}

              {currentStory.caption && (
                <div className="absolute bottom-24 left-4 right-4">
                  <p className="text-white text-sm bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
                    {currentStory.caption}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-0 flex z-10">
            <div className="w-1/3 h-full cursor-pointer" onClick={handlePrevious} />
            <div className="w-1/3 h-full cursor-pointer" onClick={() => setIsPaused(!isPaused)} />
            <div className="w-1/3 h-full cursor-pointer" onClick={handleNext} />
          </div>
        </div>

        {/* Bottom Actions */}
        {!isOwnStory && (
          <div className="absolute bottom-0 left-0 right-0 z-30 p-4 pb-6">
            <AnimatePresence mode="wait">
              {showReplyInput ? (
                <motion.div
                  key="reply-input"
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  className="flex items-center gap-2 bg-black/50 backdrop-blur-md rounded-full p-2 border border-white/20"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleReply()}
                    placeholder={`Reply to ${currentGroup.user.username}...`}
                    className="flex-1 bg-transparent text-white placeholder-white/60 outline-none px-4 py-2 text-sm"
                    autoFocus
                  />
                  <button
                    onClick={handleReply}
                    disabled={!replyText.trim()}
                    className="p-2 rounded-full bg-white hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <Send className="w-5 h-5 text-black" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="action-buttons"
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  className="flex items-center gap-2"
                >
                  <div
                    onClick={() => setShowReplyInput(true)}
                    className="flex-1 bg-black/50 backdrop-blur-md rounded-full px-5 py-3 cursor-pointer hover:bg-black/60 transition-colors border border-white/20"
                  >
                    <span className="text-white/70 text-sm font-medium">
                      Send message
                    </span>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handleLike}
                    className="p-3 rounded-full bg-black/50 hover:bg-black/60 backdrop-blur-md transition-colors border border-white/20 relative"
                  >
                    <Heart
                      className={`w-6 h-6 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`}
                    />
                    {likeCount > 0 && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full flex items-center justify-center"
                      >
                        <span className="text-white text-[10px] font-bold">
                          {likeCount > 99 ? '99+' : likeCount}
                        </span>
                      </motion.div>
                    )}
                  </motion.button>
                  <button className="p-3 rounded-full bg-black/50 hover:bg-black/60 backdrop-blur-md transition-colors border border-white/20">
                    <Send className="w-6 h-6 text-white" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* View Count for Own Stories */}
        {isOwnStory && viewCount > 0 && (
          <div className="absolute bottom-6 left-4 z-30">
            <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/20">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              <span className="text-white text-xs font-semibold">
                {viewCount}
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  return `${Math.floor(seconds / 86400)}d`
}