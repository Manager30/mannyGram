'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Plus, Sparkles } from 'lucide-react'
import CreateStoryModal from './CreateStoryModal'

interface Story {
  id: string
  username: string
  userAvatar?: string
  timestamp: string
  hasUnviewed?: boolean
}

export default function StoriesBar() {
  const router = useRouter()
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const loadStories = useCallback(async () => {
    try {
      const res = await fetch('/api/stories', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        const storyGroups = data.storyGroups || data.groups || []
        const transformed: Story[] = storyGroups.map((group: any) => ({
          id: group.user._id?.toString() || `user-${Math.random()}`,
          username: group.user.username || group.user.name || 'User',
          userAvatar: group.user.avatar || undefined,
          hasUnviewed: group.hasUnviewed ?? true,
          timestamp: group.stories?.[0]?.createdAt
            ? getTimeAgo(new Date(group.stories[0].createdAt))
            : 'now',
        }))
        setStories(transformed)
      }
    } catch (e) {
      console.error('Error loading stories:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStories()
  }, [loadStories])
 

  const getTimeAgo = (date: Date): string => {
    const s = Math.floor((Date.now() - date.getTime()) / 1000)
    if (s < 60) return 'now'
    const m = Math.floor(s / 60)
    if (m < 60) return `${m}m`
    const h = Math.floor(m / 60)
    return h < 24 ? `${h}h` : `${Math.floor(h / 24)}d`
  }

  return (
    <>
      <div className="relative bg-black/40 backdrop-blur-xl border-b border-white/5 py-5 px-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide items-start pb-1">

          {/* YOUR STORY BUTTON */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-2.5 flex-shrink-0 cursor-pointer group"
            onClick={() => setShowCreateModal(true)}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-tr from-blue-600 to-purple-500 rounded-full blur-md opacity-30 group-hover:opacity-80 transition duration-500" />
              <div className="relative w-[68px] h-[68px] rounded-full p-[3px] bg-gradient-to-tr from-blue-500 to-purple-600">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center border-2 border-black overflow-hidden">
                  <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-white/40 group-hover:text-white transition-colors">
                    <Plus size={26} strokeWidth={2.5} />
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1 border-2 border-black shadow-lg">
                  <Sparkles size={11} className="text-white fill-white" />
                </div>
              </div>
            </div>
            <span className="text-[11px] font-bold text-white/80 tracking-tight">Your Story</span>
          </motion.div>

          {/* LOADING SKELETONS */}
          {loading && (
            <div className="flex gap-4 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col items-center gap-2.5">
                  <div className="w-[68px] h-[68px] rounded-full bg-zinc-800" />
                  <div className="w-10 h-2 bg-zinc-800 rounded" />
                </div>
              ))}
            </div>
          )}

          {/* USER STORY CIRCLES */}
          {!loading && stories.map((story, idx) => (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center gap-2.5 flex-shrink-0 cursor-pointer group"
              onClick={() => router.push('/stories')}
            >
              <div className="relative">
                {/* Rainbow ring for unviewed */}
                <div className={`absolute -inset-[2px] rounded-full ${
                  story.hasUnviewed
                    ? 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]'
                    : 'bg-zinc-700'
                }`} />
                <div className="relative w-[68px] h-[68px] rounded-full p-[3px] bg-black">
                  <div className="w-full h-full rounded-full bg-zinc-900 border-2 border-black overflow-hidden flex items-center justify-center">
                    {story.userAvatar ? (
                      <img
                        src={story.userAvatar}
                        alt={story.username}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <span className="text-xl font-black text-white/40 group-hover:text-white transition-colors">
                        {story.username.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[11px] font-bold text-white/80 truncate w-16 text-center tracking-tight">
                  {story.username}
                </span>
                <span className="text-[9px] font-medium text-white/30 uppercase tracking-widest group-hover:text-pink-400 transition-colors">
                  {story.timestamp}
                </span>
              </div>
            </motion.div>
          ))}

          {/* EMPTY STATE */}
          {!loading && stories.length === 0 && (
            <div className="flex items-center self-center text-xs text-white/20 font-medium italic pl-2">
              No stories yet — be the first!
            </div>
          )}
        </div>
      </div>

      <CreateStoryModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false)
          loadStories()
        }}
      />

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  )
}