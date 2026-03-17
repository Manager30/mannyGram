import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category') || 'general'
  try {
    const apiKey = process.env.NEWS_API_KEY
    if (apiKey) {
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 6000)
        const res = await fetch(`https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=20&apiKey=${apiKey}`, { signal: controller.signal, next: { revalidate: 300 } })
        clearTimeout(timeout)
        if (res.ok) {
          const data = await res.json()
          if (data.status === 'ok' && data.articles?.length > 0) {
            const articles = data.articles.filter((a: any) => a.title && a.title !== '[Removed]').map((article: any) => ({ id: article.url, title: article.title, description: article.description || article.title, url: article.url, image: article.urlToImage || `https://picsum.photos/seed/${Math.random().toString(36).slice(2)}/800/500`, source: article.source?.name || 'News', publishedAt: article.publishedAt, category, author: article.author }))
            return NextResponse.json({ articles })
          }
        }
      } catch (e) { console.warn('NewsAPI failed, using fallback') }
    }
    return NextResponse.json({ articles: getMockNews(category) })
  } catch (error) {
    return NextResponse.json({ articles: getMockNews(category) })
  }
}

function getMockNews(category: string) {
  const data: Record<string, any[]> = {
    general: [
      { id: 'g1', title: 'Global Leaders Convene for Emergency Economic Summit', description: 'Finance ministers from G20 nations gather in Geneva to address rising inflation and coordinate economic policy responses for 2026.', url: '#', image: 'https://picsum.photos/seed/news-g1/800/500', source: 'Reuters', publishedAt: new Date(Date.now() - 1800000).toISOString(), category: 'general' },
      { id: 'g2', title: 'United Nations Passes Historic Resolution on Digital Rights', description: 'The UN General Assembly adopts landmark resolution protecting citizens digital privacy and online freedoms across all member states.', url: '#', image: 'https://picsum.photos/seed/news-g2/800/500', source: 'BBC News', publishedAt: new Date(Date.now() - 3600000).toISOString(), category: 'general' },
      { id: 'g3', title: 'Scientists Achieve Major Nuclear Fusion Energy Breakthrough', description: 'Researchers at ITER facility announce sustained nuclear fusion reaction, marking a pivotal moment in the quest for clean unlimited energy.', url: '#', image: 'https://picsum.photos/seed/news-g3/800/500', source: 'Nature', publishedAt: new Date(Date.now() - 7200000).toISOString(), category: 'general' },
      { id: 'g4', title: 'Global Food Security Crisis Prompts Emergency International Aid', description: 'International humanitarian organisations mobilise to address growing food shortages affecting millions across three continents.', url: '#', image: 'https://picsum.photos/seed/news-g4/800/500', source: 'Al Jazeera', publishedAt: new Date(Date.now() - 10800000).toISOString(), category: 'general' }
    ],
    sports: [
      { id: 's1', title: 'Manchester City Claims Dramatic Champions League Victory', description: 'A stunning last-minute goal secures the trophy in a nail-biting final watched by 80,000 fans at Wembley Stadium.', url: '#', image: 'https://picsum.photos/seed/sport-s1/800/500', source: 'BBC Sport', publishedAt: new Date(Date.now() - 2700000).toISOString(), category: 'sports' },
      { id: 's2', title: 'NBA Finals: Lakers Take Game 7 in Overtime Thriller', description: 'LeBron James delivers a historic triple-double as the Lakers clinch the championship in extraordinary overtime fashion.', url: '#', image: 'https://picsum.photos/seed/sport-s2/800/500', source: 'ESPN', publishedAt: new Date(Date.now() - 5400000).toISOString(), category: 'sports' },
      { id: 's3', title: 'Wimbledon 2026: Shocking Upsets Rock Opening Day', description: 'Three top seeds eliminated on opening day at the All England Club as unpredictable grasscourt season gets underway.', url: '#', image: 'https://picsum.photos/seed/sport-s3/800/500', source: 'Sky Sports', publishedAt: new Date(Date.now() - 8100000).toISOString(), category: 'sports' },
      { id: 's4', title: 'Formula 1: Hamilton Returns to Victory Lane at Monaco', description: 'Lewis Hamilton dominates from pole position to claim his 104th career victory at the most glamorous race on the calendar.', url: '#', image: 'https://picsum.photos/seed/sport-s4/800/500', source: 'F1.com', publishedAt: new Date(Date.now() - 12600000).toISOString(), category: 'sports' }
    ],
    entertainment: [
      { id: 'e1', title: 'Oscars 2026: Full List of Winners From a Star-Studded Ceremony', description: 'The Academy of Motion Picture Arts and Sciences celebrates its finest achievements in an unforgettable ceremony.', url: '#', image: 'https://picsum.photos/seed/ent-e1/800/500', source: 'Variety', publishedAt: new Date(Date.now() - 3600000).toISOString(), category: 'entertainment' },
      { id: 'e2', title: 'Taylor Swift Announces Record-Breaking 200-Date World Tour', description: 'The global superstar reveals an unprecedented tour spanning six continents with tickets selling out within minutes of release.', url: '#', image: 'https://picsum.photos/seed/ent-e2/800/500', source: 'Billboard', publishedAt: new Date(Date.now() - 7200000).toISOString(), category: 'entertainment' },
      { id: 'e3', title: 'Marvel Reveals Entire Phase 6 Film Lineup at San Diego Comic-Con', description: 'Studios announce five new films and three Disney+ series in a massive Phase 6 slate continuing through 2028.', url: '#', image: 'https://picsum.photos/seed/ent-e3/800/500', source: 'Hollywood Reporter', publishedAt: new Date(Date.now() - 10800000).toISOString(), category: 'entertainment' },
      { id: 'e4', title: 'Netflix Drama Shatters All-Time Streaming Records Worldwide', description: 'The psychological thriller becomes the most watched series in Netflix history with 200 million views in its opening week.', url: '#', image: 'https://picsum.photos/seed/ent-e4/800/500', source: 'Deadline', publishedAt: new Date(Date.now() - 14400000).toISOString(), category: 'entertainment' }
    ]
  }
  return data[category] || data.general
}
