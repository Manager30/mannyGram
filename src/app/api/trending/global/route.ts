import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const apiKey = process.env.NEWS_API_KEY
    if (apiKey) {
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 5000)
        const res = await fetch(`https://newsapi.org/v2/top-headlines?language=en&pageSize=15&apiKey=${apiKey}`, { signal: controller.signal, next: { revalidate: 300 } })
        clearTimeout(timeout)
        if (res.ok) {
          const data = await res.json()
          if (data.articles?.length > 0) {
            const trends = data.articles.filter((a: any) => a.title && a.title !== '[Removed]').map((article: any, i: number) => ({ id: `t-${i}`, category: article.source?.name || 'News', topic: article.title.split(' ').slice(0, 6).join(' '), posts: `${Math.floor(Math.random() * 900 + 100)}K`, volume: Math.floor(Math.random() * 900000 + 100000), heat: ['Hot','Trending','New','Live'][i % 4], icon: ['🔥','📰','⚡','🌍','💡','🚀','🎯','💫'][i % 8], color: ['from-red-500','from-blue-500','from-purple-500','from-green-500','from-pink-500'][i % 5], description: article.description?.substring(0, 120) || article.title, url: article.url }))
            return NextResponse.json({ trends })
          }
        }
      } catch (e) { console.warn('NewsAPI failed, using fallback') }
    }
    return NextResponse.json({ trends: getFallback() })
  } catch (error) {
    return NextResponse.json({ trends: getFallback() })
  }
}

function getFallback() {
  return [
    { id: '1', category: 'World Affairs', topic: 'Global Leadership Summit 2026', posts: '3.2M', volume: 3200000, heat: 'Hot', icon: '🌍', color: 'from-blue-500', description: 'World leaders gather to address pressing global challenges and diplomatic relations', url: null },
    { id: '2', category: 'Technology', topic: 'AI Transforms Industries Worldwide', posts: '2.8M', volume: 2800000, heat: 'Trending', icon: '🤖', color: 'from-purple-500', description: 'Artificial intelligence continues to revolutionise how businesses operate globally', url: null },
    { id: '3', category: 'Sports', topic: 'Premier League Matchday Highlights', posts: '2.1M', volume: 2100000, heat: 'Live', icon: '⚽', color: 'from-green-500', description: 'Dramatic matches across England as clubs battle for top four positions', url: null },
    { id: '4', category: 'Finance', topic: 'Global Markets Hit Record High', posts: '1.9M', volume: 1900000, heat: 'Hot', icon: '📈', color: 'from-emerald-500', description: 'Global stock markets surge as investor confidence reaches new peaks', url: null },
    { id: '5', category: 'Science', topic: 'Mars Mission New Discovery', posts: '1.5M', volume: 1500000, heat: 'New', icon: '🚀', color: 'from-indigo-500', description: 'Groundbreaking findings from the latest deep space exploration mission', url: null },
    { id: '6', category: 'Entertainment', topic: 'Award Season 2026 Winners', posts: '1.3M', volume: 1300000, heat: 'Trending', icon: '🎬', color: 'from-pink-500', description: "Hollywood's biggest night approaches as nominees are announced worldwide", url: null },
    { id: '7', category: 'Health', topic: 'Medical Breakthrough Announced', posts: '1.1M', volume: 1100000, heat: 'Hot', icon: '🧬', color: 'from-teal-500', description: 'Scientists announce major advance in treatment of chronic diseases', url: null },
    { id: '8', category: 'Climate', topic: 'Climate Emergency Action', posts: '980K', volume: 980000, heat: 'Trending', icon: '🌱', color: 'from-green-600', description: 'Environmental activists push for immediate policy changes globally', url: null },
    { id: '9', category: 'Music', topic: 'Surprise Album Drops Tonight', posts: '850K', volume: 850000, heat: 'Hot', icon: '🎵', color: 'from-red-500', description: 'Chart-topping artist releases surprise album to critical acclaim worldwide', url: null },
    { id: '10', category: 'Technology', topic: 'Next.js 15 Game Changer', posts: '650K', volume: 650000, heat: 'New', icon: '⚡', color: 'from-yellow-500', description: 'Revolutionary features for React developers released today', url: null }
  ]
}
