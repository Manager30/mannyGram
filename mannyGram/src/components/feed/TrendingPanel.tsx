'use client'
import { useState, useEffect } from 'react'
import { TrendingUp, ArrowRight, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

interface Trend {
  title: string
  url: string
  source: { name: string }
  publishedAt: string
  urlToImage?: string
}

export default function TrendingPanel() {
  const [trends, setTrends] = useState<Trend[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const res = await fetch('/api/trending')
        const data = await res.json()
        if (data.articles) {
          setTrends(data.articles.slice(0, 5))
        }
      } catch (error) {
        console.error("Failed to fetch trends", error)
      } finally {
        setLoading(false)
      }
    }
    fetchTrends()
  }, [])

  return (
    <div className="bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sticky top-4">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="text-primary" size={20} />
        <h2 className="text-lg font-black tracking-tight">What's happening</h2>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary/50" />
          </div>
        ) : (
          trends.map((trend, i) => (
            <motion.a
              key={i}
              href={trend.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="block group"
            >
              <div className="flex justify-between gap-4">
                <div className="flex-1">
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">
                    {trend.source.name} · Trending
                  </p>
                  <h3 className="text-sm font-bold text-white/90 group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                    {trend.title}
                  </h3>
                </div>
                {trend.urlToImage && (
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-white/5">
                    <img src={trend.urlToImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" alt="" />
                  </div>
                )}
              </div>
            </motion.a>
          ))
        )}
      </div>

      <Link href="/explore" className="block mt-8 text-sm font-black text-primary hover:text-primary/80 transition-colors">
        Show more
      </Link>
    </div>
  )
}
