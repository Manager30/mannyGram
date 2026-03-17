import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const LEAGUES = [
  { url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard', name: 'NBA', sport: 'basketball' },
  { url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard', name: 'NFL', sport: 'football' },
  { url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard', name: 'Premier League', sport: 'soccer' },
  { url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard', name: 'La Liga', sport: 'soccer' },
]

function parseEvents(events: any[], leagueName: string) {
  if (!events?.length) return []
  return events.slice(0, 5).map((event: any) => {
    const comp = event.competitions?.[0]
    const home = comp?.competitors?.find((c: any) => c.homeAway === 'home') ?? comp?.competitors?.[0]
    const away = comp?.competitors?.find((c: any) => c.homeAway === 'away') ?? comp?.competitors?.[1]
    const statusState = event.status?.type?.state
    const isLive = statusState === 'in'
    const isFinal = statusState === 'post'

    return {
      id: event.id,
      league: leagueName,
      homeTeam: home?.team?.displayName ?? 'TBD',
      awayTeam: away?.team?.displayName ?? 'TBD',
      homeScore: isFinal || isLive ? (home?.score ?? '0') : '-',
      awayScore: isFinal || isLive ? (away?.score ?? '0') : '-',
      homeLogo: home?.team?.logo ?? null,
      awayLogo: away?.team?.logo ?? null,
      status: isLive ? 'LIVE' : isFinal ? 'Final' : (event.status?.type?.shortDetail ?? 'Scheduled'),
      clock: isLive ? (event.status?.displayClock ?? '') : '',
      period: isLive ? (event.status?.type?.shortDetail ?? '') : '',
      isLive,
      isFinal,
      venue: comp?.venue?.fullName ?? '',
    }
  })
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const leagueFilter = searchParams.get('league') 

  const leaguesToFetch = leagueFilter
    ? LEAGUES.filter(l => l.name.toLowerCase().includes(leagueFilter.toLowerCase()))
    : LEAGUES

  try {
    const results = await Promise.allSettled(
      leaguesToFetch.map(async ({ url, name }) => {
        const res = await fetch(url, { next: { revalidate: 30 } })
        if (!res.ok) {
          console.error(`ESPN ${name} fetch failed: ${res.status}`)
          return []
        }
        const data = await res.json()
        return parseEvents(data.events ?? [], name)
      })
    )

    const scores = results
      .flatMap(r => r.status === 'fulfilled' ? r.value : [])
      .sort((a: any, b: any) => {
        if (a.isLive && !b.isLive) return -1
        if (!a.isLive && b.isLive) return 1
        if (!a.isFinal && b.isFinal) return -1
        if (a.isFinal && !b.isFinal) return 1
        return 0
      })

    return NextResponse.json({ scores, updatedAt: new Date().toISOString() })
  } catch (error) {
    console.error('ESPN API error:', error)
    return NextResponse.json({ scores: [], error: String(error) })
  }
}