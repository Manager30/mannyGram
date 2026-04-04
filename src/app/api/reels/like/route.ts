import { NextRequest, NextResponse } from 'next/server'

const reelLikes = new Map<string, Set<string>>()

export async function POST(req: NextRequest, { params }: { params: Promise<{ reelId: string }> }) {
  try {
    const { reelId } = await params
    const { userId } = await req.json()
    if (!reelLikes.has(reelId)) reelLikes.set(reelId, new Set())
    const likes = reelLikes.get(reelId)!
    if (likes.has(userId)) { likes.delete(userId) } else { likes.add(userId) }
    return NextResponse.json({ likes: likes.size, liked: likes.has(userId) })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
