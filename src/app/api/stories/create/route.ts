import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import mongoose from 'mongoose'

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
    const { mediaUrl, mediaType, caption, thumbnail, duration } = body

    if (!mediaUrl) return NextResponse.json({ error: 'Media URL is required' }, { status: 400 })
    if (!mediaType || !['image', 'video'].includes(mediaType)) {
      return NextResponse.json({ error: 'Valid media type required' }, { status: 400 })
    }

    // Use collection.insertOne to bypass pre-save hooks completely
    const db = mongoose.connection.db
    const story = await db!.collection('stories').insertOne({
      userId: (currentUser as any)._id,
      mediaUrl,
      mediaType,
      caption: caption?.trim() || '',
      thumbnail: thumbnail || mediaUrl,
      duration: duration || (mediaType === 'video' ? 15 : 5),
      views: [],
      likes: [],
      replies: [],
      settings: {
        visibility: 'public',  // ✅ PUBLIC so all users can see it
        allowReplies: true,
        allowSharing: true,
        hideViewCount: false
      },
      isActive: true,
      deletedAt: null,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      analytics: { impressions: 0, reach: 0, exits: 0, replies: 0, shares: 0 },
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date()
    })

    console.log('✅ Story created:', story.insertedId)

    return NextResponse.json({
      success: true,
      story: {
        _id: story.insertedId,
        mediaUrl,
        mediaType,
        caption: caption?.trim() || '',
        createdAt: new Date()
      }
    }, { status: 201 })

  } catch (error: any) {
    console.error('❌ Error creating story:', error)
    return NextResponse.json({ error: 'Failed to create story', details: error.message }, { status: 500 })
  }
}