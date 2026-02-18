'use client'

import { useState } from 'react'
import { Heart, MessageCircle, Send, Bookmark } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Comment {
  _id: string
  user: {
    name: string
    username: string
    avatar: string
  }
  text: string
  createdAt: string
}

interface PostCardProps {
  _id: string
  author: {
    name: string
    username: string
    avatar: string
  }
  content: string
  image?: string
  likes: string[]
  comments: Comment[]
  createdAt: string
  currentUserId?: string
}

export default function PostCard({ 
  _id,
  author, 
  content, 
  image,
  likes = [],
  comments = [],
  createdAt,
  currentUserId
}: PostCardProps) {
  const [isLiked, setIsLiked] = useState(currentUserId ? likes.includes(currentUserId) : false)
  const [likesCount, setLikesCount] = useState(likes.length)
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [postComments, setPostComments] = useState<Comment[]>(comments)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleLike = async () => {
    try {
      const res = await fetch(`/api/posts/${_id}/like`, { method: 'POST' })
      const data = await res.json()
      
      if (data.success) {
        setIsLiked(data.liked)
        setLikesCount(data.likesCount)
      }
    } catch (error) {
      console.error('Like error:', error)
    }
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/posts/${_id}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commentText })
      })

      const data = await res.json()
      
      if (data.success) {
        setPostComments([...postComments, data.comment])
        setCommentText('')
      }
    } catch (error) {
      console.error('Comment error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border mb-4">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <img 
          src={author.avatar} 
          alt={author.name}
          className="w-10 h-10 rounded-full"
        />
        <div>
          <h3 className="font-semibold text-sm">{author.name}</h3>
          <p className="text-xs text-gray-500">@{author.username}</p>
        </div>
      </div>

      {/* Image */}
      {image && (
        <img 
          src={image} 
          alt="Post" 
          className="w-full max-h-96 object-cover"
        />
      )}

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center gap-4 mb-3">
          <button 
            onClick={handleLike}
            className={`flex items-center gap-2 ${isLiked ? 'text-red-500' : 'text-gray-700'} hover:text-red-500 transition`}
          >
            <Heart 
              size={24} 
              fill={isLiked ? 'currentColor' : 'none'}
              className="transition"
            />
            <span className="text-sm font-medium">{likesCount}</span>
          </button>

          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 text-gray-700 hover:text-blue-500 transition"
          >
            <MessageCircle size={24} />
            <span className="text-sm font-medium">{postComments.length}</span>
          </button>

          <button className="flex items-center gap-2 text-gray-700 hover:text-blue-500 transition ml-auto">
            <Bookmark size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="mb-2">
          <span className="font-semibold text-sm mr-2">{author.username}</span>
          <span className="text-sm">{content}</span>
        </div>

        <p className="text-xs text-gray-500">
          {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
        </p>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 border-t pt-4">
            {/* Comment Form */}
            <form onSubmit={handleComment} className="flex gap-2 mb-4">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || isSubmitting}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 text-sm font-medium"
              >
                <Send size={16} />
              </button>
            </form>

            {/* Comments List */}
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {postComments.map((comment) => (
                <div key={comment._id} className="flex gap-2">
                  <img 
                    src={comment.user.avatar} 
                    alt={comment.user.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1 bg-gray-50 rounded-lg p-2">
                    <p className="font-semibold text-xs">{comment.user.username}</p>
                    <p className="text-sm mt-1">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}