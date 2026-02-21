import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

export const dynamic = 'force-dynamic'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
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

    const { id } = params

    // Toggle like on story
    const story = await Story.findById(id)
    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }

    if (!story.isActive || story.deletedAt || new Date(story.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Story is no longer available' }, { status: 410 })
    }

    // Check if already liked
    const wasLiked = story.hasUserLiked(currentUser._id.toString())
    await story.toggleLike(currentUser._id.toString())

    console.log('❤️ Story like toggled:', { storyId: story._id, userId: currentUser._id, action: wasLiked ? 'unliked' : 'liked', totalLikes: story.likes.length })

    return NextResponse.json({ 
      success: true,
      isLiked: !wasLiked,
      likeCount: story.likes.length,
      message: wasLiked ? 'Story unliked' : 'Story liked'
    })
  } catch (error: any) {
    console.error('❌ Error toggling story like:', error)
    return NextResponse.json(
      { error: 'Failed to toggle story like', details: error.message },
      { status: 500 }
    )
  }
}
