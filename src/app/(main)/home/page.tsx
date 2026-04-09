'use client'

export const dynamic = 'force-dynamic'





import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
// import Pusher from 'pusher-js' // Commented out - not currently used
import StoryCircles from '@/components/feed/StoryCircles'
import { 
  Home, Search, Bell, Mail, User, Settings, 
  MessageCircle, Repeat2, Heart, Share, CheckCircle2, 
  Plus, X, MoreHorizontal, TrendingUp, Flame, Menu
} from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'forYou' | 'following'>('forYou')
  const [likedPosts, setLikedPosts] = useState<number[]>([])
  const [repostedPosts, setRepostedPosts] = useState<number[]>([])
  const [notifications, setNotifications] = useState<{id: number, text: string}[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [postContent, setPostContent] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const currentUser = {
    name: 'You',
    handle: '@manny',
    bio: 'AI Designer & Visionary',
    followers: '12K',
    img: 'from-purple-600 to-blue-500',
    avatar: 'Ã°Å¸â€˜Â¤'
  }

  const addNotification = (text: string) => {
    const id = Date.now()
    setNotifications(prev => [...prev, { id, text }])
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000)
  }

  const [posts, setPosts] = useState([
    { id: 1, author: { name: 'Sarah Chen', username: '@sarahchen', verified: true, avatar: 'Ã°Å¸â€˜Â©Ã¢â‚¬ÂÃ°Å¸â€™Â¼' }, time: '2h', content: 'Just shipped a major update to our design system Ã°Å¸Å¡â‚¬', likes: 1234, comments: 89, reposts: 234, gradient: "from-purple-500 to-pink-500" },
    { id: 2, author: { name: 'Tech Daily', username: '@tech_daily', verified: true, avatar: 'Ã°Å¸â€œÂ±' }, time: '4h', content: 'AI milestone reached. This changes everything.', image: true, likes: 5678, comments: 432, reposts: 1891, gradient: "from-blue-500 to-cyan-500" },
    { id: 3, author: { name: 'Alex Rivera', username: '@alex_dev', verified: false, avatar: 'Ã°Å¸Â§â€˜Ã¢â‚¬ÂÃ°Å¸â€™Â»' }, time: '6h', content: 'Best productivity tip: Take breaks. Your brain needs rest Ã°Å¸Â§Â Ã¢Å“Â¨', likes: 892, comments: 45, reposts: 178, gradient: "from-yellow-400 to-red-500" },
  ])

  const handleLike = (id: number, author: string) => {
    if (!likedPosts.includes(id)) {
      setLikedPosts(prev => [...prev, id])
      addNotification(`Liked ${author}'s post! Ã¢ÂÂ¤Ã¯Â¸Â`)
    } else {
      setLikedPosts(prev => prev.filter(p => p !== id))
    }
  }

  const handleRepost = (id: number, author: string) => {
    if (!repostedPosts.includes(id)) {
      setRepostedPosts(prev => [...prev, id])
      addNotification(`Reposted ${author}'s post! Ã°Å¸â€â€ž`)
    } else {
      setRepostedPosts(prev => prev.filter(p => p !== id))
    }
  }

  const handlePost = () => {
    if (!postContent.trim()) return
    const newPost = {
      id: Date.now(),
      author: { name: currentUser.name, username: currentUser.handle, verified: false, avatar: currentUser.avatar },
      time: 'now',
      content: postContent,
      likes: 0,
      comments: 0,
      reposts: 0,
      gradient: currentUser.img,
    }
    setPosts([newPost, ...posts])
    setPostContent('')
    addNotification('Post published! Ã°Å¸Å¡â‚¬')
  }

  const navItems = [
    { icon: Home, label: 'Home', href: '/', badge: 0 },
    { icon: Search, label: 'Explore', href: '/explore', badge: 0 },
    { icon: Bell, label: 'Notifications', href: '/notifications', badge: 12 },
    { icon: Mail, label: 'Messages', href: '/messages', badge: 3 },
    { icon: User, label: 'Profile', href: '/profile', badge: 0 },
  ]

  return (
    <div className="min-h-screen bg-black text-white pb-16 md:pb-0">
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="bg-white/10 backdrop-blur-2xl border border-white/20 px-4 py-3 rounded-full shadow-2xl flex items-center gap-3"
            >
              <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
              <span className="text-sm font-bold">{n.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-[1280px] mx-auto flex">
        <aside className="hidden md:flex w-20 lg:w-[275px] h-screen sticky top-0 flex-col justify-between p-4 border-r border-white/5">
          <div>
            <div onClick={() => router.push('/')} className="p-3 mb-6 cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full" />
            </div>
            <nav className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => router.push(item.href)}
                  className="w-full flex items-center gap-4 px-4 py-3 rounded-full hover:bg-white/5 transition-all group relative"
                >
                  <item.icon size={26} className="group-hover:scale-110 transition-all" />
                  <span className="hidden lg:block text-lg font-medium">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="absolute top-2 left-8 lg:left-auto lg:right-4 bg-purple-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <button
              onClick={() => document.getElementById('post-composer')?.focus()}
              className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 py-3 rounded-full font-bold hover:scale-105 transition-all"
            >
              <span className="lg:hidden"><Plus size={24} className="mx-auto" /></span>
              <span className="hidden lg:inline">Post</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 max-w-[600px] border-r border-white/5">
          <header className="sticky top-0 backdrop-blur-xl bg-black/60 border-b border-white/5 z-40">
            <div className="flex md:hidden items-center justify-between p-4">
              <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="p-2">
                <Menu size={24} />
              </button>
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
              <button onClick={() => router.push('/settings')} className="p-2">
                <Settings size={20} />
              </button>
            </div>
            <div className="flex border-b border-white/5">
              <button
                onClick={() => setActiveTab('forYou')}
                className={`flex-1 py-4 font-bold ${activeTab === 'forYou' ? 'border-b-4 border-purple-500' : 'text-gray-500'}`}
              >
                For You
              </button>
              <button
                onClick={() => setActiveTab('following')}
                className={`flex-1 py-4 font-bold ${activeTab === 'following' ? 'border-b-4 border-purple-500' : 'text-gray-500'}`}
              >
                Following
              </button>
            </div>
          </header>

          {/* Stories Section */}
          <StoryCircles />

          <div className="p-4 border-b border-white/5">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 shrink-0" />
              <div className="flex-1">
                <textarea
                  id="post-composer"
                  placeholder="What's happening?!"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.ctrlKey && handlePost()}
                  className="w-full bg-transparent outline-none resize-none placeholder-gray-600"
                  rows={isMobile ? 2 : 3}
                />
                <div className="flex justify-between items-center mt-2">
                  <div className="flex gap-1">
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


