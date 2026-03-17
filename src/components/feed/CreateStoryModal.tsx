'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Camera, Sparkles, ImageIcon, Loader2 } from 'lucide-react'
import CameraView from '@/components/CameraView'

interface CreateStoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export default function CreateStoryModal({ isOpen, onClose, onSuccess }: CreateStoryModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image')
  const [caption, setCaption] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const [showCamera, setShowCamera] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setError('Please upload an image or video file')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB')
      return
    }

    setError('')
    setSelectedFile(file)
    setMediaType(file.type.startsWith('video/') ? 'video' : 'image')

    // Create local preview
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleCreateStory = async () => {
    if (!selectedFile) return
    setUploading(true)
    setError('')
    setUploadProgress(10)

    try {
      // Step 1: Upload to Cloudinary via /api/upload
      const formData = new FormData()
      formData.append('file', selectedFile)

      setUploadProgress(30)
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      setUploadProgress(70)
      const uploadData = await uploadRes.json()

      if (!uploadRes.ok) {
        throw new Error(uploadData.error || 'Upload failed')
      }

      // Step 2: Create story with the real Cloudinary URL
      setUploadProgress(85)
      const storyRes = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: uploadData.url,         // ✅ Real Cloudinary URL
          mediaType: uploadData.mediaType || mediaType,
          caption: caption.trim() || undefined,
          thumbnail: uploadData.url,
          duration: mediaType === 'video' ? 15 : 5,
        }),
      })

      const storyData = await storyRes.json()
      if (!storyRes.ok) throw new Error(storyData.error || 'Failed to create story')

      setUploadProgress(100)

      // Cleanup
      URL.revokeObjectURL(previewUrl)
      setSelectedFile(null)
      setPreviewUrl('')
      setCaption('')
      setUploadProgress(0)

      onSuccess?.()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
      setUploadProgress(0)
    } finally {
      setUploading(false)
    }
  }

  const handleDiscard = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl('')
    setCaption('')
    setError('')
    setUploadProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  if (showCamera) {
    return <CameraView onClose={() => setShowCamera(false)} />
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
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
            style={{ maxHeight: '90vh' }}
          >
            {/* Gradient top border */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 z-50" />

            {/* Close Button */}
            <button
              onClick={onClose}
              disabled={uploading}
              className="absolute top-5 right-5 z-[60] p-2 bg-white/5 backdrop-blur-md rounded-full text-white hover:bg-white/10 transition-all border border-white/10 disabled:opacity-50"
            >
              <X size={18} />
            </button>

            {/* ── PREVIEW STATE ── */}
            {previewUrl ? (
              <div className="flex flex-col">
                {/* Media Preview */}
                <div className="relative w-full bg-black" style={{ aspectRatio: '9/14', maxHeight: '55vh' }}>
                  {mediaType === 'video' ? (
                    <video
                      src={previewUrl}
                      className="w-full h-full object-cover"
                      autoPlay
                      loop
                      muted
                      playsInline
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Story preview"
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* Dark gradient overlay for text */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70" />

                  {/* Preview label */}
                  <div className="absolute top-5 left-5">
                    <span className="px-3 py-1 bg-black/40 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-bold tracking-widest uppercase text-white">
                      Preview
                    </span>
                  </div>

                  {/* Upload Progress Bar */}
                  {uploading && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                      <motion.div
                        className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500"
                        initial={{ width: '0%' }}
                        animate={{ width: `${uploadProgress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}
                </div>

                {/* Caption + Actions */}
                <div className="p-5 space-y-4">
                  {/* Caption input */}
                  <div className="relative group">
                    <div className="absolute -inset-[1px] bg-gradient-to-r from-pink-500/40 to-purple-600/40 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition duration-500" />
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Add a caption..."
                      maxLength={500}
                      rows={2}
                      disabled={uploading}
                      className="relative w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm placeholder-white/30 resize-none focus:outline-none focus:border-white/20 transition-all disabled:opacity-50"
                    />
                    <span className="absolute bottom-3 right-3 text-[10px] text-white/20">
                      {caption.length}/500
                    </span>
                  </div>

                  {/* Error */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium"
                    >
                      ❌ {error}
                    </motion.div>
                  )}

                  {/* Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleDiscard}
                      disabled={uploading}
                      className="flex-1 py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-sm hover:bg-white/10 transition-all disabled:opacity-50"
                    >
                      Discard
                    </button>
                    <button
                      onClick={handleCreateStory}
                      disabled={uploading}
                      className="flex-[2] py-3.5 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-2xl font-bold text-white text-sm shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 disabled:scale-100 flex items-center justify-center gap-2"
                    >
                      {uploading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          {uploadProgress < 70 ? 'Uploading...' : 'Posting...'}
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          Share Story
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* ── SELECT STATE ── */
              <div className="flex flex-col items-center justify-center p-8 py-12 text-center space-y-8">
                {/* Icon */}
                <div className="relative">
                  <div className="absolute -inset-6 bg-gradient-to-tr from-purple-500 to-orange-500 rounded-full blur-3xl opacity-15 animate-pulse" />
                  <div className="relative w-24 h-24 bg-gradient-to-tr from-purple-600 to-orange-500 rounded-3xl flex items-center justify-center shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-300">
                    <Camera size={40} className="text-white" />
                  </div>
                </div>

                {/* Text */}
                <div className="space-y-2">
                  <h3 className="text-2xl font-black bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                    Share a Moment
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Photos or videos — your story<br />lives for 24 hours.
                  </p>
                </div>

                {/* Upload button */}
                <div className="w-full space-y-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-4 bg-white text-black rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-gray-100 active:scale-95 transition-all"
                  >
                    <ImageIcon size={20} />
                    Choose Photo or Video
                  </button>
                  <button
                    onClick={() => setShowCamera(true)}
                    className="w-full py-3.5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-sm hover:bg-white/10 transition-all flex items-center justify-center gap-3"
                  >
                    <Camera size={20} />
                    Use Camera
                  </button>
                  <p className="text-[10px] text-gray-600 font-medium uppercase tracking-wider">
                    Max 50MB · MP4 · MOV · JPG · PNG · GIF
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium"
                  >
                    {error}
                  </motion.div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}