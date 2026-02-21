'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Home, Search, Bell, Mail, User, Settings, 
  MessageCircle, Repeat2, Heart, Share, CheckCircle2, 
  Plus, X, MoreHorizontal, Loader2, LogOut, 
  UserPlus, ShieldCheck, HelpCircle, Sparkles, Film
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function HomePage() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  
  const [posts, setPosts] = useState<any[]>([])
  const [stories, setStories] = useState<any[]>([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [loadingStories, setLoadingStories] = useState(true)
  const [activeTab, setActiveTab] = useState<'forYou' | 'following'>('forYou')
  const [notifications, setNotifications] = useState<{id: number, text: string}[]>([])
  const [postContent, setPostContent] = useState('')
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [showPostModal, setShowPostModal] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadPosts()
      loadStories()
    }
  }, [user])

  const loadStories = async () => {
    try {
      setLoadingStories(true)
      const res = await fetch('/api/stories', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        const groups = data.storyGroups || []

        // Transform grouped API response to the simple UI format used here
        const transformedStories = groups.map((group: any) => {
          const latest = group.stories?.[group.stories.length - 1]
          const timestamp = latest?.createdAt ? getTimeAgo(new Date(latest.createdAt)) : 'now'
          return {
            id: group.user._id?.toString() || `user-${Math.random()}`,
            name: group.user.username || group.user.name || 'Unknown User',
            avatar: group.user.avatar || '/avatars/default.jpg',
            new: !!group.hasUnviewed,
            timestamp
          }
        })

        setStories(transformedStories)
      }
    } catch (error) {
      console.error('Error loading stories:', error)
    } finally {
      setLoadingStories(false)
    }
  }

  const getTimeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
    if (seconds < 60) return 'now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h`
    const days = Math.floor(hours / 24)
    return `${days}d`
  }

  const loadPosts = async () => {
    try {
      setLoadingPosts(true)
      const res = await fetch('/api/posts/feed')
      const data = await res.json()
      setPosts(data.posts || [])
    } catch (error) {
      console.error('Failed to load posts:', error)
    } finally {
      setLoadingPosts(false)
    }
  }

  const addNotification = (text: string) => {
    const id = Date.now()
    setNotifications(prev => [...prev, { id, text }])
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000)
  }

  const handlePost = async () => {
    if (!postContent.trim() || !user) {
      addNotification('⚠️ Post cannot be empty!')
      return
    }
    
    try {
      const res = await fetch('/api/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: postContent.trim(), authorId: user.id })
      })

      if (res.ok) {
        setPostContent('')
        setShowPostModal(false)
        addNotification('Post published! 🚀')
        loadPosts()
      }
    } catch (error) {
      addNotification('Failed to create post')
    }
  }

  const handleLike = async (postId: string) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
      const data = await res.json()
      
      if (data.success) {
        setPosts(posts.map(p => 
          p._id === postId 
            ? { ...p, likes: data.liked ? [...p.likes, user?.id] : p.likes.filter((id: string) => id !== user?.id) }
            : p
        ))
      }
    } catch (error) {
      console.error('Like error:', error)
    }
  }

  const navItems = [
    { icon: Home, label: 'Home', href: '/', active: true },
    { icon: Search, label: 'Explore', href: '/explore', active: false },
    { icon: Film, label: 'Reels', href: '/reels', active: false },
    { icon: Mail, label: 'Messages', href: '/messages', active: false },
    { icon: Bell, label: 'Notifications', href: '/notifications', active: false },
    { icon: User, label: 'Profile', href: `/profile/${user?.id}`, active: false },
  ]

  if (loading || !user) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="text-blue-400" size={48} />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30 relative overflow-hidden">
      
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Toast Notifications */}
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div 
              key={n.id} 
              initial={{ opacity: 0, x: 50 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: 50 }}
              className="bg-white/10 backdrop-blur-2xl border border-white/20 px-6 py-3 rounded-full shadow-2xl"
            >
              <span className="text-sm font-bold">{n.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Post Modal */}
      <AnimatePresence>
        {showPostModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowPostModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#111] w-full max-w-lg rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-xl font-black">Create Post</h2>
                <button onClick={() => setShowPostModal(false)} className="p-2 hover:bg-white/5 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6">
                <div className="flex gap-4">
                  <img src={user.avatar} className="w-12 h-12 rounded-full" />
                  <textarea
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="What's enchanting you today? ✨"
                    className="flex-1 bg-transparent text-xl outline-none resize-none placeholder-gray-600 min-h-[150px]"
                    autoFocus
                  />
                </div>
              </div>
              <div className="p-6 pt-0 flex justify-end">
                <button 
                  onClick={handlePost}
                  disabled={!postContent.trim()}
                  className="px-8 py-3 bg-blue-600 rounded-full font-bold hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Post
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1300px] mx-auto flex relative z-10">
        
        {/* ========== SIDEBAR WITH REELS ========== */}
        <aside className="hidden md:flex w-[80px] lg:w-[275px] h-screen sticky top-0 flex-col justify-between p-4 border-r border-white/5">
          <div className="space-y-4">
            {/* Logo */}
            <div className="px-3 mb-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/')}
                className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(29,155,240,0.5)] cursor-pointer"
              >
                <span className="text-xl font-black">M</span>
              </motion.div>
            </div>
            
            {/* Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => (
                <motion.button 
                  key={item.label}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => router.push(item.href)}
                  className={`w-full flex items-center gap-5 px-4 py-3.5 rounded-full transition-all group relative ${
                    item.active ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                >
                  <item.icon 
                    size={28} 
                    className={item.active ? "text-white" : "text-gray-400 group-hover:text-white transition-colors"} 
                  />
                  <span className={`hidden lg:block text-xl ${item.active ? 'font-black' : 'font-medium text-gray-300'}`}>
                    {item.label}
                  </span>
                  {item.active && (
                    <motion.div 
                      layoutId="active-nav"
                      className="absolute left-0 w-1 h-8 bg-blue-600 rounded-r-full"
                    />
                  )}
                </motion.button>
              ))}
            </nav>

            {/* Post Button */}
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPostModal(true)}
              className="w-full bg-blue-600 py-4 rounded-full font-black text-lg shadow-[0_0_30px_rgba(29,155,240,0.5)] hover:shadow-[0_0_50px_rgba(29,155,240,0.7)] transition-all"
            >
              <span className="hidden lg:inline">Post</span>
              <span className="lg:hidden flex justify-center"><Plus size={24} /></span>
            </motion.button>
          </div>

          {/* Profile Switcher */}
          <div className="relative">
            <AnimatePresence>
              {showAccountMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.95 }}
                  className="absolute bottom-20 left-4 w-72 bg-black/40 backdrop-blur-2xl border border-white/20 rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_100px_rgba(139,92,246,0.2)] overflow-hidden z-[100]"
                >
                  <div className="p-4 border-b border-white/10 bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                    <div className="flex items-center gap-3 p-2">
                      <img src={user.avatar} className="w-10 h-10 rounded-full border-2 border-purple-500/50 shadow-lg" alt="" />
                      <div className="flex-1">
                        <p className="font-bold text-sm leading-tight">{user.name}</p>
                        <p className="text-gray-400 text-xs">@{user.username}</p>
                      </div>
                      <CheckCircle2 size={18} className="text-purple-400" />
                    </div>
                  </div>

                  <div className="py-2">
                    <button className="w-full flex items-center gap-3 px-6 py-3 hover:bg-white/5 transition-all text-sm font-medium group">
                      <UserPlus size={18} className="text-gray-400 group-hover:text-purple-400 transition-colors" />
                      <span className="group-hover:text-white transition-colors">Add account</span>
                    </button>
                    <button className="w-full flex items-center gap-3 px-6 py-3 hover:bg-white/5 transition-all text-sm font-medium group">
                      <ShieldCheck size={18} className="text-gray-400 group-hover:text-purple-400 transition-colors" />
                      <span className="group-hover:text-white transition-colors">Privacy & Safety</span>
                    </button>
                    <button 
                      onClick={() => router.push('/settings')} 
                      className="w-full flex items-center gap-3 px-6 py-3 hover:bg-white/5 transition-all text-sm font-medium group"
                    >
                      <Settings size={18} className="text-gray-400 group-hover:text-purple-400 transition-colors" />
                      <span className="group-hover:text-white transition-colors">Settings</span>
                    </button>
                    <button className="w-full flex items-center gap-3 px-6 py-3 hover:bg-white/5 transition-all text-sm font-medium group">
                      <HelpCircle size={18} className="text-gray-400 group-hover:text-purple-400 transition-colors" />
                      <span className="group-hover:text-white transition-colors">Help Center</span>
                    </button>
                  </div>

                  <button 
                    onClick={logout} 
                    className="w-full p-4 border-t border-white/10 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-bold flex items-center justify-center gap-2 backdrop-blur-sm"
                  >
                    <LogOut size={16} /> Log out @{user.username}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button 
              whileHover={{ scale: 1.02 }}
              onClick={() => setShowAccountMenu(!showAccountMenu)}
              className="w-full flex items-center gap-3 p-3 rounded-full hover:bg-white/10 transition-all backdrop-blur-sm"
            >
              <div className="relative">
                <img src={user.avatar} className="w-10 h-10 rounded-full border-2 border-purple-500/30" alt="" />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
              </div>
              <div className="hidden lg:block text-left flex-1">
                <p className="font-bold text-sm">{user.name}</p>
                <p className="text-gray-500 text-xs">@{user.username}</p>
              </div>
              <MoreHorizontal size={18} className="hidden lg:block text-gray-500" />
            </motion.button>
          </div>
        </aside>

        {/* MAIN FEED */}
        <main className="flex-1 max-w-[600px] border-r border-white/5 min-h-screen pb-24 md:pb-0">
          
          {/* Header with Tabs */}
          <div className="sticky top-0 z-40 backdrop-blur-xl bg-black/40 border-b border-white/5">
            {/* Mobile Header */}
            <header className="md:hidden sticky top-0 z-50 bg-black/60 backdrop-blur-2xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowAccountMenu(!showAccountMenu)} className="relative group">
                <img src={user.avatar} className="w-9 h-9 rounded-full border-2 border-purple-500/40 shadow-lg" alt="" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full border-2 border-black shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
              </motion.button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.5)]">
                <span className="text-xl font-black">M</span>
              </div>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => router.push('/settings')}>
                <Settings size={22} className="text-gray-400" />
              </motion.button>
            </header>

            {/* Desktop Header */}
            <div className="hidden md:block px-6 py-4">
              <h1 className="font-black text-2xl bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient">
                MANNYGRAM
              </h1>
            </div>
            
            <div className="flex">
              {['For You', 'Following'].map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase().replace(' ', '') as any)}
                  className="flex-1 py-5 hover:bg-white/5 transition-colors relative"
                >
                  <span className={`text-base font-semibold ${activeTab === tab.toLowerCase().replace(' ', '') ? 'text-white' : 'text-gray-500'}`}>
                    {tab}
                  </span>
                  {activeTab === tab.toLowerCase().replace(' ', '') && (
                    <motion.div 
                      layoutId="tab" 
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.6)]" 
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Stories Bar */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/40 border-b border-white/5 px-4 py-4 overflow-x-auto scrollbar-hide"
          >
            <div className="flex gap-3">
              {/* Your Story */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/stories')}
                className="flex-shrink-0 w-16 h-24 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex flex-col items-center justify-center hover:ring-2 hover:ring-blue-400 transition relative group"
              >
                <Plus size={24} className="text-white mb-1" />
                <span className="text-xs font-bold">Story</span>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full border-2 border-black flex items-center justify-center">
                  <Plus size={12} className="text-white" />
                </div>
              </motion.button>

              {/* Real User Stories from API */}
              {!loadingStories && stories.map((story) => (
                <motion.button
                  key={story.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push(`/stories`)}
                  className="flex-shrink-0 w-16 h-24 rounded-xl overflow-hidden relative group"
                >
                  <div className="w-full h-full bg-gradient-to-br from-purple-600/30 to-pink-600/30 flex items-center justify-center">
                    <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center ${
                      story.new ? 'border-blue-400 ring-2 ring-blue-400/50' : 'border-gray-500'
                    }`}>
                      <img src={story.avatar} className="w-full h-full rounded-full object-cover" alt={story.name} />
                    </div>
                  </div>
                  <span className="absolute bottom-1 left-1 right-1 text-xs font-bold truncate text-center text-white drop-shadow-lg">
                    {story.name}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Posts Feed - GLASSMORPHISM */}
          <div className="divide-y divide-white/5">
            {loadingPosts ? (
              <div className="flex justify-center py-16">
                <Loader2 className="animate-spin h-10 w-10 text-purple-500" />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16">
                <Sparkles className="mx-auto mb-4 text-purple-400" size={48} />
                <p className="text-lg font-medium text-gray-500">No posts yet</p>
                <p className="text-sm mt-2 text-gray-600">Be the first to share something amazing!</p>
                <button 
                  onClick={() => setShowPostModal(true)}
                  className="mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-bold hover:scale-105 transition"
                >
                  Create Post
                </button>
              </div>
            ) : (
              posts.map((post) => (
                <motion.article 
                  key={post._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 cursor-pointer transition-all relative group"
                  onClick={() => router.push(`/post/${post._id}`)}
                >
                  {/* GLASSMORPHISM EFFECT */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none backdrop-blur-sm" />
                  
                  <div className="flex gap-4 relative z-10">
                    <motion.img 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      src={post.author.avatar}
                      alt={post.author.name}
                      className="w-12 h-12 rounded-full flex-shrink-0 border-2 border-purple-500/30 shadow-lg cursor-pointer"
                      onClick={(e) => { e.stopPropagation(); router.push(`/profile/${post.author._id}`); }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold hover:underline">{post.author.name}</span>
                        {post.author.isVerified && <CheckCircle2 size={16} className="text-blue-400" />}
                        <span className="text-gray-500 text-sm">
                          · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      
                      <p className="text-gray-200 text-[15px] leading-relaxed mb-3 whitespace-pre-wrap">
                        {post.content}
                      </p>
                      
                      {post.image && (
                        <motion.img 
                          whileHover={{ scale: 1.02 }}
                          src={post.image}
                          alt="Post"
                          className="w-full rounded-2xl border border-white/10 shadow-lg mb-3"
                        />
                      )}
                      
                      <div className="flex justify-between max-w-md text-gray-500">
                        <Action 
                          Icon={MessageCircle} 
                          count={post.comments?.length || 0} 
                          onClick={(e: any) => { e.stopPropagation(); router.push(`/post/${post._id}`); }}
                        />
                        <Action Icon={Repeat2} count={0} />
                        <Action 
                          Icon={Heart} 
                          count={post.likes?.length || 0}
                          isActive={post.likes?.includes(user.id)}
                          activeColor="text-pink-500"
                          onClick={(e: any) => { e.stopPropagation(); handleLike(post._id); }}
                        />
                        <Action Icon={Share} count={0} />
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden xl:block w-[350px] p-4 space-y-4">
          <div className="sticky top-4 space-y-4">
            {/* Search - Glassmorphism */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-full px-5 py-3 flex items-center gap-3 focus-within:border-purple-500 focus-within:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all">
              <Search size={18} className="text-gray-500" />
              <input 
                className="bg-transparent outline-none text-sm w-full placeholder-gray-500" 
                placeholder="Search Mannygram" 
              />
            </div>

            {/* Trending - Glassmorphism */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[1.5rem] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <h2 className="text-xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
                ✨ Enchanting Trends
              </h2>
              <div className="space-y-1">
                {[
                  { category: 'Technology', topic: 'Mannygram 2.0', posts: '124K', heat: 'Hot' },
                  { category: 'Design', topic: 'Glassmorphism', posts: '82K', heat: 'New' },
                  { category: 'AI', topic: 'Future', posts: '2.1M', heat: 'Top' },
                ].map((trend, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ x: 4 }}
                    className="py-3 px-3 hover:bg-white/5 rounded-xl cursor-pointer transition-all group"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-xs text-gray-500">{trend.category}</p>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                        trend.heat === 'Hot' ? 'bg-orange-500/20 text-orange-400' : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {trend.heat}
                      </span>
                    </div>
                    <p className="font-bold group-hover:text-purple-400 transition-colors">{trend.topic}</p>
                    <p className="text-xs text-gray-500">{trend.posts} posts</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-black/60 backdrop-blur-2xl border-t border-white/20 flex items-center justify-around z-50 shadow-[0_-8px_32px_rgba(0,0,0,0.3)]">
        {navItems.slice(0, 5).map(item => (
          <motion.button 
            key={item.label} 
            whileTap={{ scale: 0.9 }}
            onClick={() => router.push(item.href)}
            className="relative"
          >
            <item.icon size={26} className={item.active ? 'text-white' : 'text-gray-500'} />
            {item.active && (
              <motion.div 
                layoutId="mobile-active"
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.8)]" 
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* MOBILE FAB */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowPostModal(true)}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full shadow-[0_0_40px_rgba(168,85,247,0.6)] flex items-center justify-center z-40 backdrop-blur-sm border border-white/20"
      >
        <Plus size={28} />
      </motion.button>
    </div>
  )
}

function Action({ Icon, count, onClick, isActive, activeColor = 'text-pink-500' }: any) {
  return (
    <motion.button 
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`flex items-center gap-2 transition-all group ${isActive ? activeColor : 'hover:text-white'}`}
    >
      <Icon 
        size={18} 
        className={`${isActive ? 'fill-current' : 'group-hover:scale-110'} transition-all`} 
      />
      <span className="text-xs font-bold">{count}</span>
    </motion.button>
  )
}
