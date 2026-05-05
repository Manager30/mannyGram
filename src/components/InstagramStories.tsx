'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Sparkles, Camera, Loader2, X, Heart, Send,
  Volume2, VolumeX, Pause, Play, Eye, ChevronLeft,
  ChevronRight, ImageIcon
} from 'lucide-react'

// ─────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────
function getTimeAgo(dateString?: string): string {
  if (!dateString) return ''
  const s = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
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

// ─────────────────────────────────────────────
// STORY CIRCLE
// ─────────────────────────────────────────────
function StoryCircle({
  group,
  index,
  isOwn,
  onClick,
}: {
  group: StoryGroup
  index: number
  isOwn: boolean
  onClick: () => void
}) {
  const firstStory = group.stories[0]
  // ✅ Show the story's actual image in the circle, fallback to avatar
  const previewSrc = firstStory?.thumbnail || firstStory?.mediaUrl || group.user.avatar || ''

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex flex-col items-center gap-2.5 flex-shrink-0 cursor-pointer group"
    >
      <div className="relative">
        {/* Gradient ring */}
        <div className={`absolute -inset-[2px] rounded-full transition-all duration-300 ${
          group.hasUnviewed
            ? 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] animate-spin-slow'
            : 'bg-zinc-700'
        }`} />

        {/* Black gap ring */}
        <div className="relative w-[68px] h-[68px] rounded-full p-[3px] bg-black">
          {/* ✅ KEY FIX: overflow-hidden ensures image fills the circle completely */}
          <div className="w-full h-full rounded-full overflow-hidden bg-zinc-900">
            {previewSrc ? (
              <img
                src={previewSrc}
                alt={group.user.username}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  const t = e.target as HTMLImageElement
                  t.style.display = 'none'
                  const p = t.parentElement
                  if (p) {
                    p.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900 text-white text-xl font-black">${(group.user.name?.[0] || '?').toUpperCase()}</div>`
                  }
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900 text-white text-xl font-black">
                {group.user.name?.[0]?.toUpperCase() || '?'}
              </div>
            )}
          </div>
        </div>

        {/* Multi-story badge */}
        {group.stories.length > 1 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -bottom-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 rounded-full border-2 border-black flex items-center justify-center shadow-lg z-10"
          >
            <span className="text-white text-[10px] font-bold">{group.stories.length}</span>
          </motion.div>
        )}
      </div>

      <div className="flex flex-col items-center">
        <span className="text-[11px] font-bold text-white/80 truncate w-16 text-center tracking-tight">
          {isOwn ? 'Your story' : group.user.username}
        </span>
        <span className="text-[9px] font-medium text-white/30 uppercase tracking-widest group-hover:text-pink-400 transition-colors">
          {getTimeAgo(group.latestStoryTime || group.stories[0]?.createdAt)}
        </span>
      </div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function InstagramStories() {
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string>('')
  const [fetchError, setFetchError] = useState('')
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    fetchStories()
    refreshTimerRef.current = setInterval(() => fetchStories(true), 30000)
    return () => { if (refreshTimerRef.current) clearInterval(refreshTimerRef.current) }
  }, [])

  const fetchStories = async (silent = false) => {
    let retries = 0
    const maxRetries = 3
    
    const attemptFetch = async (): Promise<void> => {
      try {
        if (!silent) setLoading(true)
        setFetchError('')
        
        const response = await fetch('/api/stories', {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' }
        })
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        
        const data = await response.json()
        console.log('📱 Stories fetched:', { 
          groups: data.storyGroups?.length || 0, 
          total: data.totalStories || 0,
          fromCache: data.fromCache ? ' (from cache)' : ''
        })
        
        if (data.success !== false) {
          setStoryGroups(data.storyGroups || [])
          setCurrentUserId(data.currentUserId || '')
          if (data.fromCache) {
            console.warn('⚠️ Stories loaded from cache - database may be temporarily unavailable')
          }
        } else {
          throw new Error(data.error || 'Failed to fetch stories')
        }
      } catch (e: any) {
        retries++
        if (retries < maxRetries) {
          const delay = Math.pow(2, retries) * 1000 // Exponential backoff
          console.debug(`Retry ${retries}/${maxRetries} after ${delay}ms:`, e.message)
          await new Promise(resolve => setTimeout(resolve, delay))
          return attemptFetch()
        } else {
          console.error('Error fetching stories after retries:', e)
          setFetchError(e.message || 'Failed to load stories')
          setStoryGroups([])
        }
      } finally {
        if (!silent) setLoading(false)
      }
    }
    
    return attemptFetch()
  }

  if (loading) {
    return (
      <div className="flex gap-5 overflow-x-auto px-6 py-6 bg-black/20 backdrop-blur-md border-b border-white/5 scrollbar-hide">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="flex-shrink-0 animate-pulse flex flex-col items-center gap-2.5">
            <div className="w-[68px] h-[68px] rounded-full bg-zinc-800 border border-white/5" />
            <div className="w-10 h-2 bg-zinc-800 rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (fetchError && storyGroups.length === 0) {
    return (
      <div className="border-b border-white/5 bg-black/20 px-6 py-6 text-center">
        <p className="text-red-400 text-sm mb-2">Could not load stories</p>
        <button onClick={() => fetchStories()} className="text-blue-400 text-sm font-medium hover:underline">
          Try again
        </button>
      </div>
    )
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

          {/* STORY CIRCLES */}
          {storyGroups.map((group, index) => (
            <StoryCircle
              key={`${group.user._id}-${index}`}
              group={group}
              index={index}
              isOwn={group.user._id === currentUserId}
              onClick={() => setSelectedGroupIndex(index)}
            />
          ))}

          {storyGroups.length === 0 && (
            <div className="flex items-center self-center text-xs text-white/20 italic pl-2">
              No stories yet — be the first!
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedGroupIndex !== null && (
          <StoryViewer
            storyGroups={storyGroups}
            initialGroupIndex={selectedGroupIndex}
            currentUserId={currentUserId}
            onClose={() => { setSelectedGroupIndex(null); fetchStories(true) }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateModal && (
          <CreateStoryModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => { setShowCreateModal(false); fetchStories() }}
          />
        )}
      </AnimatePresence>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
      `}</style>
    </>
  )
}

// ─────────────────────────────────────────────
// CREATE STORY MODAL
// ─────────────────────────────────────────────
function CreateStoryModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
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
    if (file.size > 50 * 1024 * 1024) { setError('File too large. Max 50MB'); return }
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setError('Please select an image or video'); return
    }
    setSelectedFile(file)
    setMediaType(file.type.startsWith('video/') ? 'video' : 'image')
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    setUploading(true)
    setError('')
    setUploadProgress(10)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      setUploadProgress(30)

      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
      if (!uploadRes.ok) { const d = await uploadRes.json(); throw new Error(d.error || 'Upload failed') }
      const uploadData = await uploadRes.json()
      setUploadProgress(65)

      const storyRes = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: uploadData.url,
          mediaType: uploadData.mediaType || mediaType,
          caption: caption.trim() || undefined,
          thumbnail: uploadData.url,
          duration: mediaType === 'video' ? 15 : 5
        })
      })
      if (!storyRes.ok) { const d = await storyRes.json(); throw new Error(d.error || 'Failed to create story') }

      setUploadProgress(100)
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setTimeout(() => onSuccess(), 400)
    } catch (e: any) {
      setError(e.message || 'Failed. Please try again.')
      setUploadProgress(0)
    } finally {
      setUploading(false)
    }
  }

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null); setPreviewUrl(''); setCaption(''); setError(''); setUploadProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[500] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[390px] bg-[#0a0a0a] rounded-[32px] overflow-hidden border border-white/10 shadow-[0_0_60px_rgba(0,0,0,0.8)] flex flex-col"
        style={{ maxHeight: '92vh' }}
      >
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 z-50" />
        <button onClick={onClose} disabled={uploading}
          className="absolute top-5 right-5 z-[60] p-2 bg-white/5 rounded-full text-white hover:bg-white/10 transition-all border border-white/10 disabled:opacity-50">
          <X size={18} />
        </button>

        {previewUrl ? (
          <div className="flex flex-col overflow-y-auto">
            <div className="relative w-full bg-black flex-shrink-0" style={{ aspectRatio: '9/14', maxHeight: '55vh' }}>
              {mediaType === 'video'
                ? <video src={previewUrl} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                : <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              }
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70 pointer-events-none" />
              <div className="absolute top-5 left-5">
                <span className="px-3 py-1 bg-black/40 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-bold tracking-widest uppercase text-white">Preview</span>
              </div>
              {uploading && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                  <motion.div className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500"
                    initial={{ width: '0%' }} animate={{ width: `${uploadProgress}%` }} transition={{ duration: 0.3 }} />
                </div>
              )}
            </div>

            <div className="p-5 space-y-4">
              <div className="relative group">
                <div className="absolute -inset-[1px] bg-gradient-to-r from-pink-500/30 to-purple-600/30 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition duration-500" />
                <textarea value={caption} onChange={(e) => setCaption(e.target.value)}
                  placeholder="Add a caption..." maxLength={500} rows={2} disabled={uploading}
                  className="relative w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm placeholder-white/30 resize-none focus:outline-none focus:border-white/20 transition-all disabled:opacity-50"
                />
                <span className="absolute bottom-3 right-3 text-[10px] text-white/20">{caption.length}/500</span>
              </div>

              {uploading && (
                <p className="text-xs text-white/40 text-center">
                  {uploadProgress < 30 ? 'Preparing...' : uploadProgress < 65 ? 'Uploading to cloud...' : uploadProgress < 100 ? 'Creating story...' : 'Done! ✨'}
                </p>
              )}

              {error && (
                <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">
                  ❌ {error}
                </motion.div>
              )}

              <div className="flex gap-3">
                <button onClick={handleClear} disabled={uploading}
                  className="flex-1 py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-sm hover:bg-white/10 transition-all disabled:opacity-50">
                  Change
                </button>
                <button onClick={handleUpload} disabled={uploading}
                  className="flex-[2] py-3.5 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-2xl font-bold text-white text-sm hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 disabled:scale-100 flex items-center justify-center gap-2">
                  {uploading
                    ? <><Loader2 size={16} className="animate-spin" />{uploadProgress < 65 ? 'Uploading...' : 'Posting...'}</>
                    : <><Sparkles size={16} />Share Story</>
                  }
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 py-12 text-center space-y-8">
            <div className="relative">
              <div className="absolute -inset-6 bg-gradient-to-tr from-purple-500 to-orange-500 rounded-full blur-3xl opacity-15 animate-pulse" />
              <div className="relative w-24 h-24 bg-gradient-to-tr from-purple-600 to-orange-500 rounded-3xl flex items-center justify-center shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-300">
                <Camera size={40} className="text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">Share a Moment</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Photos or videos — your story<br />lives for 24 hours.</p>
            </div>
            <div className="w-full space-y-3">
              <button onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 bg-white text-black rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-gray-100 active:scale-95 transition-all">
                <ImageIcon size={20} />Choose Photo or Video
              </button>
              <p className="text-[10px] text-gray-600 font-medium uppercase tracking-wider">Max 50MB · MP4 · MOV · JPG · PNG</p>
            </div>
            {error && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="w-full p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">{error}</motion.div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*,video/*" onChange={handleFileSelect} className="hidden" />
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────
// STORY VIEWER
// ─────────────────────────────────────────────
function StoryViewer({
  storyGroups, initialGroupIndex, currentUserId, onClose
}: {
  storyGroups: StoryGroup[]
  initialGroupIndex: number
  currentUserId: string
  onClose: () => void
}) {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(initialGroupIndex)
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [replyText, setReplyText] = useState('')
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [viewCount, setViewCount] = useState(0)
  const [showLikeAnim, setShowLikeAnim] = useState(false)
  const [sendingReply, setSendingReply] = useState(false)
  const [replySent, setReplySent] = useState(false)
  const [imgError, setImgError] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)
  const longPressRef = useRef<NodeJS.Timeout | null>(null)

  const currentGroup = storyGroups[currentGroupIndex]
  const currentStory = currentGroup?.stories[currentStoryIndex]
  const isOwnStory = currentGroup?.user._id === currentUserId
  const DURATION = (currentStory?.duration || 5) * 1000

  useEffect(() => { setImgError(false) }, [currentStory?._id])

  useEffect(() => {
    if (currentStory && !currentStory.hasViewed && !isOwnStory) {
      fetch(`/api/stories/${currentStory._id}/view`, { method: 'POST' })
        .then(r => r.json()).then(d => { if (d.viewCount !== undefined) setViewCount(d.viewCount) }).catch(() => {})
    }
  }, [currentStory?._id])

  useEffect(() => {
    if (currentStory) {
      setIsLiked(currentStory.isLiked)
      setLikeCount(currentStory.likeCount)
      setViewCount(currentStory.viewCount)
    }
  }, [currentStory?._id])

  const handleNext = useCallback(() => {
    if (!currentGroup) return
    if (currentStoryIndex < currentGroup.stories.length - 1) {
      setCurrentStoryIndex(p => p + 1); setProgress(0); startRef.current = null
    } else if (currentGroupIndex < storyGroups.length - 1) {
      setCurrentGroupIndex(p => p + 1); setCurrentStoryIndex(0); setProgress(0); startRef.current = null
    } else { onClose() }
  }, [currentGroupIndex, currentStoryIndex, currentGroup, storyGroups.length, onClose])

  const handlePrevious = useCallback(() => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(p => p - 1); setProgress(0); startRef.current = null
    } else if (currentGroupIndex > 0) {
      const prev = storyGroups[currentGroupIndex - 1]
      setCurrentGroupIndex(p => p - 1); setCurrentStoryIndex(prev.stories.length - 1); setProgress(0); startRef.current = null
    }
  }, [currentGroupIndex, currentStoryIndex, storyGroups])

  useEffect(() => {
    if (isPaused || !currentStory) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return }
    startRef.current = null
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts
      const p = Math.min(((ts - startRef.current) / DURATION) * 100, 100)
      setProgress(p)
      if (p >= 100) handleNext(); else rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [currentStoryIndex, currentGroupIndex, isPaused, DURATION, handleNext])

  useEffect(() => {
    const v = videoRef.current; if (!v) return
    isPaused ? v.pause() : v.play().catch(() => {})
  }, [isPaused])

  useEffect(() => {
    const v = videoRef.current
    if (v && currentStory?.mediaType === 'video') {
      v.currentTime = 0; v.muted = isMuted
      if (!isPaused) v.play().catch(() => {})
    }
  }, [currentStory?._id])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevious()
      else if (e.key === 'ArrowRight') handleNext()
      else if (e.key === ' ') { e.preventDefault(); setIsPaused(p => !p) }
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [handleNext, handlePrevious, onClose])

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX; touchStartY.current = e.touches[0].clientY
    longPressRef.current = setTimeout(() => setIsPaused(true), 180)
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (longPressRef.current) { clearTimeout(longPressRef.current); longPressRef.current = null }
    setIsPaused(false)
    const dx = touchStartX.current - e.changedTouches[0].clientX
    const dy = touchStartY.current - e.changedTouches[0].clientY
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) { dx > 0 ? handleNext() : handlePrevious() }
  }

  const handleLike = async () => {
    if (isOwnStory || !currentStory) return
    const newLiked = !isLiked
    setIsLiked(newLiked); setLikeCount(c => newLiked ? c + 1 : c - 1)
    setShowLikeAnim(true); setTimeout(() => setShowLikeAnim(false), 800)
    try {
      const r = await fetch(`/api/stories/${currentStory._id}/like`, { method: 'POST' })
      if (r.ok) {
        const d = await r.json()
        setIsLiked(d.isLiked ?? d.liked ?? newLiked)
        setLikeCount(d.likeCount ?? likeCount)
      }
    } catch {
      setIsLiked(!newLiked)
      setLikeCount(c => newLiked ? c - 1 : c + 1)
    }
  }

  const handleReply = async () => {
    if (!replyText.trim() || isOwnStory || sendingReply || !currentStory) return
    setSendingReply(true)
    try {
      await fetch('/api/messages/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientId: currentGroup.user._id, content: replyText.trim(), replyToStory: currentStory._id })
      })
      setReplySent(true); setReplyText('')
      setTimeout(() => { setReplySent(false); setIsPaused(false) }, 2000)
    } catch {} finally { setSendingReply(false) }
  }

  if (!currentGroup || !currentStory) return null

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      onTouchCancel={() => { if (longPressRef.current) clearTimeout(longPressRef.current); setIsPaused(false) }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 opacity-25 blur-[100px] saturate-150 pointer-events-none transition-all duration-1000">
        {currentStory.mediaType === 'image' && !imgError && (
          <img src={currentStory.mediaUrl} alt="" className="w-full h-full object-cover" />
        )}
      </div>

      {(currentGroupIndex > 0 || currentStoryIndex > 0) && (
        <button onClick={handlePrevious} className="absolute left-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white hidden md:flex">
          <ChevronLeft size={22} />
        </button>
      )}
      {(currentGroupIndex < storyGroups.length - 1 || currentStoryIndex < currentGroup.stories.length - 1) && (
        <button onClick={handleNext} className="absolute right-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white hidden md:flex">
          <ChevronRight size={22} />
        </button>
      )}

      <div className="relative w-full h-full md:h-[92vh] md:max-w-[420px] md:rounded-3xl overflow-hidden bg-zinc-950 flex flex-col shadow-[0_0_80px_rgba(0,0,0,0.8)]">

        {/* TOP OVERLAY */}
        <div className="absolute top-0 left-0 right-0 z-40 px-3 pt-3 pb-10 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none">
          <div className="flex gap-1.5 mb-4">
            {currentGroup.stories.map((s, idx) => (
              <div key={s._id} className="flex-1 h-[3px] bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-none"
                  style={{ width: idx === currentStoryIndex ? `${progress}%` : idx < currentStoryIndex ? '100%' : '0%' }} />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex-shrink-0">
                <div className="w-full h-full rounded-full bg-black p-0.5 overflow-hidden">
                  {currentGroup.user.avatar
                    ? <img src={currentGroup.user.avatar} className="w-full h-full rounded-full object-cover" alt="" />
                    : <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center text-white text-xs font-bold">{currentGroup.user.name[0]?.toUpperCase()}</div>
                  }
                </div>
              </div>
              <div>
                <p className="text-white text-sm font-bold leading-tight">{currentGroup.user.username}</p>
                <p className="text-white/50 text-[10px] uppercase tracking-wider">{getTimeAgo(currentStory.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {currentStory.mediaType === 'video' && (
                <button onClick={() => setIsMuted(m => !m)} className="p-2 text-white hover:bg-white/10 rounded-full transition-colors">
                  {isMuted ? <VolumeX size={19} /> : <Volume2 size={19} />}
                </button>
              )}
              <button onClick={() => setIsPaused(p => !p)} className="p-2 text-white hover:bg-white/10 rounded-full transition-colors">
                {isPaused ? <Play size={19} /> : <Pause size={19} />}
              </button>
              <button onClick={onClose} className="p-2 text-white hover:bg-white/10 rounded-full transition-colors">
                <X size={22} />
              </button>
            </div>
          </div>
        </div>

        {/* MEDIA */}
        <div className="relative flex-1 bg-zinc-900">
          <AnimatePresence mode="wait">
            <motion.div key={currentStory._id}
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.18 }}
              className="absolute inset-0"
            >
              {currentStory.mediaType === 'image' ? (
                imgError ? (
                  <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                    <div className="text-center text-white/30">
                      <ImageIcon size={48} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Could not load image</p>
                    </div>
                  </div>
                ) : (
                  <img
                    src={currentStory.mediaUrl}
                    alt="Story"
                    className="w-full h-full object-contain"
                    onError={() => setImgError(true)}
                  />
                )
              ) : (
                <video ref={videoRef} src={currentStory.mediaUrl}
                  className="w-full h-full object-contain"
                  autoPlay muted={isMuted} playsInline onEnded={handleNext} />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Tap zones */}
          <div className="absolute inset-0 flex z-10">
            <div className="w-1/3 h-full cursor-pointer" onClick={handlePrevious} />
            <div className="w-1/3 h-full cursor-pointer" onClick={() => setIsPaused(p => !p)} />
            <div className="w-1/3 h-full cursor-pointer" onClick={handleNext} />
          </div>

          <AnimatePresence>
            {showLikeAnim && (
              <motion.div initial={{ scale: 0, opacity: 1 }} animate={{ scale: 1.8, opacity: 0 }}
                exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
                className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                <Heart size={80} className="text-red-500 fill-red-500 drop-shadow-2xl" />
              </motion.div>
            )}
          </AnimatePresence>

          {currentStory.caption && (
            <div className="absolute bottom-4 left-0 right-0 px-5 z-20 pointer-events-none">
              <div className="px-4 py-2 rounded-2xl bg-black/50 backdrop-blur-md border border-white/10 text-white text-sm text-center">
                {currentStory.caption}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM BAR */}
        <div className="relative z-40 px-4 py-4 bg-gradient-to-t from-black/95 to-transparent">
          {isOwnStory ? (
            <div className="flex items-center gap-2 text-white/50 text-xs font-semibold uppercase tracking-widest">
              <Eye size={15} />
              <span>{viewCount} {viewCount === 1 ? 'view' : 'views'}</span>
              {likeCount > 0 && (
                <><span className="text-white/20">·</span><Heart size={13} className="fill-red-400 text-red-400" /><span>{likeCount}</span></>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="flex-1 flex items-center bg-white/8 backdrop-blur-lg rounded-full border border-white/15 px-4 py-2.5 focus-within:border-white/30 transition-all">
                <input type="text"
                  placeholder={replySent ? '✓ Sent!' : `Reply to ${currentGroup.user.username}...`}
                  className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-white/40"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => { if (!replyText) setIsPaused(false) }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleReply() }}
                  disabled={sendingReply}
                />
                {replyText && (
                  <button onClick={handleReply} disabled={sendingReply} className="ml-2 text-white/60 hover:text-white transition-colors flex-shrink-0">
                    {sendingReply
                      ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <Send size={16} />}
                  </button>
                )}
              </div>
              <motion.button whileTap={{ scale: 1.4 }} onClick={handleLike}
                className="relative flex-shrink-0 p-2.5 rounded-full bg-white/8 border border-white/15 hover:bg-white/15 transition-all">
                <Heart size={22} className={isLiked ? 'fill-red-500 text-red-500' : 'text-white'} />
                {likeCount > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full flex items-center justify-center border border-black">
                    <span className="text-[9px] text-white font-black">{likeCount > 99 ? '99+' : likeCount}</span>
                  </div>
                )}
              </motion.button>
              <button className="flex-shrink-0 p-2.5 rounded-full bg-white/8 border border-white/15 hover:bg-white/15 transition-all">
                <Send size={22} className="text-white" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}