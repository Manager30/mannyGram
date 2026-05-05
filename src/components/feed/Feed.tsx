'use client'

import PostCard from '@/components/feed/PostCard'

interface FeedProps {
  posts: Array<{
    _id: string
    author: string
    handle?: string
    username?: string
    content: string
    timestamp?: string
    time?: string
    image?: string
    avatar?: string
    likes?: number
    comments?: number
    reposts?: number
    verified?: boolean
    initial?: string
    isLiked?: boolean
  }>
}

export default function Feed({ posts }: FeedProps) {
  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <PostCard
          key={post._id}
          id={post._id}
          author={post.author}
          handle={post.handle}
          username={post.username}
          content={post.content}
          timestamp={post.timestamp}
          time={post.time}
          image={post.image}
          avatar={post.avatar}
          likes={post.likes}
          comments={post.comments}
          reposts={post.reposts}
          verified={post.verified}
          initial={post.initial}
          isLiked={post.isLiked}
        />
      ))}
    </div>
  )
}
