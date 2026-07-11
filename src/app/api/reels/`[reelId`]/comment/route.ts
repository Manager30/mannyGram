import User from '@/lib/models/User'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Reel from '@/lib/models/Reel'
import { getAuthUser } from '@/lib/auth'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reelId: string }> }
) {
  try {
    const { reelId } = await params
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content } = await request.json()
    
    if (!content?.trim()) {
      return NextResponse.json({ error: 'Comment cannot be empty' }, { status: 400 })
    }

    await connectDB()

    const reel = await Reel.findById(reelId)
    
    if (!reel) {
      return NextResponse.json({ error: 'Reel not found' }, { status: 404 })
    }

    const comment = {
      user: userId,
      content: content.trim(),
      createdAt: new Date()
    }

    reel.comments = reel.comments || []
    reel.comments.push(comment)
    await reel.save()

    return NextResponse.json({
      success: true,
      comment,
      commentsCount: reel.comments.length
    })
  } catch (error) {
    console.error('Add reel comment error:', error)
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 })
  }
}