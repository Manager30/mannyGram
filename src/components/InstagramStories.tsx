'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Camera, Loader2, X, Upload } from 'lucide-react'
import Image from 'next/image'
import StoryViewer from './StoryViewer'

interface StoryData {
  _id: string
  mediaUrl: string
  mediaType: 'image' | 'video'
  thumbnail?: string
  duration?: number
  caption?: string
  createdAt: string
  viewCount: number
  likeCount: number
  replyCount: number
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
  stories: StoryData[]
  hasUnviewed: boolean
  latestStoryTime: string
}

export default function InstagramStories() {
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string>('')
  const [error, setError] = useState<string>('')

  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    fetchStories()
    
    refreshTimerRef.current = setInterval(() => {
      fetchStories(true)
    }, 30000)

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
      }
    }
  }, [])

  const fetchStories = async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      setError('')

      // ✅ USE RELATIVE URL - Works on all devices!
      const response = await fetch('/api/stories', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      console.log('📱 Stories fetched:', {
        groups: data.storyGroups?.length || 0,
        total: data.totalStories || 0
      })

      if (data.success) {
        setStoryGroups(data.storyGroups || [])
        setCurrentUserId(data.currentUserId || '')
      } else {
        throw new Error(data.error || 'Failed to fetch stories')
      }

    } catch (error: any) {
      console.error('❌ Error fetching stories:', error)
      setError(error.message || 'Failed to load stories')
      setStoryGroups([])
    } finally {
      if (!silent) setLoading(false)
    }
  }

  const handleStoryClick = (index: number) => {
    setSelectedGroupIndex(index)
  }

  const handleCloseViewer = () => {
    setSelectedGroupIndex(null)
    fetchStories(true)
  }

  const handleStoryCreated = () => {
    setShowCreateModal(false)
    fetchStories()
  }

  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto px-4 py-4 scrollbar-hide border-b border-gray-200 bg-white">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex-shrink-0 animate-pulse">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gray-200" />
            <div className="w-14 h-2 mt-2 bg-gray-200 rounded mx-auto" />
          </div>
        ))}
      </div>
    )
  }

  if (error && storyGroups.length === 0) {
    return (
      <div className="border-b border-gray-200 bg-white px-4 py-6">
        <div className="text-center">
          <p className="text-red-500 text-sm mb-2">⚠️ {error}</p>
          <button
            onClick={() => fetchStories()}
            className="text-blue-500 text-sm font-medium hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex gap-3 md:gap-4 overflow-x-auto px-4 py-4 scrollbar-hide border-b border-gray-200 bg-white">
        
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="flex-shrink-0 cursor-pointer group"
        >
          <div className="relative w-16 h-16 md:w-20 md:h-20">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[2px]">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <div className="w-[90%] h-[90%] rounded-full bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center group-hover:from-blue-100 group-hover:to-purple-100 transition-colors">
                  <Plus className="w-6 h-6 md:w-8 md:h-8 text-blue-500" strokeWidth={2.5} />
                </div>
              </div>
            </div>
          </div>
          <p className="text-[11px] md:text-xs text-center mt-1.5 font-semibold text-gray-900 w-16 md:w-20 truncate">
            Your story
          </p>
        </motion.div>

        {storyGroups.map((group, index) => {
          const isOwnStory = group.user._id === currentUserId
          
          return (
            <motion.div
              key={`${group.user._id}-${index}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStoryClick(index)}
              className="flex-shrink-0 cursor-pointer"
            >
              <div className="relative w-16 h-16 md:w-20 md:h-20">
                <div className={`absolute inset-0 rounded-full p-[2px] transition-all duration-300 ${
                  group.hasUnviewed
                    ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'
                    : 'bg-gray-300'
                }`}>
                  <div className="w-full h-full rounded-full bg-white p-[3px]">
                    {group.user.avatar ? (
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <Image
                          src={group.user.avatar}
                          alt={group.user.username}
                          width={80}
                          height={80}
                          className="w-full h-full object-cover"
                          priority={index < 5}
                        />
                      </div>
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
                        <span className="text-white text-sm md:text-xl font-bold">
                          {group.user.name?.[0]?.toUpperCase() || '?'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {group.stories.length > 1 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -bottom-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center shadow-lg"
                  >
                    <span className="text-white text-[10px] font-bold">
                      {group.stories.length}
                    </span>
                  </motion.div>
                )}
              </div>
              
              <p className="text-[11px] md:text-xs text-center mt-1.5 font-medium text-gray-900 w-16 md:w-20 truncate">
                {isOwnStory ? 'Your story' : group.user.username}
              </p>
            </motion.div>
          )
        })}

        {storyGroups.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-4">
            <p className="text-gray-400 text-sm">
              No stories yet • Be the first to share
            </p>
          </div>
        )}
      </div>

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

      <AnimatePresence>
        {showCreateModal && (
          <CreateStoryModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={handleStoryCreated}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function CreateStoryModal({ 
  onClose, 
  onSuccess 
}: { 
  onClose: () => void
  onSuccess: () => void 
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image')
  const [caption, setCaption] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')

    if (file.size > 50 * 1024 * 1024) {
      setError('File too large. Maximum size is 50MB')
      return
    }

    const type = file.type.startsWith('video') ? 'video' : 'image'
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setError('Please select a valid image or video file')
      return
    }

    setSelectedFile(file)
    setMediaType(type)
    
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    setError('')
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('type', mediaType)

      setUploadProgress(30)

      // ✅ USE RELATIVE URL
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!uploadRes.ok) {
        throw new Error('Upload failed')
      }

      const uploadData = await uploadRes.json()
      setUploadProgress(60)

      // ✅ USE RELATIVE URL
      const storyRes = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: uploadData.url,
          mediaType,
          caption: caption.trim(),
          thumbnail: uploadData.url,
          duration: mediaType === 'video' ? 15 : 5
        })
      })

      if (!storyRes.ok) {
        throw new Error('Failed to create story')
      }

      setUploadProgress(100)

      console.log('✅ Story created successfully')

      setTimeout(() => {
        onSuccess()
      }, 500)

    } catch (error: any) {
      console.error('❌ Error creating story:', error)
      setError(error.message || 'Failed to create story. Please try again.')
      setUploadProgress(0)
    } finally {
      setUploading(false)
    }
  }

  const handleClear = () => {
    setSelectedFile(null)
    setPreviewUrl('')
    setCaption('')
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Create story</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            disabled={uploading}
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="p-4 max-h-[70vh] overflow-y-auto">
          {previewUrl ? (
            <div className="space-y-4">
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

              <div>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Add a caption... (optional)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                  maxLength={500}
                  disabled={uploading}
                />
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {caption.length}/500
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-600 text-sm">⚠️ {error}</p>
                </div>
              )}

              {uploading && (
                <div className="space-y-2">
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                      initial={{ width: '0%' }}
                      animate={{ width: `${uploadProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 text-center">
                    {uploadProgress < 30 && 'Preparing...'}
                    {uploadProgress >= 30 && uploadProgress < 60 && 'Uploading...'}
                    {uploadProgress >= 60 && uploadProgress < 100 && 'Creating story...'}
                    {uploadProgress === 100 && 'Done! ✨'}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleClear}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={uploading}
                >
                  Change
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sharing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Share to story
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <label className="block cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-16 text-center hover:border-blue-500 hover:bg-blue-50/50 transition-all">
                <Camera className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-700 font-medium text-lg mb-1">
                  Add photo or video
                </p>
                <p className="text-sm text-gray-500">
                  or drag and drop
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Max file size: 50MB
                </p>
              </div>
              <input
                ref={fileInputRef}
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