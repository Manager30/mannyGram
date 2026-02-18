'use client'

import { useState } from 'react'
import { X, Upload, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'

interface CreateStoryModalProps {
  onClose: () => void
  onCreated: () => void
}

export default function CreateStoryModal({ onClose, onCreated }: CreateStoryModalProps) {
  const [caption, setCaption] = useState('')
  const [image, setImage] = useState('')
  const [uploading, setUploading] = useState(false)
  const [creating, setCreating] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      const data = await res.json()
      if (data.success) {
        setImage(data.url)
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleCreate = async () => {
    if (!image) {
      alert('Please upload an image')
      return
    }

    setCreating(true)
    try {
      const res = await fetch('/api/stories/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, caption })
      })

      if (res.ok) {
        onCreated()
      }
    } catch (error) {
      console.error('Create story error:', error)
      alert('Failed to create story')
    } finally {
      setCreating(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-[#111] w-full max-w-lg rounded-3xl border border-white/10 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Create Story
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-full transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Image Upload */}
          {image ? (
            <div className="relative rounded-2xl overflow-hidden">
              <img src={image} alt="Story" className="w-full h-96 object-cover" />
              <button
                onClick={() => setImage('')}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition"
              >
                <X size={20} />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 transition group">
              {uploading ? (
                <Loader2 className="animate-spin text-purple-500" size={40} />
              ) : (
                <>
                  <Upload size={40} className="text-gray-500 group-hover:text-purple-500 transition mb-4" />
                  <p className="text-gray-400 group-hover:text-white transition mb-2">
                    Click to upload image
                  </p>
                  <p className="text-xs text-gray-600">PNG, JPG, GIF up to 5MB</p>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          )}

          {/* Caption */}
          <div>
            <label className="block text-sm font-bold mb-2 text-gray-400">
              Caption (Optional)
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a caption to your story..."
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition resize-none"
              rows={3}
              maxLength={200}
            />
            <p className="text-xs text-gray-600 mt-2">{caption.length}/200</p>
          </div>

          {/* Create Button */}
          <button
            onClick={handleCreate}
            disabled={!image || creating}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-full font-bold hover:scale-105 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {creating ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Creating...</span>
              </>
            ) : (
              'Share Story'
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}