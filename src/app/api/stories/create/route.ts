import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || (session.user as any)._id
    const body = await request.json()
    const { mediaUrl, mediaType, caption } = body

    if (!mediaUrl) {
      return NextResponse.json({ error: 'Media URL required' }, { status: 400 })
    }

    await connectDB()

    const story = await Story.create({
      author: userId,
      mediaUrl,
      mediaType: mediaType || 'image',
      caption: caption || '',
      views: [],
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    })

    await story.populate('author', 'name username avatar isVerified')

    return NextResponse.json({ success: true, story })
  } catch (error: any) {
    console.error('Story create error:', error)
    return NextResponse.json({ error: 'Failed to create story' }, { status: 500 })
  }
}
