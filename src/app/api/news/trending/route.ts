import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Using News API (get free key at newsapi.org)
    const apiKey = process.env.NEWS_API_KEY || 'demo'
    
    const res = await fetch(
      `https://newsapi.org/v2/top-headlines?country=us&pageSize=10&apiKey=${apiKey}`
    )
    
    const data = await res.json()
    
    if (data.status === 'ok') {
      return NextResponse.json({ articles: data.articles })
    }
    
    // Fallback mock data
    return NextResponse.json({
      articles: [
        {
          title: 'Breaking: Major tech announcement',
          source: { name: 'TechCrunch' },
          publishedAt: new Date().toISOString(),
          url: 'https://example.com'
        }
      ]
    })
  } catch (error) {
    console.error('News fetch error:', error)
    return NextResponse.json({ articles: [] })
  }
}