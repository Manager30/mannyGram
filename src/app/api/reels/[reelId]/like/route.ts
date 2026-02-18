import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'

// In-memory store for demo reels likes
// Replace with Reel model once DB schema is ready
const reelLikesStore = new Map<string, Set<string>>()

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reelId: string }> }
) {
  try {
    // ✅ Next.js 15: await params before accessing properties
    const { reelId } = await params

    const userId = await getAuthUser()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!reelId) {
      return NextResponse.json({ error: 'Reel ID required' }, { status: 400 })
    }

    // Get or create likes set for this reel
    if (!reelLikesStore.has(reelId)) {
      reelLikesStore.set(reelId, new Set())
    }

    const likes = reelLikesStore.get(reelId)!
    const alreadyLiked = likes.has(userId)

    if (alreadyLiked) {
      likes.delete(userId)
    } else {
      likes.add(userId)
    }

    return NextResponse.json({
      success: true,
      liked: !alreadyLiked,
      likesCount: likes.size
    })
  } catch (error) {
    console.error('Reel like error:', error)
    return NextResponse.json({ error: 'Failed to like reel' }, { status: 500 })
  }
}