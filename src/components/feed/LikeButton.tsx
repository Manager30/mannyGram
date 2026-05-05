'use client'

import { useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { useLikePost } from '@/app/hooks/use-posts'
import { useToast } from '@/app/hooks/use-toast'

interface LikeButtonProps {
  postId: string
  initialIsLiked?: boolean
  initialLikeCount?: number
  disabled?: boolean
  onLikeToggle?: (postId: string, isLiked: boolean, likeCount: number) => void
}

export default function LikeButton({
  postId,
  initialIsLiked = false,
  initialLikeCount = 0,
  disabled = false,
  onLikeToggle,
}: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(initialIsLiked)
  const [likeCount, setLikeCount] = useState(initialLikeCount)
  const [loading, setLoading] = useState(false)
  const lastTap = useRef<number>(0)
  const likeMutation = useLikePost()
  const { toast } = useToast()

  const updateLikeState = (liked: boolean, count: number) => {
    setIsLiked(liked)
    setLikeCount(count)
    onLikeToggle?.(postId, liked, count)
  }

  const handleToggle = async () => {
    if (disabled || loading) return
    const previousLiked = isLiked
    const previousCount = likeCount
    const nextLiked = !previousLiked
    const nextCount = Math.max(0, previousCount + (nextLiked ? 1 : -1))

    setLoading(true)
    setIsLiked(nextLiked)
    setLikeCount(nextCount)

    try {
      const result = await likeMutation.mutateAsync({ postId })
      updateLikeState(result.isLiked, result.likeCount)
      toast({
        title: result.isLiked ? 'Post liked' : 'Like removed',
        description: result.isLiked
          ? 'Your reaction was saved.'
          : 'Your like was removed from the post.',
      })
    } catch (error) {
      setIsLiked(previousLiked)
      setLikeCount(previousCount)
      toast({
        title: 'Unable to like post',
        description: 'Something went wrong while updating your like. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleTap = async () => {
    const now = Date.now()
    if (now - lastTap.current < 300) {
      await handleToggle()
    }
    lastTap.current = now
  }

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={(event) => {
        event.stopPropagation()
        void handleToggle()
      }}
      onDoubleClick={(event) => {
        event.stopPropagation()
        void handleToggle()
      }}
      onTouchEnd={(event) => {
        event.stopPropagation()
        void handleTap()
      }}
      className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all ${
        isLiked
          ? 'text-rose-400 bg-rose-400/10'
          : 'text-slate-300 hover:text-rose-400 hover:bg-rose-400/10'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
    >
      <Heart size={16} className={isLiked ? 'fill-rose-400' : ''} />
      <span>{likeCount > 0 ? likeCount.toLocaleString() : 'Like'}</span>
    </button>
  )
}
