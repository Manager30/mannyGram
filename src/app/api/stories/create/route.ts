import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import Story from '@/lib/models/Story'
import { auth } from '@/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const userId = (session.user as any).id
    if (!userId) return NextResponse.json({ error: 'No user ID' }, { status: 401 })
    const { mediaUrl, mediaType, caption } = await req.json()
    if (!mediaUrl) return NextResponse.json({ error: 'Media URL required' }, { status: 400 })
    await connectDB()
    const story = await Story.create({
      userId,
      mediaUrl,
      mediaType: mediaType || 'image',
      caption: caption || '',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      views: [],
      likes: [],
    })
    return NextResponse.json({ success: true, story })
  } catch (error) {
    console.error('Create story error:', error)
    return NextResponse.json({ error: 'Failed to create story' }, { status: 500 })
  }
}
