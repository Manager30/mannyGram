'use client'

import { useState, useEffect } from 'react'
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

export default function PostPage() {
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

  useEffect(() => {
    if (postId) {
      fetchPost()
      fetchCurrentUser()
    }
  }, [postId])

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setCurrentUserId(data.user?._id || data.user?.id || '')
      }
    } catch {}
  }

  const fetchPost = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/posts/${postId}`)
      if (!res.ok) throw new Error('Post not found')
      const data = await res.json()
      const p = data.post
      setPost(p)
      setLikeCount(p.likes?.length || 0)
      // Check if current user liked
      const meRes = await fetch('/api/auth/me')
      if (meRes.ok) {
        const meData = await meRes.json()
        const myId = meData.user?._id || meData.user?.id
        if (myId) {
          setIsLiked(p.likes?.some((id: any) => id.toString() === myId.toString()))
        }
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load post')
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    const newLiked = !isLiked
    setIsLiked(newLiked)
    setLikeCount(c => newLiked ? c + 1 : c - 1)
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setIsLiked(data.isLiked)
        setLikeCount(data.likeCount)
      }
    } catch {
      setIsLiked(!newLiked)
      setLikeCount(c => newLiked ? c - 1 : c + 1)
    }
  }

  const handleComment = async () => {
    if (!commentText.trim() || submittingComment) return
    setSubmittingComment(true)
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText.trim() })
      })
      if (res.ok) {
        setCommentText('')
        fetchPost() // Refresh to show new comment
      }
    } catch {}
    finally { setSubmittingComment(false) }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 text-white">
        <p className="text-red-400">{error || 'Post not found'}</p>
        <Link href="/" className="text-blue-400 hover:underline">Go home</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-bold text-lg">Post</h1>
        </div>

        {/* Post */}
        <div className="border-b border-white/10 p-4">
          {/* Author */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-lg flex-shrink-0 overflow-hidden">
              {post.author?.avatar
                ? <img src={post.author.avatar} alt="" className="w-full h-full object-cover" />
                : post.author?.name?.[0]?.toUpperCase()
              }
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold">{post.author?.name}</span>
                {post.author?.isVerified && (
                  <svg className="w-4 h-4 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <p className="text-white/50 text-sm">@{post.author?.username} · {getTimeAgo(post.createdAt)}</p>
            </div>
          </div>

          {/* Content */}
          <p className="text-lg leading-relaxed mb-4">{post.content}</p>

          {/* Image */}
          {post.image && (
            <div className="rounded-2xl overflow-hidden mb-4 border border-white/10">
              <img src={post.image} alt="" className="w-full object-cover max-h-[500px]" />
            </div>
          )}

          {/* Stats */}
          <div className="flex gap-5 text-white/50 text-sm border-t border-white/10 pt-4 mb-4">
            <span><strong className="text-white">{likeCount.toLocaleString()}</strong> Likes</span>
            <span><strong className="text-white">{post.comments?.length || 0}</strong> Comments</span>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 border-t border-white/10 pt-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all font-semibold text-sm ${
                isLiked
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10'
              }`}
            >
              <Heart size={18} className={isLiked ? 'fill-red-400' : ''} />
              {isLiked ? 'Liked' : 'Like'}
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 transition-all font-semibold text-sm">
              <Repeat2 size={18} />
              Repost
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 transition-all font-semibold text-sm">
              <Send size={18} />
              Share
            </button>
          </div>
        </div>

        {/* Comment Input */}
        <div className="border-b border-white/10 p-4 flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold flex-shrink-0">
            U
          </div>
          <div className="flex-1 flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleComment() } }}
              placeholder="Post your reply..."
              className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
            />
            <button
              onClick={handleComment}
              disabled={!commentText.trim() || submittingComment}
              className="px-4 py-2.5 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-full font-bold text-sm transition-colors flex items-center gap-1.5"
            >
              {submittingComment ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Reply
            </button>
          </div>
        </div>

        {/* Comments */}
        <div className="divide-y divide-white/10">
          {post.comments?.length === 0 && (
            <div className="p-8 text-center text-white/30 text-sm">
              No comments yet. Be the first to reply!
            </div>
          )}
          {post.comments?.map((comment) => (
            <div key={comment._id} className="p-4 flex gap-3 hover:bg-white/2 transition-colors">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-sm flex-shrink-0 overflow-hidden">
                {comment.user?.avatar
                  ? <img src={comment.user.avatar} alt="" className="w-full h-full object-cover" />
                  : comment.user?.name?.[0]?.toUpperCase()
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-bold text-sm">{comment.user?.name}</span>
                  <span className="text-white/40 text-sm">@{comment.user?.username}</span>
                  <span className="text-white/30 text-xs">· {getTimeAgo(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-white/90 leading-relaxed">{comment.content}</p>
                <div className="flex items-center gap-1 mt-2">
                  <button className="flex items-center gap-1 text-white/30 hover:text-red-400 transition-colors text-xs">
                    <Heart size={13} />
                    <span>{comment.likes?.length || 0}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}