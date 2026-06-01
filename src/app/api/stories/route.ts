import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import { auth } from '@/auth'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    await connectDB()
    const stories = await Story.find({
      expiresAt: { $gt: new Date() },
      isActive: true,
      deletedAt: null,
    })
      .populate('userId', 'name username avatar isVerified')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()
    const safeStories = (stories || []).filter((s: any) => s.userId != null)
    const grouped: Record<string, any> = {}
    for (const story of safeStories) {
      const uid = (story.userId as any)._id?.toString()
      if (!uid) continue
      if (!grouped[uid]) {
        grouped[uid] = {
          user: story.userId,
          stories: [],
          hasUnviewed: false,
          latestStoryTime: story.createdAt,
        }
      }
      grouped[uid].stories.push(story)
      if (!story.hasViewed) {
        grouped[uid].hasUnviewed = true
      }
      grouped[uid].latestStoryTime = grouped[uid].latestStoryTime || story.createdAt
    }
    const storyGroups = Object.values(grouped)
    const currentUserId = session?.user?.id || ''

    return NextResponse.json({
      success: true,
      storyGroups,
      groups: storyGroups,
      totalStories: safeStories.length,
      currentUserId,
    })
  } catch (error) {
    console.error('Stories error:', error)
    return NextResponse.json({
      success: false,
      storyGroups: [],
      groups: [],
      totalStories: 0,
      currentUserId: '',
      error: (error as Error).message || 'Failed to load stories',
    })
  }
}