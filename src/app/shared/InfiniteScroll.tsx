'use client'

import { useEffect, useRef } from 'react'
import { useInView } from 'react-intersection-observer'

interface InfiniteScrollProps {
  onLoadMore: () => void
  hasMore: boolean
  loading: boolean
  children: React.ReactNode
  threshold?: number
}

export default function InfiniteScroll({
  onLoadMore,
  hasMore,
  loading,
  children,
  threshold = 0.5,
}: InfiniteScrollProps) {
  const { ref, inView } = useInView({
    threshold,
  })

  useEffect(() => {
    if (inView && hasMore && !loading) {
      onLoadMore()
    }
  }, [inView, hasMore, loading, onLoadMore])

  return (
    <div>
      {children}
      
      {hasMore && (
        <div ref={ref} className="py-8 flex justify-center">
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.4s]" />
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Loading more...</p>
          )}
        </div>
      )}

      {!hasMore && (
        <div className="py-8 text-center">
          <p className="text-muted-foreground text-sm">
            You&apos;ve reached the end!
          </p>
        </div>
      )}
    </div>
  )
}