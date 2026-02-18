'use client'

import { useState, useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Story {
  _id: string
  user: {
    _id: string
    name: string
    username: string
    avatar: string
  }
  image: string
  caption: string
  views: string[]
  createdAt: string
}

interface GroupedStory {
  user: {
    _id: string
    name: string
    username: string
    avatar: string
  }
  stories: Story[]
}

interface StoryViewerProps {
  stories: GroupedStory[]
  initialIndex: number
  onClose: () => void
}

export default function StoryViewer({ stories, initialIndex, onClose }: StoryViewerProps) {
  const [currentUserIndex, setCurrentUserIndex] = useState(initialIndex)
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)
  const [progress, setProgress] = useState(0)

  const currentGroup = stories[currentUserIndex]
  const currentStory = currentGroup?.stories[currentStoryIndex]

  useEffect(() => {
    if (!currentStory) return

    // Mark story as viewed
    fetch(`/api/stories/${currentStory._id}/view`, { method: 'POST' })

    // Auto-progress timer
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          handleNext()
          return 0
        }
        return prev + 2
      })
    }, 100) // 5 seconds per story (100 * 50ms = 5s)

    return () => clearInterval(timer)
  }, [currentStory?._id])

  const handleNext = () => {
    if (currentStoryIndex < currentGroup.stories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1)
      setProgress(0)
    } else if (currentUserIndex < stories.length - 1) {
      setCurrentUserIndex(currentUserIndex + 1)
      setCurrentStoryIndex(0)
      setProgress(0)
    } else {
      onClose()
    }
  }

  const handlePrevious = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1)
      setProgress(0)
    } else if (currentUserIndex > 0) {
      setCurrentUserIndex(currentUserIndex - 1)
      const prevGroup = stories[currentUserIndex - 1]
      setCurrentStoryIndex(prevGroup.stories.length - 1)
      setProgress(0)
    }
  }

  if (!currentStory) return null

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white z-10 p-2 hover:bg-white/10 rounded-full transition"
      >
        <X size={24} />
      </button>

      {/* Navigation */}
      <button
        onClick={handlePrevious}
        disabled={currentUserIndex === 0 && currentStoryIndex === 0}
        className="absolute left-4 text-white z-10 p-2 hover:bg-white/10 rounded-full transition disabled:opacity-50"
      >
        <ChevronLeft size={32} />
      </button>

      <button
        onClick={handleNext}
        className="absolute right-4 text-white z-10 p-2 hover:bg-white/10 rounded-full transition"
      >
        <ChevronRight size={32} />
      </button>

      {/* Story Container */}
      <div className="relative max-w-md w-full h-full max-h-[90vh] mx-auto">
        {/* Progress Bars */}
        <div className="absolute top-0 left-0 right-0 flex gap-1 p-2 z-10">
          {currentGroup.stories.map((_, idx) => (
            <div key={idx} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-100"
                style={{
                  width: idx < currentStoryIndex ? '100%' : idx === currentStoryIndex ? `${progress}%` : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-4 left-0 right-0 flex items-center gap-3 px-4 z-10">
          <img
            src={currentGroup.user.avatar}
            alt={currentGroup.user.name}
            className="w-10 h-10 rounded-full border-2 border-white"
          />
          <div className="flex-1">
            <p className="font-semibold text-white text-sm">{currentGroup.user.username}</p>
            <p className="text-white/70 text-xs">
              {formatDistanceToNow(new Date(currentStory.createdAt), { addSuffix: true })}
            </p>
          </div>
          <div className="flex items-center gap-1 text-white">
            <Eye size={16} />
            <span className="text-sm">{currentStory.views.length}</span>
          </div>
        </div>

        {/* Story Image */}
        <img
          src={currentStory.image}
          alt="Story"
          className="w-full h-full object-contain"
        />

        {/* Caption */}
        {currentStory.caption && (
          <div className="absolute bottom-4 left-0 right-0 px-4">
            <p className="text-white text-sm bg-black/50 rounded-lg p-3">
              {currentStory.caption}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}