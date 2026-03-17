import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { getAuthUser } from '@/lib/auth'

// Simple in-memory store for reels likes (replace with DB model later)
const reelLikes = new Map<string, Set<string>>()

export async function POST(
  request: Request,
  { params }: { params: { reelId: string } }
) {
  try {
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const reelId = params.reelId

    if (!reelLikes.has(reelId)) {
      reelLikes.set(reelId, new Set())
    }

    const likes = reelLikes.get(reelId)!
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