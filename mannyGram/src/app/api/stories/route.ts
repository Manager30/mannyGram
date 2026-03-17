export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized - Please login' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id following').lean()
    if (!currentUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const followingUserIds = (currentUser as any).following || []
    const currentUserId = (currentUser as any)._id

    console.log('📱 Fetching stories for users:', {
      currentUserId,
      followingCount: followingUserIds.length,
    })

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    // ✅ Show: own stories + following stories + ALL public stories
    const stories = await Story.find({
      isActive: true,
      deletedAt: null,
      expiresAt: { $gt: new Date() },
      createdAt: { $gte: twentyFourHoursAgo },
      $or: [
        { userId: { $in: [currentUserId, ...followingUserIds] } },  // own + following
        { 'settings.visibility': 'public' },                        // ✅ all public stories
        { 'settings.visibility': { $exists: false } },              // legacy stories without visibility
      ]
    })
      .populate('userId', 'username name avatar _id')
      .sort({ userId: 1, createdAt: 1 })
      .lean()

    console.log('📊 Stories found:', stories.length)

    // Group by userId
    const storyGroups = new Map<string, any>()

    stories.forEach((story: any) => {
      if (!story.userId?._id) return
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
        (view: any) => view?.userId?.toString() === currentUserId.toString()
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
        isLiked: Array.isArray(story.likes) && story.likes.some(
          (l: any) => l.toString() === currentUserId.toString()
        )
      })

      if (!hasViewed) group.hasUnviewed = true
      if (new Date(story.createdAt) > new Date(group.latestStoryTime)) {
        group.latestStoryTime = story.createdAt
      }
    })

    // Sort: own first, then unviewed, then recent
    const sorted = Array.from(storyGroups.values()).sort((a: any, b: any) => {
      const aIsOwn = a.user._id.toString() === currentUserId.toString()
      const bIsOwn = b.user._id.toString() === currentUserId.toString()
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
      totalStories: stories.length,
      currentUserId: currentUserId.toString()
    })

  } catch (error) {
    console.error('❌ Error fetching stories:', error)
    return NextResponse.json({ error: 'Failed to fetch stories', success: false }, { status: 500 })
  }
}