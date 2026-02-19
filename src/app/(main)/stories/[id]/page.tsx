'use client'
import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { X, Heart, Send, Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react'

export default function StoryViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const [story, setStory] = useState<any>(null)
  const [allStories, setAllStories] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    loadStories()
  }, [id])

  const loadStories = async () => {
    try {
      const res = await fetch(`/api/stories/my-stories`)
      const data = await res.json()
      if (data.stories?.length > 0) {
        setAllStories(data.stories)
        const idx = data.stories.findIndex((s: any) => s._id === id)
        setCurrentIndex(idx >= 0 ? idx : 0)
        setStory(data.stories[idx >= 0 ? idx : 0])
        // Mark as viewed
        fetch(`/api/stories/${data.stories[idx >= 0 ? idx : 0]._id}/view`, { method: 'POST' })
      }
    } catch (err) {
      router.push('/')
    }
  }

  useEffect(() => {
    if (paused || !story) return
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          handleNext()
          return 0
        }
        return p + (story.mediaType === 'video' ? 0.67 : 1.67)
      })
    }, 100)
    return () => clearInterval(interval)
  }, [paused, story])

  const handleNext = () => {
    if (currentIndex < allStories.length - 1) {
      const nextIdx = currentIndex + 1
      setCurrentIndex(nextIdx)
      setStory(allStories[nextIdx])
      setProgress(0)
      fetch(`/api/stories/${allStories[nextIdx]._id}/view`, { method: 'POST' })
    } else {
      router.push('/')
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1
      setCurrentIndex(prevIdx)
      setStory(allStories[prevIdx])
      setProgress(0)
    }
  }

  if (!story) return null

  return (
    <div className="fixed inset-0 bg-black z-[300]">
      {/* Progress bars */}
      <div className="absolute top-4 left-4 right-4 z-20 flex gap-1">
        {allStories.map((_, idx) => (
          <div key={idx} className="flex-1 h-0.5 bg-white/25 rounded-full overflow-hidden">
            {idx === currentIndex && (
              <motion.div
                className="h-full bg-white"
                style={{ width: `${progress}%` }}
              />
            )}
            {idx < currentIndex && (
              <div className="h-full bg-white w-full" />
            )}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-7 left-4 right-4 z-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src={story.author?.avatar || '/default-avatar.png'}
            className="w-9 h-9 rounded-full border-2 border-white/60"
            alt=""
          />
          <div>
            <p className="text-white font-bold text-sm drop-shadow">{story.author?.name}</p>
            <p className="text-white/60 text-xs">{new Date(story.createdAt).toLocaleTimeString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPaused(!paused)}
            className="w-8 h-8 bg-black/40 backdrop-blur rounded-full flex items-center justify-center"
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button
            onClick={() => router.push('/')}
            className="w-8 h-8 bg-black/40 backdrop-blur rounded-full flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Media */}
      <div className="absolute inset-0 flex items-center justify-center">
        {story.mediaType === 'video' ? (
          <video src={story.mediaUrl} className="max-w-full max-h-full object-contain" autoPlay muted loop />
        ) : (
          <img src={story.mediaUrl} className="max-w-full max-h-full object-contain" alt="" />
        )}
      </div>

      {/* Navigation */}
      {currentIndex > 0 && (
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/40 backdrop-blur rounded-full flex items-center justify-center z-20"
        >
          <ChevronLeft size={24} />
        </button>
      )}
      {currentIndex < allStories.length - 1 && (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/40 backdrop-blur rounded-full flex items-center justify-center z-20"
        >
          <ChevronRight size={24} />
        </button>
      )}

      {/* Caption */}
      {story.caption && (
        <div className="absolute bottom-20 left-4 right-4 z-20 text-center">
          <p className="text-white text-sm drop-shadow-lg">{story.caption}</p>
        </div>
      )}

      {/* Reply bar */}
      <div className="absolute bottom-6 left-4 right-4 z-20 flex items-center gap-2">
        <input
          className="flex-1 bg-white/10 border border-white/30 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/50"
          placeholder="Send message..."
        />
        <button className="w-10 h-10 bg-white/20 border border-white/30 rounded-full flex items-center justify-center">
          <Heart size={16} />
        </button>
        <button className="w-10 h-10 bg-white/20 border border-white/30 rounded-full flex items-center justify-center">
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}