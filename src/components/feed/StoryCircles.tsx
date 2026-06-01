'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Camera, Loader2 } from 'lucide-react'
import Image from 'next/image'
import StoryViewer from './StoryViewer'

interface StoryGroup {
  user: {
    _id: string
    username: string
    name: string
    avatar?: string
  }
  stories: Array<{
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
  }>
  hasUnviewed: boolean
  latestStoryTime: string
}

export default function InstagramStories() {
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string>('')

  useEffect(() => {
    fetchStories()
  }, [])

  const fetchStories = async () => {
    try {
      const response = await fetch('/api/stories')
      const data = await response.json()
      const storyGroups = data.storyGroups || data.groups || []
      const currentUserId = data.currentUserId || ''
      
      if (storyGroups.length > 0 || data.success !== false) {
        setStoryGroups(storyGroups)
        setCurrentUserId(currentUserId)
      }
    } catch (error) {
      console.error('Failed to fetch stories:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStoryClick = (index: number) => {
    setSelectedGroupIndex(index)
  }

  const handleCloseViewer = () => {
    setSelectedGroupIndex(null)
    // Refresh stories to update viewed status
    fetchStories()
  }

  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto px-4 py-4 scrollbar-hide border-b border-gray-200 bg-white">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex-shrink-0">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gray-200 animate-pulse" />
            <div className="w-14 h-2 mt-2 bg-gray-200 rounded animate-pulse mx-auto" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="flex gap-3 md:gap-4 overflow-x-auto px-4 py-4 scrollbar-hide border-b border-gray-200 bg-white">
        {/* Your Story / Create Button */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="flex-shrink-0 cursor-pointer"
        >
          <div className="relative w-16 h-16 md:w-20 md:h-20">
            {/* Gradient ring for create button */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[2px]">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <div className="w-[90%] h-[90%] rounded-full bg-gray-100 flex items-center justify-center">
                  <Plus className="w-6 h-6 md:w-8 md:h-8 text-blue-500" strokeWidth={2.5} />
                </div>
              </div>
            </div>
          </div>
          <p className="text-[11px] md:text-xs text-center mt-1 font-medium text-gray-900 w-16 md:w-20 truncate">
            Your story
          </p>
        </motion.div>

        {/* Story Circles */}
        {storyGroups.map((group, index) => {
          const isOwnStory = group.user._id === currentUserId
          
          return (
            <motion.div
              key={group.user._id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStoryClick(index)}
              className="flex-shrink-0 cursor-pointer"
            >
              <div className="relative w-16 h-16 md:w-20 md:h-20">
                {/* Gradient ring */}
                <div className={`absolute inset-0 rounded-full p-[2px] ${
                  group.hasUnviewed
                    ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'
                    : 'bg-gray-300'
                }`}>
                  <div className="w-full h-full rounded-full bg-white p-[3px]">
                    {group.user.avatar ? (
                      <Image
                        src={group.user.avatar}
                        alt={group.user.username}
                        width={80}
                        height={80}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm md:text-xl font-bold">
                        {group.user.name?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Story count badge */}
                {group.stories.length > 1 && (
                  <div className="absolute -bottom-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center shadow-md">
                    <span className="text-white text-[10px] font-bold">
                      {group.stories.length}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-[11px] md:text-xs text-center mt-1 font-medium text-gray-900 w-16 md:w-20 truncate">
                {isOwnStory ? 'Your story' : group.user.username}
              </p>
            </motion.div>
          )
        })}

        {storyGroups.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-4">
            <p className="text-gray-400 text-sm">No stories to show</p>
          </div>
        )}
      </div>

      {/* Story Viewer */}
      <AnimatePresence>
        {selectedGroupIndex !== null && (
          <StoryViewer
            storyGroups={storyGroups}
            initialGroupIndex={selectedGroupIndex}
            currentUserId={currentUserId}
            onClose={handleCloseViewer}
          />
        )}
      </AnimatePresence>

      {/* Create Story Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateStoryModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false)
              fetchStories()
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

// Create Story Modal
function CreateStoryModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image')
  const [caption, setCaption] = useState('')
  const [uploading, setUploading] = useState(false)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Check file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      alert('File too large. Maximum size is 50MB')
      return
    }

    setSelectedFile(file)
    const type = file.type.startsWith('video') ? 'video' : 'image'
    setMediaType(type)
    
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    try {
      // Upload file
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('type', mediaType)

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!uploadRes.ok) {
        throw new Error('Upload failed')
      }

      const uploadData = await uploadRes.json()

      // Create story
      const storyRes = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: uploadData.url,
          mediaType,
          caption: caption.trim(),
          thumbnail: uploadData.url
        })
      })

      if (!storyRes.ok) {
        throw new Error('Failed to create story')
      }

      onSuccess()
    } catch (error) {
      console.error('Error creating story:', error)
      alert('Failed to create story. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold">Create story</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            disabled={uploading}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {previewUrl ? (
            <div className="space-y-4">
              {/* Preview */}
              <div className="relative aspect-[9/16] max-h-[400px] bg-black rounded-xl overflow-hidden">
                {mediaType === 'image' ? (
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    className="object-contain"
                  />
                ) : (
                  <video
                    src={previewUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* Caption */}
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Add a caption..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={500}
                disabled={uploading}
              />

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedFile(null)
                    setPreviewUrl('')
                    setCaption('')
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  disabled={uploading}
                >
                  Change
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sharing...
                    </>
                  ) : (
                    'Share to story'
                  )}
                </button>
              </div>
            </div>
          ) : (
            <label className="block cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-16 text-center hover:border-blue-500 hover:bg-blue-50/50 transition-all">
                <Camera className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-700 font-medium text-lg mb-1">Add photo or video</p>
                <p className="text-sm text-gray-500">or drag and drop</p>
              </div>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
