import { NextResponse } from 'next/server'

// ESPN public APIs - no key needed
const ESPN_ENDPOINTS = [
  {
    url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard',
    league: 'NBA'
  },
  {
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard',
    league: 'NFL'
  },
  {
    url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard',
    league: 'Premier League'
  }
]

async function fetchESPN(endpoint: { url: string; league: string }) {
  try {
    const res = await fetch(endpoint.url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; Mannygram/1.0)'
      },
      next: { revalidate: 60 }
    })

    if (!res.ok) return []

    const contentType = res.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) return []

    const data = await res.json()
    const events = data?.events || []

    return events.slice(0, 4).map((event: any) => {
      const competition = event.competitions?.[0]
      const competitors = competition?.competitors || []
      const home = competitors.find((c: any) => c.homeAway === 'home') || competitors[0]
      const away = competitors.find((c: any) => c.homeAway === 'away') || competitors[1]
      const status = event.status?.type

      return {
        id: event.id,
        league: endpoint.league,
        homeTeam: {
          name: home?.team?.shortDisplayName || home?.team?.name || 'Home',
          logo: home?.team?.logo || '',
          score: home?.score || '0',
          record: home?.records?.[0]?.summary || ''
        },
        awayTeam: {
          name: away?.team?.shortDisplayName || away?.team?.name || 'Away',
          logo: away?.team?.logo || '',
          score: away?.score || '0',
          record: away?.records?.[0]?.summary || ''
        },
        status: status?.completed ? 'FINISHED' :
                status?.state === 'in' ? 'LIVE' : 'UPCOMING',
        statusText: status?.shortDetail || status?.description || 'Scheduled',
        date: event.date,
        venue: competition?.venue?.fullName || ''
      }
    })
  } catch (err) {
    console.error(`ESPN fetch failed for ${endpoint.league}:`, err)
    return []
  }
}

export async function GET() {
  try {
    const results = await Promise.allSettled(
      ESPN_ENDPOINTS.map(ep => fetchESPN(ep))
    )

    const allGames = results
      .filter(r => r.status === 'fulfilled')
      .flatMap(r => (r as PromiseFulfilledResult<any[]>).value)

    if (allGames.length > 0) {
      return NextResponse.json(
        { games: allGames, source: 'espn' },
        { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' } }
      )
    }

    // Fallback mock data
    const mockGames = [
      {
        id: '1', league: 'NBA',
        homeTeam: { name: 'Lakers', logo: '', score: '108', record: '32-18' },
        awayTeam: { name: 'Celtics', logo: '', score: '115', record: '38-12' },
        status: 'FINISHED', statusText: 'Final', date: new Date().toISOString(), venue: 'Crypto.com Arena'
      },
      {
        id: '2', league: 'NFL',
        homeTeam: { name: 'Chiefs', logo: '', score: '27', record: '14-4' },
        awayTeam: { name: 'Eagles', logo: '', score: '21', record: '13-5' },
        status: 'FINISHED', statusText: 'Final', date: new Date().toISOString(), venue: "Arrowhead Stadium"
      },
      {
        id: '3', league: 'Premier League',
        homeTeam: { name: 'Man City', logo: '', score: '3', record: '' },
        awayTeam: { name: 'Arsenal', logo: '', score: '1', record: '' },
        status: 'FINISHED', statusText: 'Final', date: new Date().toISOString(), venue: 'Etihad Stadium'
      },
      {
        id: '4', league: 'NBA',
        homeTeam: { name: 'Warriors', logo: '', score: '98', record: '25-25' },
        awayTeam: { name: 'Suns', logo: '', score: '102', record: '22-28' },
        status: 'LIVE', statusText: 'Q4 2:30', date: new Date().toISOString(), venue: 'Chase Center'
      }
    ]

    return NextResponse.json(
      { games: mockGames, source: 'mock' },
      { headers: { 'Cache-Control': 'public, s-maxage=60' } }
    )
  } catch (error: any) {
    console.error('Sports scores error:', error)
    return NextResponse.json({ games: [], error: error.message }, { status: 500 })
  }
}
