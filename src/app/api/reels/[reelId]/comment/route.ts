import { NextResponse } from 'next/router'
import connectDB from '@/lib/mongodb'
import Reel from '@/lib/models/Reel'
import { getAuthUser } from '@/lib/auth'

export async function POST(
  request: Request,
  { params }: { params: { reelId: string } }
) {
  try {
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { text } = await request.json()

    await connectDB()

    const reel = await Reel.findById(params.reelId)
    if (!reel) {
      return NextResponse.json({ error: 'Reel not found' }, { status: 404 })
    }

    reel.comments.push({
      user: userId,
      text,
      createdAt: new Date()
    })

    await reel.save()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Comment error:', error)
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 })
  }
}