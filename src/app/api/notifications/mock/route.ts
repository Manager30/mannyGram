import { NextResponse } from 'next/server'
import { startMocking, stopMocking } from '@/lib/mock-notifications'

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')

  if (action === 'start') {
    startMocking()
    return NextResponse.json({ message: 'Mocking started' })
  } else if (action === 'stop') {
    stopMocking()
    return NextResponse.json({ message: 'Mocking stopped' })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
