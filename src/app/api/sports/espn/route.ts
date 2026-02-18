import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sport = searchParams.get('sport') || 'football' // football, basketball, etc.
  
  try {
    // ESPN doesn't require API key for basic data
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/${sport}/scoreboard`,
      {
        next: { revalidate: 60 } // Update every minute
      }
    )

    const data = await res.json()

    if (data.events) {
      return NextResponse.json({
        scores: data.events.map((event: any) => ({
          id: event.id,
          sport: event.sport || sport,
          league: event.league?.name || 'Unknown',
          homeTeam: event.competitions[0]?.competitors[0]?.team?.displayName,
          awayTeam: event.competitions[0]?.competitors[1]?.team?.displayName,
          homeScore: parseInt(event.competitions[0]?.competitors[0]?.score || 0),
          awayScore: parseInt(event.competitions[0]?.competitors[1]?.score || 0),
          status: event.status?.type?.description || 'Scheduled',
          minute: event.status?.displayClock || '',
          competition: event.league?.name || 'Unknown',
          homeLogo: event.competitions[0]?.competitors[0]?.team?.logo,
          awayLogo: event.competitions[0]?.competitors[1]?.team?.logo
        }))
      })
    }

    return NextResponse.json({ scores: [] })
  } catch (error) {
    console.error('ESPN API error:', error)
    return NextResponse.json({ scores: [] })
  }
}