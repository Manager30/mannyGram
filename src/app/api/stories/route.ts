export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

/**
 * GET /api/stories
 *
 * Fetches all active stories for the current user's feed.
 * Stories are grouped by user and sorted properly.
 */
export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized - Please login' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id following').lean()
    if (!currentUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const followingUserIds = currentUser.following || []
    const userIds = [currentUser._id, ...followingUserIds]

    console.log('📱 Fetching stories for users:', { currentUserId: currentUser._id, followingCount: followingUserIds.length, totalUsers: userIds.length })

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    const stories = await Story.find({
      userId: { $in: userIds },
      isActive: true,
      expiresAt: { $gt: new Date() },
      deletedAt: null,
      createdAt: { $gte: twentyFourHoursAgo }
    })
      .populate('userId', 'username name avatar _id')
      .sort({ userId: 1, createdAt: 1 })
      .lean()

    console.log('📊 Stories found:', stories.length)
    // Group stories by userId
    const storyGroups = new Map<string, any>()

    stories.forEach((story: any) => {
      const userId = story.userId._id.toString()

      if (!storyGroups.has(userId)) {
        storyGroups.set(userId, {
          user: {
            _id: story.userId._id,
            username: story.userId.username,
            name: story.userId.name,
            avatar: story.userId.avatar
          },
          stories: [],
          hasUnviewed: false,
          latestStoryTime: story.createdAt
        })
      }

      const group = storyGroups.get(userId)
      const hasViewed = Array.isArray(story.views) && story.views.some(
        (view: any) => view?.userId?.toString() === currentUser._id.toString()
      )

      group.stories.push({
        _id: story._id,
        mediaUrl: story.mediaUrl,
        mediaType: story.mediaType,
        thumbnail: story.thumbnail,
        duration: story.duration,
        caption: story.caption,
        createdAt: story.createdAt,
        viewCount: Array.isArray(story.views) ? story.views.length : 0,
        likeCount: Array.isArray(story.likes) ? story.likes.length : 0,
        replyCount: Array.isArray(story.replies) ? story.replies.length : 0,
        hasViewed,
        isLiked: Array.isArray(story.likes) && story.likes.some((l: any) => l.toString() === currentUser._id.toString())
      })

      if (!hasViewed) {
        group.hasUnviewed = true
      }

      if (new Date(story.createdAt) > new Date(group.latestStoryTime)) {
        group.latestStoryTime = story.createdAt
      }
    })

    // Sort: own stories first, then unviewed, then recent
    const sorted = Array.from(storyGroups.values()).sort((a: any, b: any) => {
      const aIsOwn = a.user._id.toString() === currentUser._id.toString()
      const bIsOwn = b.user._id.toString() === currentUser._id.toString()

      if (aIsOwn && !bIsOwn) return -1
      if (!aIsOwn && bIsOwn) return 1

      if (a.hasUnviewed && !b.hasUnviewed) return -1
      if (!a.hasUnviewed && b.hasUnviewed) return 1

      return new Date(b.latestStoryTime).getTime() - new Date(a.latestStoryTime).getTime()
    })

    console.log('📊 Story groups:', sorted.length)

    return NextResponse.json({
      success: true,
      storyGroups: sorted,
      currentUserId: currentUser._id.toString()
    })
  } catch (error) {
    console.error('❌ Error fetching stories:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stories', success: false },
      { status: 500 }
    )
  }
}
