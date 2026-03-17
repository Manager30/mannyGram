'use client'

export const dynamic = 'force-dynamic'





import { useEffect, useState, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Heart, MessageCircle, Share, MoreHorizontal, 
  Volume2, VolumeX, Play, Pause, ArrowLeft,
  CheckCircle2, Music, Bookmark, Send
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function ReelsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [reels, setReels] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [muted, setMuted] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [showComments, setShowComments] = useState(false)
  const [comment, setComment] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadReels()
  }, [])

  useEffect(() => {
    if (videoRef.current && playing) {
      videoRef.current.play()
    } else if (videoRef.current) {
      videoRef.current.pause()
    }
  }, [currentIndex, playing])

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        const scrollTop = containerRef.current.scrollTop
        const itemHeight = window.innerHeight
        const index = Math.round(scrollTop / itemHeight)
        if (index !== currentIndex) {
          setCurrentIndex(index)
          setPlaying(true)
        }
      }
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [currentIndex])

  const loadReels = async () => {
    try {
      const res = await fetch('/api/reels/feed')
      const data = await res.json()
      setReels(data.reels || [])
    } catch (error) {
      console.error('Failed to load reels:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async (reelId: string) => {
    try {
      const res = await fetch(`/api/reels/${reelId}/like`, { method: 'POST' })
      const data = await res.json()
      
      if (data.success) {
        setReels(reels.map(r => 
          r._id === reelId 
            ? { ...r, likes: data.liked ? [...r.likes, user?.id] : r.likes.filter((id: string) => id !== user?.id) }
            : r
        ))
      }
    } catch (error) {
      console.error('Like error:', error)
    }
  }

  const handleComment = async (reelId: string) => {
    if (!comment.trim()) return
    
    try {
      await fetch(`/api/reels/${reelId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: comment })
      })
      setComment('')
      setShowComments(false)
    } catch (error) {
      console.error('Comment error:', error)
    }
  }

  const togglePlayPause = () => {
    setPlaying(!playing)
  }

  if (loading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-white" />
      </div>
    )
  }

  const currentReel = reels[currentIndex]

  return (
    <div className="h-screen bg-black text-white overflow-hidden relative">
      <div className="absolute top-0 left-0 right-0 z-50 p-4 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent">
        <button 
          onClick={() => router.back()}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black">Reels</h1>
        <button className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div 
        ref={containerRef}
        className="h-full overflow-y-scroll snap-y snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {reels.map((reel, index) => (
          <div 
            key={reel._id} 
            className="h-screen snap-start snap-always relative"
          >
            <video
              ref={index === currentIndex ? videoRef : null}
              src={reel.videoUrl}
              loop
              muted={muted}
              playsInline
              className="w-full h-full object-cover"
              onClick={togglePlayPause}
            />

            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 pointer-events-none" />

            <AnimatePresence>
              {!playing && index === currentIndex && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <div className="w-20 h-20 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                    <Play size={40} fill="white" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute bottom-0 left-0 right-0 p-6 space-y-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.push(`/profile/${reel.author._id}`)}
                  className="relative"
                >
                  <img 
                    src={reel.author.avatar} 
                    className="w-12 h-12 rounded-full border-2 border-white/20"
                  />
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{reel.author.name}</span>
                    {reel.author.isVerified && (
                      <CheckCircle2 size={16} className="text-blue-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-300">@{reel.author.username}</p>
                </div>
                <button className="px-6 py-2 bg-white text-black rounded-full font-bold text-sm">
                  Follow
                </button>
              </div>

              {reel.caption && (
                <p className="text-sm leading-relaxed">
                  {reel.caption}
                </p>
              )}

              {reel.music && (
                <div className="flex items-center gap-2 text-sm">
                  <Music size={16} />
                  <span className="font-semibold">{reel.music.name}</span>
                  <span className="text-gray-400">Ã‚Â· {reel.music.artist}</span>
                </div>
              )}
            </div>

            <div className="absolute right-4 bottom-32 flex flex-col gap-6 items-center">
              <button 
                onClick={() => handleLike(reel._id)}
                className="flex flex-col items-center gap-1"
              >
                <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                  <Heart 
                    size={28}
                    className={reel.likes.includes(user?.id) ? 'fill-red-500 text-red-500' : 'text-white'}
                  />
                </div>
                <span className="text-xs font-bold">
                  {reel.likes.length > 0 ? `${(reel.likes.length / 1000).toFixed(1)}K` : 0}
                </span>
              </button>

              <button 
                onClick={() => setShowComments(true)}
                className="flex flex-col items-center gap-1"
              >
                <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                  <MessageCircle size={28} />
                </div>
                <span className="text-xs font-bold">
                  {reel.comments.length > 0 ? reel.comments.length : 0}
                </span>
              </button>

              <button className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                  <Share size={28} />
                </div>
                <span className="text-xs font-bold">{reel.shares}</span>
              </button>

              <button className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                  <Bookmark size={28} />
                </div>
              </button>

              <button 
                onClick={() => setMuted(!muted)}
                className="flex flex-col items-center gap-1"
              >
                <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                  {muted ? <VolumeX size={28} /> : <Volume2 size={28} />}
                </div>
              </button>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl"
          >
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-lg font-black">Comments</h2>
                <button 
                  onClick={() => setShowComments(false)}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <ArrowLeft size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {currentReel?.comments.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    <p>No comments yet. Be the first!</p>
                  </div>
                ) : (
                  currentReel?.comments.map((c: any, i: number) => (
                    <div key={i} className="mb-4 flex gap-3">
                      <img src={c.user.avatar} className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="font-bold text-sm">{c.user.name}</p>
                        <p className="text-sm text-gray-300">{c.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <img src={user?.avatar} className="w-10 h-10 rounded-full" />
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 bg-white/10 rounded-full px-4 py-3 outline-none"
                  />
                  <button 
                    onClick={() => handleComment(currentReel._id)}
                    disabled={!comment.trim()}
                    className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  )
}


