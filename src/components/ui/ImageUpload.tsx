'use client'
import { useState, useRef } from 'react'
import { Upload, X } from 'lucide-react'
import OptimizedImage from '@/app/shared/OptimizedImage'

interface ImageUploadProps {
  value?: string
  onChange: (url: string) => void
  className?: string
}

export default function ImageUpload({ value, onChange, className = '' }: ImageUploadProps) {
  const [preview, setPreview] = useState<string>(value || '')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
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
    if (fileInputRef.current) fileInputRef.current.value = ''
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
      {preview ? (
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-white/10">
          <OptimizedImage
            src={preview}
            alt="Preview"
            fill
            className="object-cover"
          />
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition"
          >
            <X size={16} className="text-white" />
          </button>
        </div>
      ) : (
        <label
          htmlFor="image-upload"
          className="w-full aspect-square rounded-2xl border-2 border-dashed border-white/20 hover:border-purple-500/50 transition-colors flex flex-col items-center justify-center gap-3 cursor-pointer bg-white/5 hover:bg-white/10"
        >
          <Upload size={40} className="text-gray-500" />
          <p className="text-sm font-semibold text-gray-300">Click to upload image</p>
        </label>
      )}
    </div>
  )
}