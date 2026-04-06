'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, X, Download, Share2, MoreHorizontal, 
  Heart, MessageCircle, Send, Eye, Volume2, VolumeX, Sparkles, ArrowLeft,
  ChevronLeft, ChevronRight
} from 'lucide-react'
import Modal from '@/components/ui/Modal'

interface Story {
  id: string
  userId: string
  username: string
  userAvatar: string
  content: string
  textOverlay?: string
  textColor?: string
  textSize?: number
  textX?: number
  textY?: number
  timestamp: string
  viewed: boolean
  likes: number
  comments: number
}

export default function StoriesPage() {
  const { user, loading } = useAuth()
  const { status: sessionStatus } = useSession()
  const router = useRouter()
  
  const [stories, setStories] = useState<Story[]>([])
  const [groupedStories, setGroupedStories] = useState<{ [key: string]: Story[] }>({})
  const [storyCreators, setStoryCreators] = useState<Story[]>([]) // First story of each creator
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null)
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)
  const [showViewer, setShowViewer] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewersList, setShowViewersList] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [textOverlay, setTextOverlay] = useState('')
  const [textColor, setTextColor] = useState('#FFFFFF')
  const [textSize, setTextSize] = useState(32)
  const [textX, setTextX] = useState(50)
  const [textY, setTextY] = useState(50)
  const [isMuted, setIsMuted] = useState(false)
  const [viewProgress, setViewProgress] = useState(0)
  const [textAlignment, setTextAlignment] = useState<'left' | 'center' | 'right'>('center')
  const [isOwnStory, setIsOwnStory] = useState(false)
  const [taggedUsers, setTaggedUsers] = useState<string[]>([])
  const [showTagMenu, setShowTagMenu] = useState(false)
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [notificationData, setNotificationData] = useState({
    title: '',
    message: '',
    type: 'success' as 'success' | 'error' | 'info' | 'confirmation',
    onConfirm: null as (() => void) | null,
    showConfirm: false
  })

  // Helper function to format time
  const getTimeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
    
    if (seconds < 60) return 'just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  const loadStories = async () => {
    try {
      // Load from database API with NEW format
      const res = await fetch('/api/stories', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        
        // Handle new API format: { success, storyGroups, currentUserId }
        if (data.success && data.storyGroups) {
          const storyGroups = data.storyGroups
          const currentUserId = data.currentUserId
          
          // Flatten storyGroups to Story[] format
          const allStories: Story[] = []
          storyGroups.forEach((group: any) => {
            group.stories?.forEach((story: any) => {
              allStories.push({
                id: story._id?.toString(),
                userId: group.user._id?.toString(),
                username: group.user.username || group.user.name,
                userAvatar: group.user.avatar || '/avatars/default.jpg',
                content: story.mediaUrl,
                textOverlay: story.caption || '',
                textColor: '#FFFFFF',
                textSize: 32,
                textX: 50,
                textY: 50,
                timestamp: story.createdAt ? getTimeAgo(new Date(story.createdAt)) : 'now',
                viewed: story.hasViewed || false,
                likes: story.likeCount || 0,
                comments: 0
              })
            })
          })
          
          // Group stories by creator (userId)
          const grouped: { [key: string]: Story[] } = {}
          allStories.forEach(story => {
            if (!grouped[story.userId]) {
              grouped[story.userId] = []
            }
            grouped[story.userId].push(story)
          })
          
          // Get first story from each creator for grid display
          const creators = Object.keys(grouped).map(userId => grouped[userId][0])
          
          setStories(allStories)
          setGroupedStories(grouped)
          setStoryCreators(creators)
          
          // Save to localStorage as backup
          localStorage.setItem('stories', JSON.stringify(allStories))
          localStorage.setItem('groupedStories', JSON.stringify(grouped))
          
          console.log('✅ Stories loaded:', allStories.length, 'from', storyGroups.length, 'groups')
        }
      } else {
        // Fallback to localStorage if API fails
        const savedStories = localStorage.getItem('stories')
        const savedGrouped = localStorage.getItem('groupedStories')
        if (savedStories) {
          setStories(JSON.parse(savedStories))
        }
        if (savedGrouped) {
          const grouped = JSON.parse(savedGrouped)
          setGroupedStories(grouped)
          const creators = Object.keys(grouped).map((userId: string) => grouped[userId][0])
          setStoryCreators(creators)
        }
      }
    } catch (error) {
      console.error('Error loading stories:', error)
      // Fallback to localStorage if API fails
      const savedStories = localStorage.getItem('stories')
      const savedGrouped = localStorage.getItem('groupedStories')
      if (savedStories) {
        setStories(JSON.parse(savedStories))
      }
      if (savedGrouped) {
        const grouped = JSON.parse(savedGrouped)
        setGroupedStories(grouped)
        const creators = Object.keys(grouped).map((userId: string) => grouped[userId][0])
        setStoryCreators(creators)
      }
    }
  }

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.push('/login')
    }
  }, [sessionStatus, router])

  // Load stories from localStorage and API
  useEffect(() => {
    if (user) {
      loadStories()
    }
  }, [user])

  // Auto-advance story viewer
  useEffect(() => {
    if (!showViewer) return
    
    const interval = setInterval(() => {
      setViewProgress(prev => {
        if (prev >= 100) {
          if (selectedCreatorId) {
            // Viewing specific creator - check if last story
            const creatorStoriesCount = groupedStories[selectedCreatorId]?.length || 0
            if (currentStoryIndex >= creatorStoriesCount - 1) {
              // Last story of this creator - close viewer
              setShowViewer(false)
              setSelectedCreatorId(null)
              return 0
            }
          } else {
            // Viewing all stories - check if last story
            if (currentStoryIndex >= stories.length - 1) {
              // Last story - close viewer
              setShowViewer(false)
              return 0
            }
          }
          setCurrentStoryIndex(prev => prev + 1)
          return 0
        }
        return prev + 2
      })
    }, 100)

    return () => clearInterval(interval)
  }, [showViewer, selectedCreatorId, groupedStories, currentStoryIndex, stories.length])

  const handleCreateStory = async () => {
    if (!selectedImage || !user) return

    try {
      // Create the story object to send to API
      const storyData = {
        mediaUrl: selectedImage,
        mediaType: 'image',
        textOverlay: textOverlay || null,
        textColor: textColor || '#FFFFFF',
        textSize: textSize || 32,
        textX: textX || 50,
        textY: textY || 50,
        textAlignment: textAlignment || 'center'
      }

      // Save to database FIRST with full error handling
      console.log('📤 Saving story to database...', storyData)
      const response = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storyData)
      })

      if (!response.ok) {
        const error = await response.text()
        console.error('❌ API Error:', response.status, error)
        alert(`❌ Failed to save story: ${response.status}`)
        return
      }

      const savedStory = await response.json()
      console.log('✅ Story saved successfully:', savedStory)

      // After successful API save, reload all stories from database
      console.log('🔄 Reloading stories from database...')
      const reloadRes = await fetch('/api/stories', { cache: 'no-store' })
      if (reloadRes.ok) {
        const data = await reloadRes.json()
        
        // Handle NEW API format: { success, storyGroups, currentUserId }
        if (data.success && data.storyGroups) {
          const storyGroups = data.storyGroups
          
          // Flatten storyGroups to Story[] format
          const allStories: Story[] = []
          storyGroups.forEach((group: any) => {
            group.stories?.forEach((story: any) => {
              allStories.push({
                id: story._id?.toString(),
                userId: group.user._id?.toString(),
                username: group.user.username || group.user.name,
                userAvatar: group.user.avatar || '/avatars/default.jpg',
                content: story.mediaUrl,
                textOverlay: story.caption || '',
                textColor: '#FFFFFF',
                textSize: 32,
                textX: 50,
                textY: 50,
                timestamp: story.createdAt ? getTimeAgo(new Date(story.createdAt)) : 'now',
                viewed: story.hasViewed || false,
                likes: story.likeCount || 0,
                comments: 0
              })
            })
          })
          
          console.log('✅ Stories reloaded from database:', allStories.length)
          
          // Group stories by creator
          const grouped: { [key: string]: Story[] } = {}
          allStories.forEach(story => {
            if (!grouped[story.userId]) {
              grouped[story.userId] = []
            }
            grouped[story.userId].push(story)
          })
          
          // Get first story from each creator
          const creators = Object.keys(grouped).map(userId => grouped[userId][0])
          
          setStories(allStories)
          setGroupedStories(grouped)
          setStoryCreators(creators)
        }
      } else {
        console.error('❌ Failed to reload stories:', reloadRes.status)
      }

      // Reset form
      setSelectedImage('')
      setTextOverlay('')
      setTextColor('#FFFFFF')
      setTextSize(32)
      setTextX(50)
      setTextY(50)
      setTextAlignment('center')
      setShowCreateModal(false)

      // Show success modal
      setNotificationData({
        title: '✅ Story Shared!',
        message: '⏰ Your story will disappear in 24 hours, just like Instagram.',
        type: 'success',
        onConfirm: null,
        showConfirm: false
      })
      setShowNotificationModal(true)
      setTimeout(() => setShowNotificationModal(false), 3000)
    } catch (error) {
      console.error('❌ Unexpected error:', error)
      setNotificationData({
        title: '❌ Error',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        type: 'error',
        onConfirm: null,
        showConfirm: false
      })
      setShowNotificationModal(true)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Get current story - filtered by selected creator if viewing specific creator
  const currentStory = selectedCreatorId 
    ? groupedStories[selectedCreatorId]?.[currentStoryIndex]
    : stories[currentStoryIndex]

  // Check if current story is user's own story
  useEffect(() => {
    if (currentStory && user) {
      setIsOwnStory(currentStory.userId === user.id)
    }
  }, [currentStory, user])

  // Delete story function
  const handleDeleteStory = async (storyId: string) => {
    setNotificationData({
      title: '🗑️ Delete Story?',
      message: 'Once deleted, this story cannot be recovered.',
      type: 'confirmation',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/stories/${storyId}`, { method: 'DELETE' })
          if (res.ok) {
            setStories(stories.filter(s => s.id !== storyId))
            setShowViewer(false)
            
            // Show success modal
            setNotificationData({
              title: '✅ Deleted!',
              message: 'Your story has been deleted successfully.',
              type: 'success',
              onConfirm: null,
              showConfirm: false
            })
            setShowNotificationModal(true)
            setTimeout(() => setShowNotificationModal(false), 2000)
          } else {
            setNotificationData({
              title: '❌ Error',
              message: 'Failed to delete story. Please try again.',
              type: 'error',
              onConfirm: null,
              showConfirm: false
            })
            setShowNotificationModal(true)
          }
        } catch (error) {
          console.error('Error deleting story:', error)
          setNotificationData({
            title: '❌ Error',
            message: 'An error occurred while deleting the story.',
            type: 'error',
            onConfirm: null,
            showConfirm: false
          })
          setShowNotificationModal(true)
        }
      },
      showConfirm: true
    })
    setShowNotificationModal(true)
  }

  // Add viewer to story
  const handleAddViewer = async () => {
    if (!currentStory) return
    try {
      await fetch(`/api/stories/${currentStory.id}/view`, { method: 'POST' })
    } catch (error) {
      console.error('Error updating view:', error)
    }
  }

  // Handle @ mention
  const handleMention = (username: string) => {
    const atMention = `@${username}`
    if (!textOverlay.includes(atMention)) {
      setTextOverlay(textOverlay + ' ' + atMention)
      setTaggedUsers([...taggedUsers, username])
    }
    setShowTagMenu(false)
  }

  if (loading || !user) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>
          <Sparkles className="text-blue-400" size={48} />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      {/* Main Feed */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.1, x: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/')}
            className="p-2 hover:bg-white/10 rounded-full transition-all"
          >
            <ArrowLeft size={28} className="text-white" />
          </motion.button>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-black bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent"
          >
            Stories
          </motion.h1>
        </div>

        {/* Stories Grid */}
        <div className="flex flex-col items-center justify-center gap-6 py-20">
          {/* Create Story Card */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="relative group w-48 h-64 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition" />
            <div className="relative z-10 text-center">
              <motion.div
                whileHover={{ rotate: 90 }}
                className="inline-block"
              >
                <Plus size={48} className="text-white" />
              </motion.div>
              <p className="text-sm font-bold mt-3">Create Your Story</p>
            </div>
          </motion.button>

          {/* View Stories Button */}
          {storyCreators && storyCreators.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 w-full">
              {storyCreators.map((creatorStory) => (
                <motion.button
                  key={creatorStory.userId}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedCreatorId(creatorStory.userId)
                    setCurrentStoryIndex(0)
                    setShowViewer(true)
                    setViewProgress(0)
                  }}
                  className="relative h-64 rounded-2xl overflow-hidden cursor-pointer group"
                >
                  <img 
                    src={creatorStory.content} 
                    alt="Story" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />
                  
                  {/* Avatar Ring */}
                  <div className="absolute top-3 left-3 w-12 h-12 rounded-full border-2 border-blue-400 ring-2 ring-blue-400/50 flex items-center justify-center overflow-hidden">
                    <img 
                      src={creatorStory.userAvatar} 
                      alt={creatorStory.username}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Creator Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="font-bold text-sm truncate">{creatorStory.username}</p>
                    <p className="text-xs text-gray-300 flex items-center gap-1">
                      📖 {groupedStories[creatorStory.userId]?.length || 1} stories
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {storyCreators.length === 0 && (
            <div className="text-center py-10">
              <Sparkles className="mx-auto mb-4 text-blue-400" size={48} />
              <p className="text-lg font-medium text-gray-400">No stories yet</p>
              <p className="text-sm text-gray-500 mt-2">Create your first story!</p>
            </div>
          )}
        </div>
      </div>

      {/* Story Viewer Modal */}
      <AnimatePresence>
        {showViewer && currentStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
          >
            {/* Story Container */}
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative w-full h-full md:w-96 md:h-[600px] md:rounded-3xl md:border md:border-white/10 overflow-hidden"
            >
              {/* Progress Bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-20">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-600"
                  style={{ width: `${viewProgress}%` }}
                />
              </div>

              {/* Story Content */}
              <img 
                src={currentStory.content} 
                alt="Story" 
                className="w-full h-full object-cover"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />

              {/* Text Overlay */}
              {currentStory.textOverlay && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    left: `${currentStory.textX ?? 50}%`,
                    top: `${currentStory.textY ?? 50}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <p
                    style={{ 
                      color: currentStory.textColor || '#FFFFFF',
                      fontSize: `${currentStory.textSize || 32}px`,
                      textShadow: '0 2px 10px rgba(0,0,0,0.8)'
                    }}
                    className="font-bold text-center px-4 whitespace-nowrap"
                  >
                    {currentStory.textOverlay}
                  </p>
                </motion.div>
              )}

              {/* Header - User Info */}
              <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
                <div className="flex items-center gap-3">
                  <img 
                    src={currentStory.userAvatar}
                    alt={currentStory.username}
                    className="w-10 h-10 rounded-full border-2 border-white/60"
                  />
                  <div>
                    <p className="font-bold text-sm">{currentStory.username}</p>
                    <p className="text-xs text-gray-300">{currentStory.timestamp}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* View Viewers Button - show for all */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowViewersList(!showViewersList)}
                    className="p-2 hover:bg-white/20 rounded-full transition flex items-center gap-1 text-xs"
                    title="Show who viewed"
                  >
                    <Eye size={18} /> {currentStory.likes || 0}
                  </motion.button>

                  {/* Delete Button - only for own stories */}
                  {isOwnStory && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDeleteStory(currentStory.id)}
                      className="p-2 hover:bg-red-500/20 text-red-400 rounded-full transition"
                      title="Delete story"
                    >
                      <MoreHorizontal size={20} />
                    </motion.button>
                  )}

                  {/* Close Button */}
                  <button
                    onClick={() => {
                      setShowViewer(false)
                      setSelectedCreatorId(null)
                      setCurrentStoryIndex(0)
                    }}
                    className="p-2 hover:bg-white/20 rounded-full transition"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Viewers List Modal */}
              {showViewersList && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-20 left-6 right-6 bg-black/80 backdrop-blur-sm border border-white/10 rounded-xl p-4 z-30 max-h-48 overflow-y-auto"
                >
                  <p className="font-bold text-sm mb-3 text-blue-400">👁️ Story Views ({currentStory.likes || 0})</p>
                  <div className="space-y-2">
                    {currentStory.likes > 0 ? (
                      Array.from({ length: Math.min(currentStory.likes, 5) }).map((_, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-gray-300 hover:text-white cursor-pointer">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600" />
                          <span>Viewer {i + 1}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-400">No views yet</p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Navigation Arrows - Only show if viewing specific creator with multiple stories */}
              {selectedCreatorId && groupedStories[selectedCreatorId]?.length > 1 && (
                <>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => {
                      setCurrentStoryIndex(prev => Math.max(0, prev - 1))
                      setViewProgress(0)
                    }}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 hover:bg-white/20 rounded-full transition z-20"
                    disabled={currentStoryIndex === 0}
                  >
                    <ChevronLeft size={32} className={currentStoryIndex === 0 ? 'text-gray-600' : 'text-white'} />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => {
                      setCurrentStoryIndex(prev => Math.min(groupedStories[selectedCreatorId]?.length - 1 || 0, prev + 1))
                      setViewProgress(0)
                    }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 hover:bg-white/20 rounded-full transition z-20"
                    disabled={currentStoryIndex === (groupedStories[selectedCreatorId]?.length - 1)}
                  >
                    <ChevronRight size={32} className={currentStoryIndex === (groupedStories[selectedCreatorId]?.length - 1) ? 'text-gray-600' : 'text-white'} />
                  </motion.button>
                </>
              )}

              {/* Story Counter */}
              <div className="absolute top-6 right-6 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-full text-sm font-semibold z-20">
                {currentStoryIndex + 1} / {selectedCreatorId ? groupedStories[selectedCreatorId]?.length : stories.length}
              </div>

              {/* Footer - Interactions */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent z-20">
                <div className="flex items-center gap-4 mb-4">
                  <motion.button
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    className="text-red-500 hover:text-red-400"
                  >
                    <Heart size={24} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    className="hover:text-blue-400"
                  >
                    <MessageCircle size={24} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    className="hover:text-blue-400"
                  >
                    <Send size={24} />
                  </motion.button>
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="ml-auto hover:text-blue-400"
                  >
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </button>
                </div>

                {/* Reply Input */}
                <input
                  type="text"
                  placeholder="Send message..."
                  className="w-full bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Navigation */}
              {currentStoryIndex > 0 && (
                <button
                  onClick={() => setCurrentStoryIndex(Math.max(0, currentStoryIndex - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 hover:bg-white/20 rounded-full transition z-20"
                >
                  <X size={24} className="rotate-45" />
                </button>
              )}
              {currentStoryIndex < stories.length - 1 && (
                <button
                  onClick={() => setCurrentStoryIndex(Math.min(stories.length - 1, currentStoryIndex + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 hover:bg-white/20 rounded-full transition z-20"
                >
                  <Plus size={24} className="rotate-45" />
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Story Modal - Instagram Style */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black flex flex-col"
            onClick={() => {}}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/60 backdrop-blur">
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  setSelectedImage('')
                  setTextOverlay('')
                }}
                className="p-2 hover:bg-white/10 rounded-full transition"
              >
                <X size={24} />
              </button>
              <h2 className="text-lg font-bold text-center flex-1">Create Story</h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCreateStory}
                disabled={!selectedImage}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-full font-bold text-white transition"
              >
                Share
              </motion.button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              {!selectedImage ? (
                <div className="flex flex-col items-center justify-center gap-8 w-full">
                  <div className="text-center">
                    <div className="text-6xl mb-4">📸</div>
                    <p className="text-2xl font-bold mb-2">Create Story</p>
                    <p className="text-gray-400">Pick an image from your gallery</p>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="story-upload-main"
                  />
                  <label
                    htmlFor="story-upload-main"
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-full font-bold cursor-pointer transition"
                  >
                    Pick from Gallery
                  </label>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center relative bg-black">
                  {/* Story Preview - Full Screen */}
                  <div className="relative w-full h-full md:w-96 md:h-[600px] overflow-hidden">
                    <img
                      src={selectedImage}
                      alt="Story"
                      className="w-full h-full object-cover"
                    />

                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />

                    {/* Interactive Text Preview */}
                    {textOverlay && (
                      <motion.div
                        drag
                        dragConstraints={{ left: -100, right: 100, top: -100, bottom: 100 }}
                        onDragEnd={(event, info) => {
                          setTextX(prev => Math.max(0, Math.min(100, prev + (info.offset.x / 10))))
                          setTextY(prev => Math.max(0, Math.min(100, prev + (info.offset.y / 10))))
                        }}
                        className="absolute select-none cursor-move"
                        style={{
                          left: `${textX}%`,
                          top: `${textY}%`,
                          transform: 'translate(-50%, -50%)',
                        }}
                      >
                        <p
                          style={{
                            color: textColor,
                            fontSize: `${textSize}px`,
                            textShadow: '0 2px 10px rgba(0,0,0,0.8)',
                            textAlign: textAlignment,
                          }}
                          className="font-black whitespace-nowrap px-4 py-2"
                        >
                          {textOverlay}
                        </p>
                      </motion.div>
                    )}

                    {/* Change Image Button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedImage('')}
                      className="absolute bottom-6 left-6 p-3 bg-black/60 hover:bg-black/80 rounded-full transition z-10"
                      title="Change image"
                    >
                      <X size={20} />
                    </motion.button>
                  </div>
                </div>
              )}
            </div>

            {/* Text Tools - Bottom Panel */}
            {selectedImage && (
              <motion.div
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="bg-black/80 backdrop-blur border-t border-white/10 p-6 max-h-64 overflow-y-auto"
              >
                <div className="max-w-2xl mx-auto space-y-6">
                  {/* Text Input */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-bold text-gray-300">Add Text</label>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowTagMenu(!showTagMenu)}
                        className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition"
                      >
                        @ Tag
                      </motion.button>
                    </div>
                    
                    {/* Tag Menu */}
                    {showTagMenu && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-black/60 border border-blue-500/50 rounded-lg p-3 space-y-2"
                      >
                        <p className="text-xs font-bold text-blue-400 mb-2">Tag friends:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {taggedUsers.length > 0 ? (
                            taggedUsers.map((name) => (
                              <motion.button
                                key={name}
                                whileHover={{ scale: 1.05 }}
                                onClick={() => handleMention(name)}
                                className="text-xs px-2 py-1 bg-white/10 hover:bg-blue-600 rounded transition text-white"
                              >
                                @{name.split(' ')[0]}
                              </motion.button>
                            ))
                          ) : (
                            <p className="text-xs text-gray-500 col-span-2">No friends added yet</p>
                          )}
                        </div>
                      </motion.div>
                    )}

                    <textarea
                      value={textOverlay}
                      onChange={(e) => setTextOverlay(e.target.value.substring(0, 100))}
                      placeholder="What's on your mind? Type @ to mention friends... (Max 100 characters)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
                    />
                    <p className="text-xs text-gray-400">{textOverlay.length}/100</p>
                  </div>

                  {/* Text Styling */}
                  <div className="grid grid-cols-3 gap-4">
                    {/* Color Picker */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-300">Color</label>
                      <div className="flex gap-2 flex-wrap">
                        {[
                          '#FFFFFF',
                          '#FF6B6B',
                          '#4ECDC4',
                          '#FFE66D',
                          '#95E1D3',
                          '#FF1493',
                          '#00D4FF',
                        ].map((color) => (
                          <motion.button
                            key={color}
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setTextColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition ${
                              textColor === color ? 'border-white ring-2 ring-white/50' : 'border-white/20'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Font Size */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-300">Size: {textSize}px</label>
                      <input
                        type="range"
                        min="16"
                        max="72"
                        value={textSize}
                        onChange={(e) => setTextSize(parseInt(e.target.value))}
                        className="w-full accent-blue-500"
                      />
                    </div>

                    {/* Text Alignment */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-300">Align</label>
                      <div className="flex gap-1">
                        {(['left', 'center', 'right'] as const).map((align) => (
                          <motion.button
                            key={align}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setTextAlignment(align)}
                            className={`flex-1 py-2 rounded transition text-xs font-bold ${
                              textAlignment === align
                                ? 'bg-blue-600'
                                : 'bg-white/10 hover:bg-white/20'
                            }`}
                          >
                            {align === 'left' ? '←' : align === 'center' ? '→' : '→'}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  {textOverlay && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-3 bg-blue-500/20 border border-blue-500/50 rounded-lg text-xs text-blue-300"
                    >
                      💡 Tip: Drag the text on the image to reposition it!
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification Modal */}
      <Modal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
        title={notificationData.title}
        message={notificationData.message}
        type={notificationData.type}
        confirmText={notificationData.showConfirm ? '🗑️ Delete' : undefined}
        cancelText={notificationData.showConfirm ? 'Cancel' : undefined}
        onConfirm={notificationData.onConfirm || undefined}
        onCancel={() => setShowNotificationModal(false)}
      />
    </div>
  )
}
