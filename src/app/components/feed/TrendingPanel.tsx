'use client'

import { motion } from 'framer-motion'
import { TrendingUp, Search } from 'lucide-react'

const trends = [
  { category: 'Technology', tag: '#AIRevolution', posts: '142K' },
  { category: 'Sports', tag: '#ChampionsLeague', posts: '98K' },
  { category: 'Entertainment', tag: '#OscarNoms', posts: '76K' },
  { category: 'Politics', tag: '#GlobalSummit', posts: '203K' },
  { category: 'Science', tag: '#MarsLanding', posts: '315K' },
  { category: 'Business', tag: '#CryptoSurge', posts: '67K' },
]

const suggestedUsers = [
  { name: 'Tech Daily', handle: '@techdaily', initial: 'T', followers: '2.1M' },
  { name: 'World News', handle: '@worldnews', initial: 'W', followers: '5.4M' },
  { name: 'Art & Design', handle: '@artdesign', initial: 'A', followers: '890K' },
]

export default function TrendingPanel() {
  return (
    <aside className="hidden lg:block w-80 xl:w-96 shrink-0 space-y-5">
      {/* Search */}
      <div className="glass rounded-2xl p-3">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-secondary">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search MannyGram"
            className="bg-transparent text-sm outline-none text-foreground placeholder:text-muted-foreground flex-1"
            aria-label="Search MannyGram"
          />
        </div>
      </div>

      {/* Trending */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="font-display font-semibold text-foreground">Trending Now</h3>
        </div>
        <div className="space-y-4">
          {trends.map((trend, i) => (
            <motion.button
              key={trend.tag}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="w-full text-left group"
            >
              <p className="text-xs text-muted-foreground">{trend.category}</p>
              <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {trend.tag}
              </p>
              <p className="text-xs text-muted-foreground">{trend.posts} posts</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Suggested */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-display font-semibold text-foreground mb-4">Who to Follow</h3>
        <div className="space-y-4">
          {suggestedUsers.map((user) => (
            <div key={user.handle} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-foreground">
                {user.initial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.followers} followers</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-1.5 rounded-full border border-primary text-primary text-xs font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Follow
              </motion.button>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground/50 px-2">
        © 2026 MannyGram · Terms · Privacy · About
      </p>
    </aside>
  )
}