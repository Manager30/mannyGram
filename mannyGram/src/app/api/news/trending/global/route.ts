import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Try NewsAPI for real trends
    const apiKey = process.env.NEWS_API_KEY
    
    if (apiKey) {
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 5000)
        
        const res = await fetch(
          `https://newsapi.org/v2/top-headlines?language=en&pageSize=15&apiKey=${apiKey}`,
          { 
            signal: controller.signal,
            next: { revalidate: 300 }
          }
        )
        
        clearTimeout(timeout)

        if (res.ok) {
          const data = await res.json()
          
          if (data.articles && data.articles.length > 0) {
            const trends = data.articles
              .filter((a: any) => a.title && a.title !== '[Removed]' && a.title !== 'No title')
              .map((article: any, i: number) => ({
                id: `trend-${i}`,
                category: article.source?.name || 'News',
                topic: extractTopic(article.title),
                posts: formatVolume(Math.floor(Math.random() * 500000) + 50000),
                volume: Math.floor(Math.random() * 500000) + 50000,
                heat: ['Hot', 'Trending', 'New', 'Live'][i % 4],
                icon: ['🔥', '📰', '⚡', '🌍', '💡', '🚀', '🎯'][i % 7],
                color: ['from-red-500', 'from-blue-500', 'from-purple-500', 'from-green-500', 'from-pink-500'][i % 5],
                description: article.description?.substring(0, 120) || article.title,
                url: article.url,
                source: article.source?.name
              }))
            
            return NextResponse.json({ trends })
          }
        }
      } catch (fetchError) {
        console.warn('NewsAPI fetch failed, using fallback:', fetchError)
      }
    }

    // Always fallback to curated trends
    return NextResponse.json({ trends: getFallbackTrends() })
  } catch (error) {
    console.error('Trending API error:', error)
    return NextResponse.json({ trends: getFallbackTrends() })
  }
}

function extractTopic(title: string): string {
  if (!title) return 'Breaking News'
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'is', 'are', 'was', 'were', 'has', 'have', 'had', 'with', 'from'])
  const words = title
    .split(' ')
    .filter(word => word.length > 2 && !stopWords.has(word.toLowerCase()))
    .slice(0, 4)
    .join(' ')
  return words || title.substring(0, 40)
}

function formatVolume(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(0)}K`
  return num.toString()
}

function getFallbackTrends() {
  const now = Date.now()
  return [
    {
      id: 'f1',
      category: 'World Affairs',
      topic: 'Global Leadership Summit',
      posts: '3.2M',
      volume: 3200000,
      heat: 'Hot',
      icon: '🌍',
      color: 'from-blue-500',
      description: 'World leaders gather to address pressing global challenges and diplomatic relations',
      url: null,
      source: 'World News'
    },
    {
      id: 'f2',
      category: 'Technology',
      topic: 'AI Transforms Industries',
      posts: '2.8M',
      volume: 2800000,
      heat: 'Trending',
      icon: '🤖',
      color: 'from-purple-500',
      description: 'Artificial intelligence continues to revolutionize how businesses operate worldwide',
      url: null,
      source: 'Tech Daily'
    },
    {
      id: 'f3',
      category: 'Sports',
      topic: 'Premier League Highlights',
      posts: '2.1M',
      volume: 2100000,
      heat: 'Live',
      icon: '⚽',
      color: 'from-green-500',
      description: 'Dramatic matches across England as clubs battle for top four positions',
      url: null,
      source: 'Sports Network'
    },
    {
      id: 'f4',
      category: 'Finance',
      topic: 'Markets Hit Record High',
      posts: '1.9M',
      volume: 1900000,
      heat: 'Hot',
      icon: '📈',
      color: 'from-emerald-500',
      description: 'Global stock markets surge as investor confidence reaches new peaks',
      url: null,
      source: 'Financial Times'
    },
    {
      id: 'f5',
      category: 'Science',
      topic: 'Space Mission Discovery',
      posts: '1.5M',
      volume: 1500000,
      heat: 'New',
      icon: '🚀',
      color: 'from-indigo-500',
      description: 'Groundbreaking findings from the latest deep space exploration mission',
      url: null,
      source: 'NASA'
    },
    {
      id: 'f6',
      category: 'Entertainment',
      topic: 'Award Season 2026',
      posts: '1.3M',
      volume: 1300000,
      heat: 'Trending',
      icon: '🎬',
      color: 'from-pink-500',
      description: "Hollywood's biggest night approaches as nominees are announced",
      url: null,
      source: 'Entertainment Weekly'
    },
    {
      id: 'f7',
      category: 'Health',
      topic: 'Medical Breakthrough',
      posts: '1.1M',
      volume: 1100000,
      heat: 'Hot',
      icon: '🧬',
      color: 'from-teal-500',
      description: 'Scientists announce major advance in treatment of chronic diseases',
      url: null,
      source: 'Medical Journal'
    },
    {
      id: 'f8',
      category: 'Technology',
      topic: 'Next.js 15 Released',
      posts: '890K',
      volume: 890000,
      heat: 'New',
      icon: '⚡',
      color: 'from-yellow-500',
      description: 'The latest version brings revolutionary improvements for React developers',
      url: null,
      source: 'Dev Community'
    },
    {
      id: 'f9',
      category: 'Climate',
      topic: 'Climate Action Now',
      posts: '780K',
      volume: 780000,
      heat: 'Trending',
      icon: '🌱',
      color: 'from-green-600',
      description: 'Environmental activists push for immediate policy changes ahead of summit',
      url: null,
      source: 'Climate Watch'
    },
    {
      id: 'f10',
      category: 'Music',
      topic: 'New Album Drops',
      posts: '650K',
      volume: 650000,
      heat: 'Hot',
      icon: '🎵',
      color: 'from-red-500',
      description: 'Chart-topping artist releases surprise album to critical acclaim',
      url: null,
      source: 'Music Central'
    }
  ]
}