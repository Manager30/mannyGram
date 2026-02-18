'use client'

import { useState, useRef } from 'react'
import { Upload, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface ImageUploadProps {
  value?: string
  onChange: (url: string) => void
  className?: string
}

export default function ImageUpload({ value, onChange, className = '' }: ImageUploadProps) {
  const [preview, setPreview] = useState<string>(value || '')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result as string
      setPreview(result)
      onChange(result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemove = () => {
    setPreview('')
    onChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUrlInput = () => {
    const url = prompt('Enter image URL:')
    if (url) {
      setPreview(url)
      onChange(url)
    }
  }

  return (
    <div className={`relative ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        id="image-upload"
      />

      <AnimatePresence>
        {preview ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full aspect-square rounded-2xl overflow-hidden border border-white/10"
          >
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            <button
              onClick={handleRemove}
              className="absolute top-2 right-2 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition"
            >
              <X size={16} className="text-white" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full aspect-square rounded-2xl border-2 border-dashed border-white/20 hover:border-purple-500/50 transition-colors flex flex-col items-center justify-center gap-3 cursor-pointer bg-white/5 hover:bg-white/10"
          >
            <Upload size={40} className="text-gray-500" />
            <div className="text-center px-4">
              <p className="text-sm font-semibold text-gray-300 mb-1">
                Click to upload image
              </p>
              <p className="text-xs text-gray-500">
                or{' '}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleUrlInput()
                  }}
                  className="text-purple-400 hover:text-purple-300"
                >
                  paste URL
                </button>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!preview && (
        <label
          htmlFor="image-upload"
          className="absolute inset-0 cursor-pointer"
        />
      )}
    </div>
  )
}