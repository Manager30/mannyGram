'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, MessageCircle, Repeat2, Share, Bookmark } from 'lucide-react'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [posts, setPosts] = useState([])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetch('/api/posts/feed?tab=forYou')
        .then(res => res.json())
        .then(data => setPosts(data.posts || []))
        .catch(console.error)
    }
  }, [user])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto py-8 px-4">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
          Mannygram
        </h1>
        
        <div className="space-y-6">
          {posts.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              No posts yet. Start following people to see content!
            </div>
          ) : (
            posts.map((post: any) => (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 rounded-2xl p-6 backdrop-blur-sm border border-white/10"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
                  <div>
                    <p className="font-semibold">{post.author?.name || 'User'}</p>
                    <p className="text-sm text-gray-400">@{post.author?.username || 'user'}</p>
                  </div>
                </div>
                
                <p className="text-gray-200 mb-4">{post.content}</p>
                
                {post.image && (
                  <img 
                    src={post.image} 
                    alt="Post" 
                    className="w-full rounded-xl mb-4"
                  />
                )}
                
                <div className="flex items-center gap-6 text-gray-400">
                  <button className="flex items-center gap-2 hover:text-pink-500 transition">
                    <Heart size={20} />
                    <span>{post.likes?.length || 0}</span>
                  </button>
                  <button className="flex items-center gap-2 hover:text-blue-500 transition">
                    <MessageCircle size={20} />
                    <span>{post.comments?.length || 0}</span>
                  </button>
                  <button className="flex items-center gap-2 hover:text-green-500 transition">
                    <Repeat2 size={20} />
                  </button>
                  <button className="flex items-center gap-2 hover:text-yellow-500 transition">
                    <Share size={20} />
                  </button>
                  <button className="flex items-center gap-2 hover:text-purple-500 transition ml-auto">
                    <Bookmark size={20} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}