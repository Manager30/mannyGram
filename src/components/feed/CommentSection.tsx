'use client'

import { useMemo, useState } from 'react'
import { Send, Heart } from 'lucide-react'
import { useCommentPost } from '@/app/hooks/use-posts'
import { useToast } from '@/app/hooks/use-toast'
import OptimizedImage from '@/app/shared/OptimizedImage'

interface Comment {
  _id: string
  text?: string
  content?: string
  createdAt: string
  likes?: string[]
  user: {
    _id: string
    name: string
    username: string
    avatar?: string
  }
}

interface CommentSectionProps {
  postId: string
  initialComments: Comment[]
}

export default function CommentSection({ postId, initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments || [])
  const [commentText, setCommentText] = useState('')
  const [loading, setLoading] = useState(false)
  const commentMutation = useCommentPost()
  const { toast } = useToast()

  const commentCount = useMemo(() => comments.length, [comments])

  const handleSubmit = async () => {
    const trimmed = commentText.trim()
    if (!trimmed) {
      toast({
        title: 'Comment cannot be empty',
        description: 'Please enter a reply before submitting.',
      })
      return
    }

    setLoading(true)
    try {
      const result = await commentMutation.mutateAsync({ postId, content: trimmed })
      if (result.comments) {
        setComments(result.comments)
      }
      setCommentText('')
      toast({
        title: 'Comment posted',
        description: 'Your comment was added successfully.',
      })
    } catch (error) {
      toast({
        title: 'Unable to post comment',
        description: 'Please try again in a moment.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4 px-4 py-3 bg-slate-950/80 border border-white/10 rounded-3xl">
        <div>
          <p className="text-sm font-semibold text-white">Comments</p>
          <p className="text-xs text-white/50">{commentCount} replies</p>
        </div>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!commentText.trim() || loading}
          className="rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Posting...' : 'Reply'}
        </button>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-full">
        <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-sm font-bold text-white">
          U
        </div>
        <input
          value={commentText}
          onChange={(event) => setCommentText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              void handleSubmit()
            }
          }}
          placeholder="Write a reply..."
          className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-white/40"
        />
      </div>

      <div className="space-y-3">
        {comments.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 text-center text-sm text-white/50">
            No comments yet. Be the first to reply.
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="rounded-3xl border border-white/10 bg-slate-950/80 p-4">
              <div className="flex items-start gap-3">
                <div className="relative w-11 h-11 rounded-full bg-linear-to-br from-purple-500 to-pink-500 overflow-hidden">
                  {comment.user.avatar ? (
                    <OptimizedImage
                      src={comment.user.avatar}
                      alt={`${comment.user.name}'s avatar`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-sm font-bold text-white">
                      {comment.user.name?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-white">
                    <span className="font-semibold text-white">{comment.user.name}</span>
                    <span className="text-white/50">@{comment.user.username}</span>
                    <span className="text-white/30">· {new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/90 whitespace-pre-wrap">
                    {comment.text || comment.content || ''}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-white/50">
                    <Heart size={14} />
                    <span>{comment.likes?.length || 0} likes</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
