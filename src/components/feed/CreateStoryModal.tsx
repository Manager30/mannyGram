'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, Camera, Type } from 'lucide-react'
import Image from 'next/image'

interface CreateStoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export default function CreateStoryModal({ isOpen, onClose, onSuccess }: CreateStoryModalProps) {
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [caption, setCaption] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        setError('Please upload an image or video file')
        return
      }

      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB')
        return
      }

      setMediaType(file.type.startsWith('video/') ? 'video' : 'image')
      setError('')

      const reader = new FileReader()
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCreateStory = async () => {
    if (!selectedImage) {
      setError('Please select an image or video')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: selectedImage,
          mediaType: mediaType,
          caption: caption.trim() || undefined,
          thumbnail: mediaType === 'video' ? selectedImage : undefined,
          duration: mediaType === 'video' ? 15 : 5
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create story')
      }

      // Success
      setSelectedImage('')
      setCaption('')
      onClose()
      onSuccess?.()

      // Show success message
      const successMsg = document.createElement('div')
      successMsg.textContent = '✅ Story posted! It will expire in 24 hours.'
      successMsg.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg z-[9999]'
      document.body.appendChild(successMsg)
      setTimeout(() => successMsg.remove(), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create story')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-gray-800 w-full max-w-md mx-4 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <h2 className="text-xl font-bold">Create Story</h2>
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-800 rounded-lg transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Preview */}
              {selectedImage && (
                <div className="space-y-4">
                  <div className="aspect-[9/16] rounded-xl overflow-hidden bg-black border border-gray-700">
                    {mediaType === 'video' ? (
                      <video
                        src={selectedImage}
                        className="w-full h-full object-cover"
                        controls
                      />
                    ) : (
                      <img
                        src={selectedImage}
                        alt="Story preview"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Caption Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                      <Type size={16} />
                      Add Caption (Optional)
                    </label>
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      maxLength={500}
                      placeholder="Add text to your story..."
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 resize-none focus:outline-none focus:border-blue-500 transition"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500">{caption.length}/500</p>
                  </div>

                  {/* Media Type Info */}
                  <div className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-300 rounded-lg p-3">
                    📱 {mediaType === 'video' ? 'Video story - will play for 15 seconds' : 'Image story - will display for 5 seconds'}
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg p-3">
                      ❌ {error}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => {
                        setSelectedImage('')
                        setCaption('')
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition"
                      disabled={loading}
                    >
                      Change
                    </button>
                    <button
                      onClick={handleCreateStory}
                      disabled={loading || !selectedImage}
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Upload size={18} />
                          Post Story
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Upload Options - Show when no image selected */}
              {!selectedImage && (
                <div className="space-y-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 transition flex flex-col items-center justify-center gap-2 group"
                    >
                      <Camera
                        size={32}
                        className="text-white group-hover:scale-110 transition"
                      />
                      <span className="text-sm font-semibold">Upload Photo</span>
                    </button>

                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 transition flex flex-col items-center justify-center gap-2 group"
                    >
                      <Upload
                        size={32}
                        className="text-white group-hover:scale-110 transition"
                      />
                      <span className="text-sm font-semibold">Upload Video</span>
                    </button>
                  </div>

                  {error && (
                    <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg p-3">
                      ❌ {error}
                    </div>
                  )}

                  {/* Info */}
                  <div className="bg-gray-800/50 rounded-lg p-4 space-y-2 text-sm text-gray-300">
                    <p className="font-semibold text-gray-200">📹 Supported Formats:</p>
                    <ul className="space-y-1 ml-2">
                      <li>• Images: JPG, PNG, GIF, WebP</li>
                      <li>• Videos: MP4, WebM (Max 50MB)</li>
                      <li>• Max Duration: 15 seconds</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
