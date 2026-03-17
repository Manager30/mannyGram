'use client'

export const dynamic = 'force-dynamic'





import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Pusher from 'pusher-js'
import StoryCircles from '@/components/feed/StoryCircles'
import { 
  Home, Search, Bell, Mail, User, Settings, 
  MessageCircle, Repeat2, Heart, Share, CheckCircle2, 
  Plus, X, MoreHorizontal, TrendingUp, Flame, Menu
} from 'lucide-react'

import { PostCard, PostComposer, StoriesBar, TrendingPanel } from '@/components/feed'

export default function HomePage() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch('/api/posts/feed')
        const data = await res.json()
        if (data.posts) {
          setPosts(data.posts)
        }
      } catch (error) {
        console.error("Failed to fetch posts", error)
      }
      setLoading(false)
    }
    fetchPosts()
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
      <div className="md:col-span-2 lg:col-span-3">
        <StoriesBar />
        <PostComposer onPostCreated={(newPost) => setPosts([newPost, ...posts])} />
        <div className="mt-4 space-y-4">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            posts.map(post => <PostCard key={post._id} {...post} />)
          )}
        </div>
      </div>
      <div className="hidden lg:block">
        <TrendingPanel />
      </div>
    </div>
  )
}                  <div className="flex gap-1">
                    <button className="p-2 hover:bg-purple-500/10 rounded-full">Ã°Å¸â€œÂ·</button>
                    <button className="p-2 hover:bg-purple-500/10 rounded-full">Ã°Å¸Å½Â¥</button>
                    <button className="p-2 hover:bg-purple-500/10 rounded-full">Ã°Å¸â€œÅ </button>
                    <button className="p-2 hover:bg-purple-500/10 rounded-full">Ã°Å¸ËœÅ </button>
                  </div>
                  <button
                    onClick={handlePost}
                    disabled={!postContent.trim()}
                    className={`px-4 py-2 rounded-full font-bold ${postContent.trim() ? 'bg-purple-600' : 'bg-gray-700 opacity-50'}`}
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>

          {posts.map((post) => (
            <article
              key={post.id}
              className="p-4 border-b border-white/5 hover:bg-white/[0.02] cursor-pointer"
              onClick={() => router.push(`/post/${post.id}`)}
            >
              <div className="flex gap-3">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-tr ${post.gradient} shrink-0`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-1 flex-wrap">
                    <span className="font-bold">{post.author.name}</span>
                    {post.author.verified && <CheckCircle2 size={14} className="text-blue-400" />}
                    <span className="text-gray-500 text-sm">Ã‚Â· {post.time}</span>
                  </div>
                  <p className="text-sm md:text-base mb-2">{post.content}</p>
                  {post.image && <div className="w-full aspect-video bg-white/5 rounded-2xl mb-2" />}
                  <div className="flex justify-between max-w-md text-gray-500 text-sm">
                    <button onClick={(e) => { e.stopPropagation(); router.push(`/post/${post.id}`) }} className="flex items-center gap-1">
                      <MessageCircle size={18} />
                      <span>{post.comments}</span>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRepost(post.id, post.author.name) }}
                      className={repostedPosts.includes(post.id) ? 'text-green-500' : ''}
                    >
                      <Repeat2 size={18} />
                      <span className="ml-1">{repostedPosts.includes(post.id) ? post.reposts + 1 : post.reposts}</span>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleLike(post.id, post.author.name) }}
                      className={likedPosts.includes(post.id) ? 'text-pink-500' : ''}
                    >
                      <Heart size={18} className={likedPosts.includes(post.id) ? 'fill-current' : ''} />
                      <span className="ml-1">{likedPosts.includes(post.id) ? post.likes + 1 : post.likes}</span>
                    </button>
                    <Share size={18} />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </main>

        <aside className="hidden xl:block w-[350px] p-4">
          <div className="sticky top-4 space-y-4">
            <div className="bg-gray-900 rounded-full px-4 py-3">
              <input placeholder="Search" className="bg-transparent outline-none w-full" />
            </div>
            <div className="bg-gray-900 rounded-2xl p-4">
              <h2 className="font-bold mb-2">Subscribe to Premium</h2>
              <button className="bg-white text-black px-4 py-2 rounded-full font-bold">Subscribe</button>
            </div>
          </div>
        </aside>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/10 z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => router.push(item.href)}
              className="relative p-2"
            >
              <item.icon size={24} className={item.href === '/' ? 'text-white' : 'text-gray-500'} />
              {item.badge > 0 && (
                <span className="absolute top-0 right-0 bg-purple-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => document.getElementById('post-composer')?.focus()}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full shadow-2xl flex items-center justify-center z-40"
      >
        <Plus size={28} />
      </button>
    </div>
  )
}


