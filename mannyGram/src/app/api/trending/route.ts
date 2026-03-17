import { NextResponse } from 'next/server'

export async function GET() {
  const apiKey = process.env.NEWS_API_KEY
  if (!apiKey) {
    // Return mock data if no API key is provided
    return NextResponse.json({
      articles: [
        {
          title: 'Welcome to MannyGram!',
          url: 'https://github.com/mannygram',
          urlToImage: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113',
          source: { name: 'MannyGram News' },
          publishedAt: new Date().toISOString(),
        },
        {
          title: 'The Future of Social Media is Here',
          url: 'https://github.com/mannygram',
          urlToImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e',
          source: { name: 'Tech Insider' },
          publishedAt: new Date().toISOString(),
        },
      ],
    })
  }

  try {
    const res = await fetch(
      `https://newsapi.org/v2/top-headlines?country=gb&apiKey=${apiKey}`,
      { next: { revalidate: 3600 } }
    )
    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch trending news' }, { status: 500 })
  }
}
