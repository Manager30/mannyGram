import { NextResponse } from 'next/server'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await params
    return NextResponse.json({ messages: [] })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
