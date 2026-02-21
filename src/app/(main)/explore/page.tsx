'use client'

export const dynamic = 'force-dynamic'



import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search, Users, Loader2, CheckCircle2, ArrowRight,
  Zap, Flame, Globe, ArrowLeft, Trophy, Film, Newspaper,
  ExternalLink, RefreshCw
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'

export default function ExplorePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'trending' | 'news' | 'sports' | 'entertainment' | 'users'>('trending')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([])
  const [newsArticles, setNewsArticles] = useState<any[]>([])
  const [entArticles, setEntArticles] = useState<any[]>([])
  const [sportsScores, setSportsScores] = useState<any[]>([])
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set())
  const [globalTrends, setGlobalTrends] = useState<any[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const safeJson = async (res: Response) => {
    const ct = res.headers.get('content-type') || ''
    if (!ct.includes('application/json')) return null
    try { return await res.json() } catch { return null }
  }

  const loadGlobalTrends = useCallback(async () => {
    try {
      const res = await fetch('/api/trending/global')
      const data = await safeJson(res)
      if (data?.trends) setGlobalTrends(data.trends)
    } catch (e) { console.error('Trends error:', e) }
  }, [])

  const loadNews = useCallback(async () => {
    try {
      const res = await fetch('/api/news/feed?category=general')
      const data = await safeJson(res)
      if (data?.articles) setNewsArticles(data.articles)
    } catch (e) { console.error('News error:', e) }
  }, [])

  const loadEntertainment = useCallback(async () => {
    try {
      const res = await fetch('/api/news/feed?category=entertainment')
      const data = await safeJson(res)
      if (data?.articles) setEntArticles(data.articles)
    } catch (e) { console.error('Entertainment error:', e) }
  }, [])

  const loadSports = useCallback(async () => {
    try {
      const res = await fetch('/api/sports/scores')
      const data = await safeJson(res)
      if (data?.scores) setSportsScores(data.scores)
    } catch (e) { console.error('Sports error:', e) }
  }, [])

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/users/suggestions')
      const data = await safeJson(res)
      if (data?.users) setSuggestedUsers(data.users)
    } catch (e) { console.error('Users error:', e) }
  }, [])

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true)
      await Promise.all([
        loadGlobalTrends(),
        loadNews(),
        loadEntertainment(),
        loadSports(),
        loadUsers()
      ])
      setLoading(false)
      setLastUpdated(new Date())
    }
    loadAll()
  }, [])

  useEffect(() => {
    setLoading(true)
    const loaders: Record<string, () => Promise<void>> = {
      trending: loadGlobalTrends,
      news: loadNews,
      entertainment: loadEntertainment,
      sports: loadSports,
      users: loadUsers
    }
    loaders[activeTab]?.().finally(() => setLoading(false))
  }, [activeTab])

  const handleFollow = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' })
      const data = await safeJson(res)
      if (data?.success) {
        const updated = new Set(followingUsers)
        if (data.isFollowing) {
          updated.add(userId)
        } else {
          updated.delete(userId)
        }
        setFollowingUsers(updated)
        setSuggestedUsers(prev => prev.map(u =>
          u._id === userId
            ? { ...u, followers: Array(data.followersCount || 0).fill('') }
            : u
        ))
      }
    } catch (e) { console.error('Follow error:', e) }
  }

  const handleSearch = () => {
    if (searchQuery.trim()) router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
  }

  const tabs = [
    { id: 'trending', label: 'Trending', icon: Flame },
    { id: 'news', label: 'News', icon: Newspaper },
    { id: 'sports', label: 'Sports', icon: Trophy },
    { id: 'entertainment', label: 'Entertainment', icon: Film },
    { id: 'users', label: 'People', icon: Users },
  ]

  return (
    <div className="min-h-screen bg-[#020202] text-white pb-24">
      <div className="max-w-3xl mx-auto">

        <div className="sticky top-0 z-50 bg-[#020202]/90 backdrop-blur-2xl border-b border-white/5 p-4 md:p-6">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => router.push('/')} className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition">
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter bg-gradient-to-r from-white via-purple-400 to-pink-500 bg-clip-text text-transparent">
                EXPLORE
              </h1>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  Live Â· Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}
                </p>
              </div>
            </div>
            <button
              onClick={async () => {
                setLoading(true)
                await Promise.all([loadGlobalTrends(), loadNews(), loadEntertainment(), loadSports(), loadUsers()])
                setLastUpdated(new Date())
                setLoading(false)
              }}
              className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin text-purple-400' : 'text-gray-400'} />
            </button>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => router.push('/reels')}
            className="w-full mb-4 flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 font-black shadow-[0_0_30px_rgba(236,72,153,0.3)] transition-all"
          >
            <Film size={20} />
            <span>Watch Reels</span>
            <span className="ml-auto bg-white/20 px-2 py-0.5 rounded-full text-xs">New</span>
          </motion.button>

          <div className="relative group mb-4">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" />
            <input
              type="text"
              placeholder="Search Mannygram..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-10 pr-4 outline-none focus:border-purple-500 text-sm transition"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-wider border whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-black border-white'
                    : 'bg-white/5 text-gray-500 border-white/5 hover:border-white/20'
                }`}
              >
                <tab.icon size={12} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 md:p-6">
          {loading && (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin h-10 w-10 text-purple-500" />
            </div>
          )}

          {!loading && (
            <AnimatePresence mode="wait">

              {activeTab === 'trending' && (
                <motion.div key="trending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-white/10 rounded-2xl mb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Globe className="text-purple-400" size={18} />
                      <span className="font-black">ðŸŒ Trending Worldwide</span>
                    </div>
                    <p className="text-xs text-gray-500">Real-time topics Â· Refreshes every 5 minutes</p>
                  </div>
                  {globalTrends.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">No trends available</p>
                  ) : (
                    globalTrends.map((trend, i) => (
                      <motion.button
                        key={trend.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => trend.url ? window.open(trend.url, '_blank') : router.push(`/search?q=${encodeURIComponent(trend.topic)}`)}
                        className="w-full relative group overflow-hidden bg-[#0d0d0d] border border-white/5 rounded-2xl p-5 text-left hover:border-white/20 transition-all"
                      >
                        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${trend.color} opacity-5 blur-2xl group-hover:opacity-20 transition-opacity`} />
                        <div className="relative flex items-start gap-3">
                          <span className="text-2xl mt-0.5">{trend.icon}</span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] text-gray-600 uppercase tracking-wider">{trend.category}</span>
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                trend.heat === 'Hot' ? 'bg-orange-500/20 text-orange-400' :
                                trend.heat === 'Live' ? 'bg-red-500/20 text-red-400' :
                                trend.heat === 'New' ? 'bg-blue-500/20 text-blue-400' :
                                'bg-purple-500/20 text-purple-400'
                              }`}>{trend.heat}</span>
                            </div>
                            <h3 className="font-black text-base mb-1 group-hover:text-purple-400 transition-colors">{trend.topic}</h3>
                            {trend.description && <p className="text-xs text-gray-500 line-clamp-2">{trend.description}</p>}
                            <p className="text-xs text-gray-600 mt-1">{trend.posts} posts</p>
                          </div>
                          <ArrowRight size={14} className="text-gray-700 group-hover:text-white group-hover:translate-x-1 transition-all mt-1" />
                        </div>
                      </motion.button>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'news' && (
                <motion.div key="news" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  {newsArticles.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">Loading news...</p>
                  ) : (
                    newsArticles.map((article, i) => (
                      <motion.a
                        key={article.id}
                        href={article.url !== '#' ? article.url : undefined}
                        target={article.url !== '#' ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="block group bg-[#0d0d0d] border border-white/5 rounded-2xl overflow-hidden hover:border-white/20 transition-all cursor-pointer"
                      >
                        {article.image && (
                          <div className="aspect-video overflow-hidden">
                            <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                        )}
                        <div className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-black text-purple-400 uppercase tracking-wider">{article.source}</span>
                            <span className="text-xs text-gray-600">Â· {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</span>
                          </div>
                          <h3 className="font-black text-sm md:text-base mb-1 group-hover:text-purple-400 transition-colors line-clamp-2">{article.title}</h3>
                          <p className="text-xs text-gray-400 line-clamp-2">{article.description}</p>
                        </div>
                      </motion.a>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'sports' && (
                <motion.div key="sports" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {sportsScores.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">Loading scores...</p>
                  ) : (
                    sportsScores.map((score, i) => (
                      <motion.div
                        key={score.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-[#0d0d0d] border border-white/5 rounded-2xl p-5 hover:border-white/20 transition-all"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-xs font-black text-gray-500 uppercase tracking-wider">{score.competition}</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                            score.isLive || score.status?.includes('Live') || score.status?.includes('âš¡')
                              ? 'bg-red-500/20 text-red-400'
                              : score.status === 'Final'
                              ? 'bg-gray-500/20 text-gray-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}>
                            {score.status}
                          </span>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {score.homeLogo && <img src={score.homeLogo} className="w-7 h-7 object-contain" alt="" />}
                              <span className="font-bold">{score.homeTeam}</span>
                            </div>
                            <span className="text-3xl font-black">{score.homeScore}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {score.awayLogo && <img src={score.awayLogo} className="w-7 h-7 object-contain" alt="" />}
                              <span className="font-bold">{score.awayTeam}</span>
                            </div>
                            <span className="text-3xl font-black">{score.awayScore}</span>
                          </div>
                        </div>
                        {score.minute && (
                          <div className="mt-3 pt-3 border-t border-white/5 text-center text-xs text-gray-500 font-bold">{score.minute}</div>
                        )}
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'entertainment' && (
                <motion.div key="entertainment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  {entArticles.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">Loading entertainment...</p>
                  ) : (
                    entArticles.map((article, i) => (
                      <motion.a
                        key={article.id}
                        href={article.url !== '#' ? article.url : undefined}
                        target={article.url !== '#' ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="block group bg-gradient-to-br from-pink-500/10 to-purple-500/10 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all cursor-pointer"
                      >
                        {article.image && (
                          <div className="aspect-video overflow-hidden">
                            <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                        )}
                        <div className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Film size={14} className="text-pink-400" />
                            <span className="text-xs font-black text-pink-400 uppercase tracking-wider">{article.source}</span>
                            <span className="text-xs text-gray-600">Â· {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</span>
                          </div>
                          <h3 className="font-black text-sm md:text-base mb-1 group-hover:text-pink-400 transition-colors line-clamp-2">{article.title}</h3>
                          <p className="text-xs text-gray-400 line-clamp-2">{article.description}</p>
                        </div>
                      </motion.a>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'users' && (
                <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {suggestedUsers.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">No users found</p>
                  ) : (
                    suggestedUsers.map((user, i) => (
                      <motion.div
                        key={user._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="flex items-center gap-4 p-4 bg-white/[0.03] border border-white/5 rounded-2xl hover:bg-white/[0.05] hover:border-white/10 transition-all"
                      >
                        <button onClick={() => router.push(`/profile/${user._id}`)} className="hover:scale-110 transition-transform">
                          <img src={user.avatar} alt={user.name} className="w-14 h-14 rounded-full object-cover border-2 border-white/10" />
                        </button>
                        <div className="flex-1 min-w-0">
                          <button onClick={() => router.push(`/profile/${user._id}`)} className="flex items-center gap-1.5 hover:underline mb-0.5">
                            <span className="font-bold text-sm truncate">{user.name}</span>
                            {user.isVerified && <CheckCircle2 size={14} className="text-blue-400 flex-shrink-0" />}
                          </button>
                          <p className="text-xs text-gray-500 mb-1">@{user.username}</p>
                          <p className="text-xs text-gray-600">{user.followers?.length || 0} followers</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleFollow(user._id)}
                            className={`px-4 py-2 rounded-full text-xs font-black transition-all ${
                              followingUsers.has(user._id)
                                ? 'border border-white/20 text-gray-400 hover:text-red-400 hover:border-red-400/50'
                                : 'bg-white text-black hover:bg-gray-200'
                            }`}
                          >
                            {followingUsers.has(user._id) ? 'Following' : 'Follow'}
                          </button>
                          <button
                            onClick={() => router.push(`/messages?user=${user._id}`)}
                            className="px-4 py-2 rounded-full text-xs font-black bg-purple-600 hover:bg-purple-700 transition"
                          >
                            Message
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          )}
        </div>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}

