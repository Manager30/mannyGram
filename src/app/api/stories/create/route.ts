import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id username name avatar').lean()
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()
    const { mediaUrl, mediaType, caption, thumbnail, duration, visibility, allowReplies, allowSharing } = body

    if (!mediaUrl) {
      return NextResponse.json({ error: 'Media URL is required' }, { status: 400 })
    }
    if (!mediaType || !['image', 'video'].includes(mediaType)) {
      return NextResponse.json({ error: 'Valid media type (image or video) is required' }, { status: 400 })
    }
    if (caption && caption.length > 500) {
      return NextResponse.json({ error: 'Caption cannot exceed 500 characters' }, { status: 400 })
    }

    const storyData: any = {
      userId: currentUser._id,
      mediaUrl,
      mediaType,
      caption: caption?.trim() || '',
      thumbnail: thumbnail || mediaUrl,
      duration: duration || (mediaType === 'video' ? 15 : 5),
      views: [],
      likes: [],
      replies: [],
      settings: {
        visibility: visibility || 'friends',
        allowReplies: allowReplies !== false,
        allowSharing: allowSharing !== false,
        hideViewCount: false
      },
      isActive: true,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      analytics: { impressions: 0, reach: 0, exits: 0, replies: 0, shares: 0 }
    }

    const story = await Story.create(storyData)

    console.log('✅ Story created:', { storyId: story._id, userId: currentUser._id, mediaType: story.mediaType })

    await story.populate('userId', 'username name avatar _id')

    return NextResponse.json({
      success: true,
      story: {
        _id: story._id,
        mediaUrl: story.mediaUrl,
        mediaType: story.mediaType,
        caption: story.caption,
        thumbnail: story.thumbnail,
        duration: story.duration,
        createdAt: story.createdAt,
        expiresAt: story.expiresAt,
        user: {
          _id: (story.userId as any)._id,
          username: (story.userId as any).username,
          name: (story.userId as any).name,
          avatar: (story.userId as any).avatar
        }
      },
      message: 'Story created successfully'
    }, { status: 201 })

  } catch (error: any) {
    console.error('❌ Error creating story:', error)
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ error: 'Validation error', details: errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create story', details: error.message }, { status: 500 })
  }
}
