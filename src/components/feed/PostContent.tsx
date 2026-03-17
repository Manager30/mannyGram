'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Heart, MessageCircle, Repeat2, Send, Loader2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

interface Comment {
  _id: string
  user: {
    _id: string
    name: string
    username: string
    avatar?: string
  }
  content: string
  createdAt: string
  likes: string[]
}

interface Post {
  _id: string
  content: string
  image?: string
  author: {
    _id: string
    name: string
    username: string
    avatar?: string
    isVerified?: boolean
  }
  likes: string[]
  comments: Comment[]
  createdAt: string
}

function getTimeAgo(dateString: string): string {
  const s = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

export default function PostContent() {
  const params = useParams()
  const router = useRouter()
  const postId = params?.id as string

  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [currentUserId, setCurrentUserId] = useState('')

  const fetchPost = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/posts/${postId}`)
      if (!res.ok) throw new Error('Post not found')
      const data = await res.json()
      const p = data.post
      setPost(p)
      setLikeCount(p.likes?.length || 0)
      if (currentUserId) {
        setIsLiked(p.likes?.includes(currentUserId))
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [postId, currentUserId])

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setCurrentUserId(data.user?._id || data.user?.id || '')
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (postId) {
      fetchPost()
      fetchCurrentUser()
    }
  }, [postId, fetchPost, fetchCurrentUser])

  const handleLike = async () => {
    if (!postId || !currentUserId) return
    const newLiked = !isLiked
    setIsLiked(newLiked)
    setLikeCount(prev => newLiked ? prev + 1 : prev - 1)

    try {
      await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
    } catch (err) {
      setIsLiked(!newLiked)
      setLikeCount(prev => newLiked ? prev - 1 : prev + 1)
    }
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || submittingComment) return

    setSubmittingComment(true)
    try {
      const res = await fetch('/api/posts/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, content: commentText.trim() })
      })
      if (res.ok) {
        setCommentText('')
        fetchPost()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setSubmittingComment(false)
    }
  }

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
    </div>
  )

  if (error || !post) return (
    <div className="flex-1 flex flex-col items-center justify-center p-4">
      <p className="text-gray-400 mb-4">{error || 'Post not found'}</p>
      <button onClick={() => router.back()} className="text-purple-500 font-bold">Go Back</button>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col bg-black">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center gap-8 px-4 h-14 bg-black/80 backdrop-blur-md border-b border-white/10">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Post</h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Post content */}
        <article className="p-4 border-b border-white/10">
          <div className="flex gap-3 mb-4">
            <Link href={`/profile/${post.author.username}`}>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg font-bold">
                {post.author.avatar ? (
                  <img src={post.author.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  post.author.name[0]?.toUpperCase()
                )}
              </div>
            </Link>
            <div>
              <Link href={`/profile/${post.author.username}`} className="font-bold hover:underline">
                {post.author.name}
              </Link>
              <p className="text-gray-500 text-sm">@{post.author.username}</p>
            </div>
          </div>

          <p className="text-xl leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>

          {post.image && (
            <div className="rounded-2xl overflow-hidden border border-white/10 mb-4">
              <img src={post.image} alt="" className="w-full object-cover" />
            </div>
          )}

          <div className="text-gray-500 text-sm mb-4">
            {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(post.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>

          <div className="flex items-center justify-between py-3 border-y border-white/10">
            <button className="flex items-center gap-2 text-gray-500 hover:text-blue-400 transition-colors">
              <MessageCircle size={22} />
              <span>{post.comments?.length || 0}</span>
            </button>
            <button className="flex items-center gap-2 text-gray-500 hover:text-green-400 transition-colors">
              <Repeat2 size={22} />
              <span>0</span>
            </button>
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 transition-colors ${isLiked ? 'text-pink-500' : 'text-gray-500 hover:text-pink-500'}`}
            >
              <Heart size={22} className={isLiked ? 'fill-current' : ''} />
              <span>{likeCount}</span>
            </button>
            <button className="flex items-center gap-2 text-gray-500 hover:text-purple-400 transition-colors">
              <Send size={22} />
            </button>
          </div>
        </article>

        {/* Comment input */}
        <div className="p-4 border-b border-white/10">
          <form onSubmit={handleComment} className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 shrink-0" />
            <div className="flex-1">
              <textarea
                placeholder="Post your reply"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full bg-transparent border-none outline-none resize-none py-2 text-lg"
                rows={1}
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!commentText.trim() || submittingComment}
                  className="px-4 py-1.5 bg-purple-600 text-white rounded-full font-bold disabled:opacity-50"
                >
                  Reply
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Comments list */}
        <div className="divide-y divide-white/10">
          {post.comments?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((comment) => (
            <div key={comment._id} className="p-4 flex gap-3">
              <Link href={`/profile/${comment.user.username}`}>
                <div className="w-10 h-10 rounded-full bg-zinc-800 shrink-0 flex items-center justify-center font-bold">
                  {comment.user.avatar ? (
                    <img src={comment.user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    comment.user.name[0]?.toUpperCase()
                  )}
                </div>
              </Link>
              <div className="flex-1">
                <div className="flex items-center gap-1 mb-1">
                  <Link href={`/profile/${comment.user.username}`} className="font-bold hover:underline">
                    {comment.user.name}
                  </Link>
                  <span className="text-gray-500 text-sm">@{comment.user.username} · {getTimeAgo(comment.createdAt)}</span>
                </div>
                <p className="text-white/90 leading-relaxed">{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
