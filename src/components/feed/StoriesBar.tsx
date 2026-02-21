'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import CreateStoryModal from './CreateStoryModal'

interface Story {
  id: string
  username: string
  handle: string
  userAvatar?: string
  timestamp: string
}

export default function StoriesBar() {
  const router = useRouter()
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    loadStories()
  }, [])

  const loadStories = async () => {
    try {
      const res = await fetch('/api/stories', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        const groups = data.storyGroups || []

        const transformedStories: Story[] = groups.map((group: any) => {
          const latest = group.stories?.[group.stories.length - 1]
          const timestamp = latest?.createdAt ? getTimeAgo(new Date(latest.createdAt)) : 'now'
          return {
            id: group.user._id?.toString() || `user-${Math.random()}`,
            username: group.user.username || group.user.name || 'Unknown User',
            handle: `@${group.user.username || 'user'}`,
            userAvatar: group.user.avatar || undefined,
            timestamp
          }
        })

        setStories(transformedStories)
      }
    } catch (error) {
      console.error('Error loading stories:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTimeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
    if (seconds < 60) return 'now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h`
    const days = Math.floor(hours / 24)
    return `${days}d`
  }

  return (
    <>
      <div className="flex gap-6 p-4 overflow-x-auto border-b border-gray-700 bg-black scrollbar-hide">
        {/* Your Story Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="flex flex-col items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0 group"
        >
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 p-[2px] group-hover:from-blue-400 group-hover:to-blue-500">
              <div className="w-full h-full rounded-full bg-gray-900 p-[2px]">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-2xl">
                  <Plus size={24} className="text-white" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-center gap-0.5 w-full min-w-0">
            <p className="text-xs font-semibold text-white truncate max-w-[80px]">Your Story</p>
            <p className="text-xs text-gray-500 truncate max-w-[80px]">Create</p>
          </div>
        </motion.button>

        {/* Real User Stories */}
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-gray-500">Loading stories...</div>
        ) : stories.length > 0 ? (
          stories.map((story) => (
            <motion.button
              key={story.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/stories')}
              className="flex flex-col items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0 group"
            >
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 p-[2px] group-hover:from-blue-400 group-hover:to-blue-500">
                  <div className="w-full h-full rounded-full bg-gray-900 p-[2px]">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-2xl overflow-hidden">
                      {story.userAvatar ? (
                        <img src={story.userAvatar} alt={story.username} className="w-full h-full object-cover" />
                      ) : (
                        <span>{story.username.charAt(0)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-center gap-0.5 w-full min-w-0">
                <p className="text-xs font-semibold text-white truncate max-w-[80px]">{story.username}</p>
                <p className="text-xs text-gray-500 truncate max-w-[80px]">{story.timestamp}</p>
              </div>
            </motion.button>
          ))
        ) : (
          <div className="flex items-center gap-2 text-xs text-gray-500">No stories yet</div>
        )}
      </div>

      {/* Create Story Modal */}
      <CreateStoryModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => loadStories()}
      />
    </>
  )
}
