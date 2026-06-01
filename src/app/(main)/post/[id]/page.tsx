'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Heart, Repeat2, Send, Loader2 } from 'lucide-react'
import Link from 'next/link'
import CommentSection from '@/components/feed/CommentSection'

interface Comment {
  _id: string
  user: {
    _id: string
    name: string
    username: string
    avatar?: string
  }
  text?: string
  content?: string
  createdAt: string
  likes?: string[]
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
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)

  const fetchPost = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/posts/${postId}`)
      if (!res.ok) throw new Error('Post not found')
      const data = await res.json()
      const p = data.post || data
      setPost(p)
      setLikeCount(p.likes?.length || 0)
      const meRes = await fetch('/api/auth/me')
      if (meRes.ok) {
        const meData = await meRes.json()
        const myId = meData.user?._id || meData.user?.id
        if (myId) {
          setIsLiked(p.likes?.some((id: any) => id.toString() === myId.toString()))
        }
      }
    } catch (e: any) {
      setError(e.message || 'Unable to load post')
    } finally {
      setLoading(false)
    }
  }, [postId])

  useEffect(() => {
    if (postId) {
      void fetchPost()
    }
  }, [fetchPost, postId])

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
            <div className="w-12 h-12 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-lg shrink-0 overflow-hidden">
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
              <img src={post.image} alt="" className="w-full object-cover max-h-125" />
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

        <CommentSection postId={postId} initialComments={post.comments || []} />

      </div>
    </div>
  )
}