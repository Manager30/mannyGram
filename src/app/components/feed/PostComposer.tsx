'use client'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Image as ImageIcon, Smile, MapPin, Calendar } from 'lucide-react'
import ImageUpload from '@/components/ui/ImageUpload'

export default function PostComposer({ onPostCreated }: { onPostCreated?: () => void }) {
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const [image, setImage] = useState('')
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || !user || isSubmitting) return

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          authorId: user.id,
          image: image || null
        })
      })

      if (res.ok) {
        setContent('')
        setImage('')
        setShowImageUpload(false)
        if (onPostCreated) onPostCreated()
      }
    } catch (error) {
      console.error('Post creation error:', error)
      alert('Failed to create post')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!user) return null

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 mb-4">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <img 
            src={user.avatar} 
            alt={user.name}
            className="w-10 h-10 rounded-full flex-shrink-0"
          />
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`What's on your mind, ${user.name.split(' ')[0]}?`}
              className="w-full p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />

            {showImageUpload && (
              <div className="mt-3">
                <ImageUpload 
                  onUpload={(url) => setImage(url)}
                  currentImage={image}
                  onRemove={() => setImage('')}
                />
              </div>
            )}

            <div className="flex items-center justify-between mt-3 pt-3 border-t">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setShowImageUpload(!showImageUpload)}
                  className={`p-2 hover:bg-gray-100 rounded-lg transition ${showImageUpload ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}
                  title="Add photo"
                >
                  <ImageIcon size={20} className="text-green-500" />
                </button>

                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
                  title="Add emoji"
                >
                  <Smile size={20} className="text-yellow-500" />
                </button>

                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
                  title="Add location"
                >
                  <MapPin size={20} className="text-red-500" />
                </button>

                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
                  title="Schedule post"
                >
                  <Calendar size={20} className="text-purple-500" />
                </button>
              </div>

              <button
                type="submit"
                disabled={!content.trim() || isSubmitting}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    <span>Posting...</span>
                  </>
                ) : (
                  'Post'
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}