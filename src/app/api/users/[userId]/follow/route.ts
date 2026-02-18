import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getAuthUser } from '@/lib/auth'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const currentUserId = await getAuthUser()

    if (!currentUserId) {
      return NextResponse.json(
        { error: 'Unauthorized - Please login' },
        { status: 401 }
      )
    }

    const { userId } = await params

    if (currentUserId === userId) {
      return NextResponse.json(
        { error: 'Cannot follow yourself' },
        { status: 400 }
      )
    }

    await connectDB()

    const currentUser = await User.findById(currentUserId)
    const targetUser = await User.findById(userId)

    if (!currentUser || !targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const followingList = currentUser.following?.map((id: any) => id.toString()) || []
    const isFollowing = followingList.includes(userId)

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        (id: any) => id.toString() !== userId
      )
      targetUser.followers = targetUser.followers.filter(
        (id: any) => id.toString() !== currentUserId
      )
    } else {
      // Follow
      if (!currentUser.following) currentUser.following = []
      if (!targetUser.followers) targetUser.followers = []
      currentUser.following.push(userId)
      targetUser.followers.push(currentUserId)
    }

    await currentUser.save()
    await targetUser.save()

    return NextResponse.json({
      success: true,
      isFollowing: !isFollowing,
      followersCount: targetUser.followers.length
    })
  } catch (error: any) {
    console.error('Follow error:', error)
    return NextResponse.json(
      { error: 'Failed to follow/unfollow', details: error.message },
      { status: 500 }
    )
  }
}