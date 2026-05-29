'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Heart, Send, MoreVertical, Volume2, VolumeX, Pause, Play, Loader } from 'lucide-react'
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
  const [preloadedStories, setPreloadedStories] = useState<Set<string>>(new Set())
  const [isLoadingMedia, setIsLoadingMedia] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null)
  const touchStartXRef = useRef<number>(0)
  const touchStartYRef = useRef<number>(0)
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null)
  const preloadAbortRef = useRef<AbortController | null>(null)

  const currentGroup = storyGroups[currentGroupIndex]
  const currentStory = currentGroup?.stories[currentStoryIndex]
  const isOwnStory = currentGroup?.user._id === currentUserId

  const STORY_DURATION = (currentStory?.duration || 5) * 1000

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // STORY PRE-FETCHING (Zero-Latency Viewing)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const getNextStories = useCallback(() => {
    const nextStories: { story: Story; groupIndex: number; storyIndex: number }[] = []
    
    // Next story in current group
    if (currentStoryIndex < currentGroup?.stories.length - 1) {
      nextStories.push({
        story: currentGroup.stories[currentStoryIndex + 1],
        groupIndex: currentGroupIndex,
        storyIndex: currentStoryIndex + 1
      })
    } else if (currentGroupIndex < storyGroups.length - 1) {
      // First story in next group
      nextStories.push({
        story: storyGroups[currentGroupIndex + 1].stories[0],
        groupIndex: currentGroupIndex + 1,
        storyIndex: 0
      })
    }

    // Story after that
    if (nextStories.length > 0) {
      const nextGroup = nextStories[0].groupIndex
      const nextIdx = nextStories[0].storyIndex
      const nextGroup_data = storyGroups[nextGroup]

      if (nextIdx < nextGroup_data?.stories.length - 1) {
        nextStories.push({
          story: nextGroup_data.stories[nextIdx + 1],
          groupIndex: nextGroup,
          storyIndex: nextIdx + 1
        })
      } else if (nextGroup < storyGroups.length - 1) {
        nextStories.push({
          story: storyGroups[nextGroup + 1].stories[0],
          groupIndex: nextGroup + 1,
          storyIndex: 0
        })
      }
    }

    return nextStories
  }, [currentGroupIndex, currentStoryIndex, currentGroup, storyGroups])

  // Pre-fetch images and videos for next stories
  useEffect(() => {
    const preloadNextStories = async () => {
      const nextStories = getNextStories()
      
      for (const { story } of nextStories) {
        if (preloadedStories.has(story._id)) continue

        try {
          if (story.mediaType === 'image') {
            // Pre-load image
            const img = new window.Image()
            img.src = story.mediaUrl
            await new Promise((resolve, reject) => {
              img.onload = resolve
              img.onerror = reject
            })
          } else if (story.mediaType === 'video') {
            // Pre-load video with fetch
            const controller = new AbortController()
            preloadAbortRef.current = controller
            
            const response = await fetch(story.mediaUrl, {
              method: 'HEAD',
              signal: controller.signal
            })
            
            if (response.ok) {
              // Further pre-fetch by creating a video element
              const video = document.createElement('video')
              video.src = story.mediaUrl
              video.preload = 'metadata'
            }
          }
          
          setPreloadedStories(prev => new Set([...prev, story._id]))
        } catch (err) {
          // Silently fail — user can still navigate
          console.debug(`Pre-fetch failed for story ${story._id}:`, err)
        }
      }
    }

    preloadNextStories()

    return () => {
      preloadAbortRef.current?.abort()
    }
  }, [currentGroupIndex, currentStoryIndex, getNextStories, preloadedStories])

  // Set initial like state
  useEffect(() => {
    if (currentStory) {
      setIsLiked(currentStory.isLiked)
      setLikeCount(currentStory.likeCount)
      setViewCount(currentStory.viewCount)
      setIsLoadingMedia(false)
    }
  }, [currentStory?._id])

  // Mark story as viewed
  useEffect(() => {
    if (currentStory && !currentStory.hasViewed && !isOwnStory) {
      markAsViewed(currentStory._id)
    }
  }, [currentStory?._id, isOwnStory])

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
      transition={{ duration: 0.15 }}
      className="fixed inset-0 bg-gradient-to-br from-black via-black to-black/95 z-[100] backdrop-blur-xl"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      {/* Cinematic dark overlay grain effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.02)_1px,_transparent_1px)] bg-[length:50px_50px] pointer-events-none opacity-30" />

      {/* Close Button - Enhanced Glass */}
      <motion.button
        whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.15)' }}
        whileTap={{ scale: 0.95 }}
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/15 transition-all backdrop-blur-xl border border-white/20 shadow-lg hover:shadow-xl"
      >
        <X className="w-6 h-6 text-white" />
      </motion.button>

      {/* Previous Button - Enhanced Glass */}
      {(currentGroupIndex > 0 || currentStoryIndex > 0) && (
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.15)' }}
          whileTap={{ scale: 0.95 }}
          onClick={handlePrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-white/10 hover:bg-white/15 transition-all backdrop-blur-xl border border-white/20 shadow-lg hidden md:flex"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </motion.button>
      )}

      {/* Next Button - Enhanced Glass */}
      {(currentGroupIndex < storyGroups.length - 1 || currentStoryIndex < currentGroup.stories.length - 1) && (
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.15)' }}
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-white/10 hover:bg-white/15 transition-all backdrop-blur-xl border border-white/20 shadow-lg hidden md:flex"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </motion.button>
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

        {/* User Header - Enhanced Glass */}
        <div className="absolute top-4 left-0 right-0 z-30 px-4 pt-8">
          <div className="flex items-center justify-between bg-gradient-to-r from-white/5 to-transparent rounded-2xl p-3 backdrop-blur-xl border border-white/10 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 flex-shrink-0 shadow-lg">
                {currentGroup.user.avatar ? (
                  <Image
                    src={currentGroup.user.avatar}
                    alt={currentGroup.user.username}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                    {currentGroup.user.name[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <p className="text-white font-bold text-sm">
                  {currentGroup.user.username}
                </p>
                <p className="text-white/60 text-xs">
                  {getTimeAgo(currentStory.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentStory.mediaType === 'video' && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/15 transition-all backdrop-blur-xl border border-white/20 shadow-lg"
                >
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-white" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-white" />
                  )}
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsPaused(!isPaused)}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/15 transition-all backdrop-blur-xl border border-white/20 shadow-lg"
              >
                {isPaused ? (
                  <Play className="w-5 h-5 text-white" />
                ) : (
                  <Pause className="w-5 h-5 text-white" />
                )}
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/15 transition-all backdrop-blur-xl border border-white/20 shadow-lg">
                <MoreVertical className="w-5 h-5 text-white" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Media - Enhanced with Loading Indicator */}
        <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-black/50">
          {/* Loading indicator - shows before media loads */}
          <AnimatePresence>
            {isLoadingMedia && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center z-20 bg-black/30 backdrop-blur-sm"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                >
                  <Loader className="w-8 h-8 text-white/60" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory._id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {currentStory.mediaType === 'image' ? (
                <Image
                  src={currentStory.mediaUrl}
                  alt="Story"
                  fill
                  className="object-contain"
                  priority
                  onLoadingComplete={() => setIsLoadingMedia(false)}
                  onError={() => setIsLoadingMedia(false)}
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
                  onLoadedData={() => setIsLoadingMedia(false)}
                  onError={() => setIsLoadingMedia(false)}
                  onEnded={handleNext}
                />
              )}

              {/* Caption - Enhanced Glass */}
              {currentStory.caption && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-24 left-4 right-4 max-w-sm"
                >
                  <p className="text-white text-sm bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-xl px-4 py-3 border border-white/20 shadow-lg">
                    {currentStory.caption}
                  </p>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Click zones for navigation */}
          <div className="absolute inset-0 flex z-10">
            <div className="w-1/3 h-full cursor-pointer" onClick={handlePrevious} />
            <div className="w-1/3 h-full cursor-pointer" onClick={() => setIsPaused(!isPaused)} />
            <div className="w-1/3 h-full cursor-pointer" onClick={handleNext} />
          </div>
        </div>

        {/* Bottom Actions - Enhanced Glass */}
        {!isOwnStory && (
          <div className="absolute bottom-0 left-0 right-0 z-30 p-4 pb-6 bg-gradient-to-t from-black via-black/70 to-transparent">
            <AnimatePresence mode="wait">
              {showReplyInput ? (
                <motion.div
                  key="reply-input"
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-full p-2 border border-white/20 shadow-xl"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleReply()}
                    placeholder={`Reply to ${currentGroup.user.username}...`}
                    className="flex-1 bg-transparent text-white placeholder-white/50 outline-none px-4 py-3 text-sm font-medium"
                    autoFocus
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReply}
                    disabled={!replyText.trim()}
                    className="p-2.5 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 transition-all disabled:opacity-40 shadow-lg"
                  >
                    <Send className="w-5 h-5 text-white fill-white" />
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="action-buttons"
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-3"
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowReplyInput(true)}
                    className="flex-1 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-full px-5 py-3.5 cursor-pointer hover:from-white/15 hover:to-white/10 transition-all border border-white/20 shadow-lg"
                  >
                    <span className="text-white/80 text-sm font-semibold">
                      Send message
                    </span>
                  </motion.div>
                  
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    whileHover={{ scale: 1.05 }}
                    onClick={handleLike}
                    className="p-3.5 rounded-full bg-gradient-to-r from-white/10 to-white/5 hover:from-white/15 hover:to-white/10 backdrop-blur-xl transition-all border border-white/20 shadow-lg relative"
                  >
                    <Heart
                      className={`w-6 h-6 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`}
                    />
                    {likeCount > 0 && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1.5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg border border-white/20"
                      >
                        <span className="text-white text-[10px] font-bold">
                          {likeCount > 99 ? '99+' : likeCount}
                        </span>
                      </motion.div>
                    )}
                  </motion.button>
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-3.5 rounded-full bg-gradient-to-r from-white/10 to-white/5 hover:from-white/15 hover:to-white/10 backdrop-blur-xl transition-all border border-white/20 shadow-lg">
                    <Send className="w-6 h-6 text-white" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* View Count for Own Stories - Enhanced Glass */}
        {isOwnStory && viewCount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bottom-6 left-4 z-30"
          >
            <div className="flex items-center gap-2 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-full px-4 py-2 border border-white/20 shadow-lg">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              <span className="text-white text-sm font-bold">
                {viewCount}
              </span>
            </div>
          </motion.div>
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