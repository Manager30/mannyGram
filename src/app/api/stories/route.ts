export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ stories: [] })
    }

    const userId = (session.user as any).id || (session.user as any)._id
    await connectDB()

    // Get user's following list
    const user = await User.findById(userId).select('following')
    const following = user?.following || []

    // Get active stories from followed users + own stories
    const stories = await Story.find({
      author: { $in: [...following, userId] },
      expiresAt: { $gt: new Date() }
    })
      .populate('author', 'name username avatar isVerified')
      .sort({ createdAt: -1 })
      .lean()

    // Group by author
    const groupedStories = stories.reduce((acc: any, story: any) => {
      const authorId = story.author._id.toString()
      if (!acc[authorId]) {
        acc[authorId] = {
          user: story.author,
          stories: [],
          hasViewed: false
        }
      }
      acc[authorId].stories.push(story)
      // Check if user has viewed any story from this author
      if (story.views?.some((v: any) => v.toString() === userId.toString())) {
        acc[authorId].hasViewed = true
      }
      return acc
    }, {})

    return NextResponse.json({ 
      stories: Object.values(groupedStories) 
    })
  } catch (error: any) {
    console.error('Stories GET error:', error)
    return NextResponse.json({ stories: [] })
  }
}
