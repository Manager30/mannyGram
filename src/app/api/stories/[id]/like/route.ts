import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import connectDB from '@/lib/mongodb'
import { auth } from '@/auth'

// Import models to ensure schema registration
import User from '@/lib/models/User'
import Story from '@/lib/models/Story'
import Notification from '@/lib/models/Notification'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      console.error('❌ Story like: No session user email')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id').lean()
    if (!currentUser) {
      console.error('❌ Story like: User not found by email:', session.user.email)
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Story ID is required' }, { status: 400 })
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.error('❌ Story like: Invalid story ID format:', id)
      return NextResponse.json({ error: 'Invalid story ID' }, { status: 400 })
    }

    console.log('❤️ Attempting to like story - userId:', currentUser._id, 'storyId:', id)

    const story = await Story.findById(id)
    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }

    const userId = currentUser._id.toString()
    const likesList = (story.likes || []).map((like: any) => like.toString())
    const liked = likesList.includes(userId)

    if (liked) {
      story.likes = likesList.filter((likeId: string) => likeId !== userId).map((id: string) => mongoose.Types.ObjectId.createFromHexString(id))
    } else {
      story.likes.push(new mongoose.Types.ObjectId(userId))
    }

    await story.save()

    // Send notification to story owner if not own story
    if (story.userId.toString() !== userId && !liked) {
      await Notification.create({
        recipient: story.userId,
        sender: currentUser._id,
        type: 'story_like',
        story: story._id
      })
    }

    return NextResponse.json({
      success: true,
      liked: !liked,
      isLiked: !liked,
      likeCount: story.likes.length,
    })
  } catch (error: any) {
    console.error('❌ Error liking story:', error?.message || error, 'Stack:', error?.stack)
    return NextResponse.json({ error: 'Server error', details: error?.message }, { status: 500 })
  }
}
