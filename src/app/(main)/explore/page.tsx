'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search, Users, Loader2, CheckCircle2, ArrowRight,
  Zap, Flame, Globe, ArrowLeft, Trophy, Film, Newspaper,
  RefreshCw, Wifi
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { useToast } from '@/app/hooks/use-toast'

export default function ExplorePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'trending' | 'news' | 'sports' | 'entertainment' | 'users'>('trending')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([])
  const [newsArticles, setNewsArticles] = useState<any[]>([])
  const [entArticles, setEntArticles] = useState<any[]>([])
  const [sportsScores, setSportsScores] = useState<any[]>([])
  const [globalTrends, setGlobalTrends] = useState<any[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const [sportsLastUpdated, setSportsLastUpdated] = useState<string>('')
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set())
  const [selectedArticle, setSelectedArticle] = useState<any>(null)
  const [articleModalOpen, setArticleModalOpen] = useState(false)

  const safeJson = async (res: Response) => {
    try { return await res.json() } catch { return null }
  }

  const loadGlobalTrends = useCallback(async () => {
    try {
      const res = await fetch('/api/trending/global')
      const data = await safeJson(res)
      if (data?.trends) setGlobalTrends(data.trends)
    } catch {}
  }, [])

  const loadNews = useCallback(async () => {
    try {
      const res = await fetch('/api/news/feed?category=general')
      const data = await safeJson(res)
      if (data?.articles) setNewsArticles(data.articles)
    } catch {}
  }, [])

  const loadEntertainment = useCallback(async () => {
    try {
      const res = await fetch('/api/news/feed?category=entertainment')
      const data = await safeJson(res)
      if (data?.articles) setEntArticles(data.articles)
    } catch {}
  }, [])

  const loadSports = useCallback(async () => {
    try {
      // Use the ESPN route with all sports
      const res = await fetch('/api/sports/espn?sport=all')
      const data = await safeJson(res)
      if (data?.scores) {
        setSportsScores(data.scores)
        setSportsLastUpdated(data.updatedAt || '')
      }
    } catch {}
  }, [])

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/users/suggestions')
      const data = await safeJson(res)
      if (data?.users) setSuggestedUsers(data.users)
    } catch {}
  }, [])

  const loadAll = useCallback(async () => {
    setLoading(true)
    await Promise.all([loadGlobalTrends(), loadNews(), loadEntertainment(), loadSports(), loadUsers()])
    setLoading(false)
    setLastUpdated(new Date())
  }, [loadGlobalTrends, loadNews, loadEntertainment, loadSports, loadUsers])

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadAll])

  // Auto-refresh sports every 60s when on sports tab
  useEffect(() => {
    if (activeTab !== 'sports') return
    const interval = setInterval(loadSports, 60000)
    return () => clearInterval(interval)
  }, [activeTab, loadSports])

  const loadActiveTab = useCallback(async () => {
    setLoading(true)
    const loaders: Record<string, () => Promise<void>> = {
      trending: loadGlobalTrends,
      news: loadNews,
      entertainment: loadEntertainment,
      sports: loadSports,
      users: loadUsers
    }
    await loaders[activeTab]?.()
    setLoading(false)
  }, [activeTab, loadGlobalTrends, loadNews, loadEntertainment, loadSports, loadUsers])

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadActiveTab()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadActiveTab])

  const { toast } = useToast()

  const handleFollow = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' })
      const data = await safeJson(res)
      if (data?.following !== undefined) {
        const updated = new Set(followingUsers)
        if (data.following) {
          updated.add(userId)
          toast({
            title: 'Followed',
            description: 'You are now following this creator.',
          })
        } else {
          updated.delete(userId)
          toast({
            title: 'Unfollowed',
            description: 'You have stopped following this creator.',
          })
        }
        setFollowingUsers(updated)
      } else {
        toast({
          title: 'Follow failed',
          description: 'Could not update follow status. Please try again.',
        })
      }
    } catch (error) {
      console.error('Follow failed:', error)
      toast({
        title: 'Unable to follow',
        description: 'Please try again in a moment.',
      })
    }
  }

  const openArticle = (article: any) => {
    setSelectedArticle(article)
    setArticleModalOpen(true)
  }

  const closeArticle = () => {
    setSelectedArticle(null)
    setArticleModalOpen(false)
  }

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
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

        {/* ── STICKY HEADER ── */}
        <div className="sticky top-0 z-50 bg-[#020202]/90 backdrop-blur-2xl border-b border-white/5 p-4 md:p-6">
          <div className="flex items-center gap-4 mb-4">
            {/* ✅ BACK BUTTON */}
            <button
              onClick={() => router.back()}
              className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter bg-gradient-to-r from-white via-purple-400 to-pink-500 bg-clip-text text-transparent">
                EXPLORE
              </h1>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  Live · Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}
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
              className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition active:scale-95"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin text-purple-400' : 'text-gray-400'} />
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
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

          {/* Tabs */}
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

              {/* TRENDING */}
              {activeTab === 'trending' && (
                <motion.div key="trending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {globalTrends.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">No trends available</p>
                  ) : (
                    globalTrends.map((trend, i) => (
                      <motion.button
                        key={trend.id}
                        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => openArticle(trend)}
                        className="w-full relative group overflow-hidden bg-[#0d0d0d] border border-white/5 rounded-2xl p-5 text-left hover:border-white/20 transition-all"
                      >
                        <div className="flex items-start gap-3">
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

              {/* NEWS */}
              {activeTab === 'news' && (
                <motion.div key="news" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  {newsArticles.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">Loading news...</p>
                  ) : (
                    newsArticles.map((article, i) => (
                      <motion.div key={article.id}
                        onClick={() => openArticle(article)}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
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
                            <span className="text-xs text-gray-600">· {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</span>
                          </div>
                          <h3 className="font-black text-sm md:text-base mb-1 group-hover:text-purple-400 transition-colors line-clamp-2">{article.title}</h3>
                          <p className="text-xs text-gray-400 line-clamp-2">{article.description}</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}

              {/* ✅ SPORTS — Real ESPN Live Scores */}
              {activeTab === 'sports' && (
                <motion.div key="sports" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {/* Live indicator */}
                  <div className="flex items-center justify-between px-1 mb-2">
                    <div className="flex items-center gap-2">
                      <Wifi size={14} className="text-green-400" />
                      <span className="text-xs font-bold text-green-400">ESPN Live Scores</span>
                    </div>
                    <button onClick={loadSports} className="text-[10px] text-gray-500 hover:text-white flex items-center gap-1">
                      <RefreshCw size={10} /> Refresh
                    </button>
                  </div>

                  {sportsScores.length === 0 ? (
                    <div className="text-center py-16 flex flex-col items-center gap-3">
                      <Trophy size={40} className="text-gray-700" />
                      <p className="text-gray-500 font-semibold">No live scores right now</p>
                      <p className="text-gray-600 text-xs">Check back when games are in progress</p>
                    </div>
                  ) : (
                    <>
                      {/* Group by league */}
                      {['NBA', 'NFL', 'Premier League'].map(league => {
                        const games = sportsScores.filter(s => s.league === league)
                        if (!games.length) return null
                        return (
                          <div key={league}>
                            <div className="flex items-center gap-2 mb-2 px-1">
                              <span className="text-xs font-black text-gray-500 uppercase tracking-widest">{league}</span>
                              <div className="flex-1 h-px bg-white/5" />
                            </div>
                            <div className="space-y-2">
                              {games.map((score, i) => (
                                <motion.div
                                  key={score.id}
                                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: i * 0.04 }}
                                  className="bg-[#0d0d0d] border border-white/5 rounded-2xl p-4 hover:border-white/15 transition-all"
                                >
                                  {/* Status badge */}
                                  <div className="flex items-center justify-between mb-3">
                                    <span className="text-[10px] text-gray-600 uppercase tracking-wider">{score.venue || score.competition}</span>
                                    <div className="flex items-center gap-1.5">
                                      {score.isLive && (
                                        <span className="flex h-1.5 w-1.5">
                                          <span className="animate-ping absolute inline-flex h-1.5 w-1.5 rounded-full bg-red-400 opacity-75" />
                                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
                                        </span>
                                      )}
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                        score.isLive ? 'bg-red-500/20 text-red-400' :
                                        score.isFinal ? 'bg-gray-500/20 text-gray-400' :
                                        'bg-blue-500/20 text-blue-400'
                                      }`}>
                                        {score.isLive && score.clock ? score.clock : score.status}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Teams */}
                                  <div className="space-y-2.5">
                                    {[
                                      { team: score.homeTeam, logo: score.homeLogo, score: score.homeScore },
                                      { team: score.awayTeam, logo: score.awayLogo, score: score.awayScore }
                                    ].map(({ team, logo, score: s }, idx) => (
                                      <div key={idx} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                          {logo ? (
                                            <img src={logo} alt={team} className="w-8 h-8 object-contain" />
                                          ) : (
                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-black">
                                              {team?.[0]}
                                            </div>
                                          )}
                                          <span className="font-bold text-sm">{team}</span>
                                        </div>
                                        <span className={`text-2xl font-black tabular-nums ${s === '-' ? 'text-gray-600' : ''}`}>
                                          {s}
                                        </span>
                                      </div>
                                    ))}
                                  </div>

                                  {score.isLive && score.period && (
                                    <div className="mt-2 pt-2 border-t border-white/5 text-center text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                                      {score.period}
                                    </div>
                                  )}
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </>
                  )}
                </motion.div>
              )}

              {/* ENTERTAINMENT */}
              {activeTab === 'entertainment' && (
                <motion.div key="entertainment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  {entArticles.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">Loading entertainment...</p>
                  ) : (
                    entArticles.map((article, i) => (
                      <motion.div key={article.id}
                        onClick={() => openArticle(article)}
                        initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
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
                            <span className="text-xs text-gray-600">· {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</span>
                          </div>
                          <h3 className="font-black text-sm md:text-base mb-1 group-hover:text-pink-400 transition-colors line-clamp-2">{article.title}</h3>
                          <p className="text-xs text-gray-400 line-clamp-2">{article.description}</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}

              {/* USERS */}
              {activeTab === 'users' && (
                <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {suggestedUsers.length === 0 ? (
                    <p className="text-center py-10 text-gray-500">No users found</p>
                  ) : (
                    suggestedUsers.map((user, i) => (
                      <motion.div key={user._id}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="flex items-center gap-4 p-4 bg-white/[0.03] border border-white/5 rounded-2xl hover:bg-white/[0.05] hover:border-white/10 transition-all"
                      >
                        <button onClick={() => router.push(`/profile/${user._id}`)} className="hover:scale-110 transition-transform flex-shrink-0">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-14 h-14 rounded-full object-cover border-2 border-white/10" />
                          ) : (
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-black text-lg">
                              {user.name?.[0]?.toUpperCase()}
                            </div>
                          )}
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

      {/* Article Modal */}
      <AnimatePresence>
        {articleModalOpen && selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={closeArticle}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0d0d0d] border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <button onClick={closeArticle} className="p-2 hover:bg-white/5 rounded-full transition">
                    <ArrowLeft size={20} />
                  </button>
                  <div>
                    <h2 className="font-black text-lg">{selectedArticle.source || selectedArticle.category || 'Preview'}</h2>
                    {selectedArticle.publishedAt ? (
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(selectedArticle.publishedAt), { addSuffix: true })}
                      </p>
                    ) : null}
                  </div>
                </div>
                <button
                  onClick={() => selectedArticle.url && window.open(selectedArticle.url, '_blank')}
                  disabled={!selectedArticle.url}
                  className={`px-4 py-2 text-white text-sm font-bold rounded-full transition ${selectedArticle.url ? 'bg-purple-500 hover:bg-purple-600' : 'bg-white/10 text-gray-500 cursor-not-allowed'}`}
                >
                  Read Full Article
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-4 overflow-y-auto max-h-[calc(90vh-120px)]">
                {selectedArticle.image && (
                  <div className="aspect-video overflow-hidden rounded-xl mb-4">
                    <img src={selectedArticle.image} alt={selectedArticle.title || selectedArticle.topic} className="w-full h-full object-cover" />
                  </div>
                )}
                <h1 className="font-black text-xl md:text-2xl mb-4 text-white">{selectedArticle.title || selectedArticle.topic}</h1>
                <p className="text-gray-300 leading-relaxed">{selectedArticle.description || selectedArticle.content || 'No preview available.'}</p>
                {selectedArticle.content && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-gray-400 text-sm leading-relaxed">{selectedArticle.content}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}