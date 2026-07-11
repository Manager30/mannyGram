'use client'

export const dynamic = 'force-dynamic'





import { useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { X, Upload, Loader2, ArrowLeft, Check, Image as ImageIcon } from 'lucide-react'

export default function CreateStoryPage() {
  const sessionHook = useSession()
  const session = sessionHook?.data
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [step, setStep] = useState<'select' | 'preview'>('select')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const user = session?.user as any

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    if (!selectedFile.type.startsWith('image/') && !selectedFile.type.startsWith('video/')) {
      setError('Please select an image or video file')
      return
    }

    setFile(selectedFile)
    const url = URL.createObjectURL(selectedFile)
    setPreview(url)
    setStep('preview')
    setError('')
  }

const handlePublish = async () => {
  if (!file) return
  setUploading(true)
  setError('')

  try {
    // Step 1: Upload file to Cloudinary via your upload API
    const formData = new FormData()
    formData.append('file', file)

    const uploadRes = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    })

    const uploadData = await uploadRes.json()
    if (!uploadRes.ok) throw new Error(uploadData.error || 'Upload failed')

    // Step 2: Create story with the real Cloudinary URL
    const res = await fetch('/api/stories/create', { credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mediaUrl: uploadData.url,        // ✅ Real Cloudinary URL
        mediaType: file.type.startsWith('video/') ? 'video' : 'image',
        caption: caption.trim()
      })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to create story')

    router.push('/')
  } catch (err: any) {
    setError(err.message || 'Something went wrong')
  } finally {
    setUploading(false)
  }
}

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {step === 'select' ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="bg-[#0e0e0e] border border-white/10 rounded-3xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Create Story
              </h1>
              <button onClick={() => router.push('/')} className="p-2 hover:bg-white/5 rounded-full transition">
                <X size={20} />
              </button>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-8 border-2 border-dashed border-white/20 hover:border-purple-500/50 rounded-2xl hover:bg-purple-500/5 transition-all group"
            >
              <Upload size={40} className="mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
              <p className="font-bold text-base mb-1">Upload from Gallery</p>
              <p className="text-sm text-gray-500">Photos or videos</p>
            </button>

            {error && <p className="mt-4 text-red-400 text-sm text-center">{error}</p>}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-[#0e0e0e] border border-white/10 rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <button onClick={() => setStep('select')} className="p-2 hover:bg-white/5 rounded-full transition">
                <ArrowLeft size={20} />
              </button>
              <span className="font-semibold text-sm">Preview</span>
              <button
                onClick={handlePublish}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-bold text-sm disabled:opacity-50"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                {uploading ? 'Posting...' : 'Share'}
              </button>
            </div>

            <div className="relative aspect-[9/16] bg-black">
              {file?.type.startsWith('video/') ? (
                <video src={preview} className="w-full h-full object-cover" controls />
              ) : (
                <img src={preview} className="w-full h-full object-cover" alt="" />
              )}

              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                <input
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  placeholder="Add a caption..."
                  maxLength={200}
                  className="w-full bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm text-white outline-none placeholder:text-white/50"
                />
              </div>
            </div>

            {error && (
              <div className="p-4 border-t border-white/10">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}


