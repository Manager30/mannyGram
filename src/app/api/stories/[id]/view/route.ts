import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

export const dynamic = 'force-dynamic'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id').lean()
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Story ID is required' }, { status: 400 })
    }

    const story = await Story.findById(id)
    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }

    if (!story.isActive || story.deletedAt || new Date(story.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Story is no longer available' }, { status: 410 })
    }

    const isOwnStory = story.userId.toString() === currentUser._id.toString()
    if (isOwnStory) {
      return NextResponse.json({ 
        success: true, 
        viewCount: story.views?.length || 0, 
        alreadyViewed: true, 
        message: 'Own story - view not counted' 
      })
    }

    const alreadyViewed = story.views?.some((view: any) => view.userId?.toString() === currentUser._id.toString())
    if (alreadyViewed) {
      return NextResponse.json({ 
        success: true, 
        viewCount: story.views?.length || 0, 
        alreadyViewed: true, 
        message: 'Already viewed' 
      })
    }

    await story.addView(currentUser._id.toString())

    console.log('👁️ Story viewed:', { storyId: story._id, viewerId: currentUser._id, totalViews: story.views.length })

    return NextResponse.json({ 
      success: true, 
      viewCount: story.views.length, 
      alreadyViewed: false, 
      message: 'View recorded' 
    })

  } catch (error: any) {
    console.error('❌ Error marking story as viewed:', error)
    return NextResponse.json({ 
      error: 'Failed to mark story as viewed', 
      details: error.message 
    }, { status: 500 })
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id').lean()
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const story = await Story.findById(params.then(p => p.id)).populate('views.userId', 'username name avatar _id').lean()
    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }

    const isOwnStory = story.userId.toString() === currentUser._id.toString()
    if (!isOwnStory) {
      return NextResponse.json({ 
        error: 'Unauthorized - Only story owner can view viewers' 
      }, { status: 403 })
    }

    const viewers = story.views.map((view: any) => ({ 
      user: { 
        _id: view.userId._id, 
        username: view.userId.username, 
        name: view.userId.name, 
        avatar: view.userId.avatar 
      }, 
      viewedAt: view.viewedAt 
    }))

    return NextResponse.json({ success: true, viewers, viewCount: viewers.length })

  } catch (error: any) {
    console.error('❌ Error fetching story viewers:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch story viewers', 
      details: error.message 
    }, { status: 500 })
  }
}