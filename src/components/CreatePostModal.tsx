'use client'

import { useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ImageIcon, Smile, Loader2, Globe } from 'lucide-react'
import OptimizedImage from '@/app/shared/OptimizedImage'

interface CreatePostModalProps {
  isOpen: boolean
  onClose: () => void
  onPostCreated?: (post: any) => void
}

export default function CreatePostModal({ isOpen, onClose, onPostCreated }: CreatePostModalProps) {
  const sessionHook = useSession()
  const session = sessionHook?.data
  const [content, setContent] = useState('')
  const [image, setImage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const user = session?.user as any
  const maxChars = 2200
  const isOver = content.length > maxChars

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || loading || isOver) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), image: image || undefined })
      })
      const data = await res.json()
      if (res.ok && data.post) {
        setContent(''); setImage('')
        onPostCreated?.(data.post)
        onClose()
      } else {
        setError(data.error || 'Failed to create post')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) { setContent(''); setImage(''); setError(''); onClose() }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-full max-w-[600px] bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <button onClick={handleClose} disabled={loading} className="p-1.5 hover:bg-white/5 rounded-full transition disabled:opacity-40">
                  <X size={20} />
                </button>
                <span className="font-semibold text-sm">Create Post</span>
                <button onClick={handleSubmit} disabled={!content.trim() || loading || isOver}
                  className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-full font-bold text-sm transition flex items-center gap-2">
                  {loading && <Loader2 size={14} className="animate-spin" />}
                  Post
                </button>
              </div>

              <div className="p-5">
                <div className="flex gap-3">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 border border-white/10">
                    <OptimizedImage
                      src={user?.image || user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
                      alt={`${user?.name || 'Profile'} avatar`}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-sm">{user?.name}</span>
                      <button className="flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-full px-2 py-0.5 text-xs font-semibold">
                        <Globe size={11} /> Everyone
                      </button>
                    </div>
                    <textarea
                      value={content}
                      onChange={e => setContent(e.target.value)}
                      placeholder="What's happening?"
                      rows={5}
                      autoFocus
                      className="w-full bg-transparent outline-none text-white text-[15px] resize-none placeholder:text-gray-600 leading-relaxed"
                    />
                    {image && (
                      <div className="relative mt-3">
                        <OptimizedImage
                          src={image}
                          alt="Selected upload preview"
                          fill
                          className="object-cover rounded-xl"
                        />
                        <button onClick={() => setImage('')} className="absolute top-2 right-2 p-1.5 bg-black/70 rounded-full hover:bg-black/90 transition">
                          <X size={14} />
                        </button>
                      </div>
                    )}
                    {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => { const url = prompt('Enter image URL:'); if (url) setImage(url) }}
                    className="p-2 hover:bg-white/5 rounded-full transition text-purple-400 hover:text-purple-300">
                    <ImageIcon size={20} />
                  </button>
                  <button type="button" className="p-2 hover:bg-white/5 rounded-full transition text-purple-400 hover:text-purple-300">
                    <Smile size={20} />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-mono ${isOver ? 'text-red-400' : content.length > maxChars * 0.8 ? 'text-yellow-400' : 'text-gray-600'}`}>
                    {maxChars - content.length}
                  </span>
                  <div className="w-px h-5 bg-white/10" />
                  <button onClick={handleSubmit} disabled={!content.trim() || loading || isOver}
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-full font-bold text-sm transition flex items-center gap-2">
                    {loading && <Loader2 size={14} className="animate-spin" />}
                    {loading ? 'Posting...' : 'Post'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
