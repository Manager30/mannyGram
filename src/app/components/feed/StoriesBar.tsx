'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Plus } from 'lucide-react'
import StoryViewer from './StoryViewer'
import CreateStoryModal from './CreateStoryModal'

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

export default function StoriesBar() {
  const { user } = useAuth()
  const [stories, setStories] = useState<GroupedStory[]>([])
  const [showViewer, setShowViewer] = useState(false)
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0)
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    loadStories()
  }, [])

  const loadStories = async () => {
    try {
      const res = await fetch('/api/stories')
      const data = await res.json()
      setStories(data.stories || [])
    } catch (error) {
      console.error('Failed to load stories:', error)
    }
  }

  const handleStoryClick = (index: number) => {
    setSelectedStoryIndex(index)
    setShowViewer(true)
  }

  const handleStoryCreated = () => {
    setShowCreateModal(false)
    loadStories()
  }

  return (
    <>
      <div className="flex gap-4 p-4 overflow-x-auto border-b bg-white scrollbar-hide">
        {/* Create Story */}
        {user && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex flex-col items-center gap-2 flex-shrink-0 group"
          >
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-16 h-16 rounded-full border-2 border-gray-200"
              />
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
                <Plus size={14} className="text-white" />
              </div>
            </div>
            <span className="text-xs font-medium">Your Story</span>
          </button>
        )}

        {/* Stories */}
        {stories.map((storyGroup, index) => {
          const hasUnviewed = storyGroup.stories.some(
            s => !s.views.includes(user?.id || '')
          )

          return (
            <button
              key={storyGroup.user._id}
              onClick={() => handleStoryClick(index)}
              className="flex flex-col items-center gap-2 flex-shrink-0 group"
            >
              <div className={`p-0.5 rounded-full ${hasUnviewed ? 'bg-gradient-to-tr from-yellow-400 to-pink-600' : 'bg-gray-200'}`}>
                <div className="p-0.5 bg-white rounded-full">
                  <img
                    src={storyGroup.user.avatar}
                    alt={storyGroup.user.name}
                    className="w-14 h-14 rounded-full"
                  />
                </div>
              </div>
              <span className="text-xs font-medium max-w-[60px] truncate">
                {storyGroup.user._id === user?.id ? 'You' : storyGroup.user.username}
              </span>
            </button>
          )
        })}
      </div>

      {/* Story Viewer */}
      {showViewer && (
        <StoryViewer
          stories={stories}
          initialIndex={selectedStoryIndex}
          onClose={() => setShowViewer(false)}
        />
      )}

      {/* Create Story Modal */}
      {showCreateModal && (
        <CreateStoryModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleStoryCreated}
        />
      )}
    </>
  )
}