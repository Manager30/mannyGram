'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Home, Search, Bell, Mail, User, Settings, 
  MessageCircle, Repeat2, Heart, Share, CheckCircle2, 
  Plus, X, MoreHorizontal, Loader2, LogOut, 
  UserPlus, ShieldCheck, HelpCircle, Sparkles, Film
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import InstagramStories from '@/components/InstagramStories'
import PostCard from '@/components/feed/PostCard'

export default function HomePage() {
  const { user, loading, logout } = useAuth()
  const { status: sessionStatus } = useSession()
  const router = useRouter()
  
  const [posts, setPosts] = useState<any[]>([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [activeTab, setActiveTab] = useState<'forYou' | 'following'>('forYou')
  const [notifications, setNotifications] = useState<{id: number, text: string}[]>([])
  const [postContent, setPostContent] = useState('')
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [showPostModal, setShowPostModal] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [postError, setPostError] = useState('')
  const [quoteSource, setQuoteSource] = useState<any | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const maxChars = 280

  const resetPostForm = () => {
    setPostContent('')
    setSelectedFile(null)
    setPreviewImage('')
    setPostError('')
    setUploadingImage(false)
    setQuoteSource(null)
  }

  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage)
      }
    }
  }, [previewImage])

  useEffect(() => {
    // Check NextAuth session status first (more reliable than waiting for user)
    if (sessionStatus === 'unauthenticated') {
      console.log('Unauthenticated, redirecting to login')
      router.push('/login')
    }
  }, [sessionStatus, router])

  useEffect(() => {
    if (user) {
      loadPosts()
    }
  }, [user])

  const loadPosts = async () => {
    try {
      setLoadingPosts(true)
      const res = await fetch('/api/posts/feed')
      if (!res.ok) {
        console.error('Failed to fetch posts:', res.status)
        setPosts([])
        return
      }
      const data = await res.json()
      setPosts((data?.posts || []).filter((p: any) => p?.author != null))
    } catch (error) {
      console.error('Failed to load posts:', error)
      setPosts([])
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

    setPostError('')
    setUploadingImage(true)

    try {
      let imageUrl: string | undefined

      if (selectedFile) {
        const uploadForm = new FormData()
        uploadForm.append('file', selectedFile)
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: uploadForm
        })
        const uploadData = await uploadRes.json()
        if (!uploadRes.ok) {
          setPostError(uploadData.error || 'Image upload failed')
          return
        }
        imageUrl = uploadData.url
      }

      const res = await fetch('/api/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: postContent.trim(),
          image: imageUrl,
          quotePostId: quoteSource?._id,
        })
      })

      if (res.ok) {
        setPostContent('')
        setSelectedFile(null)
        setPreviewImage('')
        setQuoteSource(null)
        setShowPostModal(false)
        addNotification(quoteSource ? 'Quoted post successfully!' : 'Post published! 🚀')
        loadPosts()
      } else {
        const data = await res.json()
        setPostError(data.error || 'Failed to create post')
      }
    } catch (error) {
      console.error('Create post error:', error)
      setPostError('Failed to create post')
    } finally {
      setUploadingImage(false)
    }
  }

  const handlePostCardLikeToggle = (postId: string, newLiked: boolean, newCount: number) => {
    setPosts(prevPosts => prevPosts.map(post => {
      if (post._id !== postId) return post
      const likes = newLiked
        ? Array.from(new Set([...(post.likes || []), user?.id]))
        : (post.likes || []).filter((id: string) => id !== user?.id)
      return { ...post, likes, likeCount: newCount }
    }))
  }

  const handleQuote = (post: any) => {
    setQuoteSource(post)
    setShowPostModal(true)
    setPostContent('')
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
            onClick={() => { resetPostForm(); setShowPostModal(false) }}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#111] w-full max-w-lg rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black">{quoteSource ? 'Quote Post' : 'Create Post'}</h2>
                  <p className="text-sm text-gray-400">
                    {quoteSource ? 'Add your thoughts before sharing the quoted post.' : 'Post a beautiful update with photos from your gallery or camera.'}
                  </p>
                </div>
                <button onClick={() => { resetPostForm(); setShowPostModal(false) }} className="p-2 hover:bg-white/5 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6">
                <div className="flex gap-4">
                  <img src={user.avatar} className="w-12 h-12 rounded-full border border-white/10 shadow-lg" />
                  <textarea
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="What’s happening?"
                    className="flex-1 bg-transparent text-xl outline-none resize-none placeholder-gray-600 min-h-[150px]"
                    autoFocus
                  />
                </div>

                {quoteSource && (
                  <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-white">{quoteSource.author.name}</p>
                        <p className="text-xs text-gray-400">@{quoteSource.author.username}</p>
                      </div>
                      <button
                        onClick={() => setQuoteSource(null)}
                        className="text-gray-400 hover:text-white"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <p className="mt-3 text-sm text-gray-200 whitespace-pre-wrap">{quoteSource.content}</p>
                    {quoteSource.image && (
                      <img
                        src={quoteSource.image}
                        alt="Quoted preview"
                        className="mt-3 w-full rounded-2xl object-cover"
                      />
                    )}
                  </div>
                )}

                {previewImage && (
                  <div className="relative mt-5 rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.35)]">
                    <img src={previewImage} alt="Preview" className="w-full h-[320px] object-cover" />
                    <button
                      onClick={() => { setSelectedFile(null); setPreviewImage('') }}
                      className="absolute top-3 right-3 bg-black/70 p-2 rounded-full hover:bg-black/90 transition"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}

                {postError && <p className="mt-4 text-sm text-red-400">{postError}</p>}
              </div>
              <div className="px-6 pb-6 flex flex-col gap-4">
                <div className="flex flex-col md:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
                  >
                    <span>Upload from Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-gradient-to-r from-blue-500 to-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <span>Open Camera</span>
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className={`text-xs uppercase tracking-[0.3em] ${postContent.length > maxChars ? 'text-rose-400' : 'text-gray-500'}`}>
                    {Math.max(0, maxChars - postContent.length)} characters remaining
                  </span>
                  <button
                    onClick={handlePost}
                    disabled={!postContent.trim() || uploadingImage || postContent.length > maxChars}
                    className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-[0_20px_80px_rgba(168,85,247,0.35)] transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadingImage ? 'Posting…' : 'Post'}
                  </button>
                </div>
              </div>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setSelectedFile(file)
                  setPreviewImage(URL.createObjectURL(file))
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setSelectedFile(file)
                  setPreviewImage(URL.createObjectURL(file))
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1300px] mx-auto flex relative z-10">
        
        {/* ========== SIDEBAR ========== */}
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
          {/* ✅ INSTAGRAM STORIES COMPONENT - WORKING! */}
          <InstagramStories />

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
                <PostCard
                  key={post._id}
                  id={post._id}
                  author={post?.author?.name}
                  handle={post?.author?.username}
                  content={post.content}
                  timestamp={post.createdAt}
                  image={post.image}
                  images={post.images}
                  avatar={post?.author?.avatar}
                  likes={post.likes?.length || 0}
                  comments={post.comments?.length || 0}
                  reposts={0}
                  verified={post?.author?.isVerified}
                  isLiked={post.likes?.includes(user.id)}
                  quotedPost={post.quotedPost}
                  onLikeToggle={handlePostCardLikeToggle}
                  onQuote={() => handleQuote(post)}
                />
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