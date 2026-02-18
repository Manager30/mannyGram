import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params
    await connectDB()
    
    const user = await User.findById(userId)
      .select('-password')
      .lean() as any

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const session = await auth()
    const currentUserId = (session?.user as any)?.id || (session?.user as any)?._id

    let isFollowing = false
    if (currentUserId && user.followers) {
      isFollowing = user.followers.some(
        (id: any) => id.toString() === currentUserId.toString()
      )
    }

    return NextResponse.json({
      user: {
        ...user,
        followersCount: user.followers?.length || 0,
        followingCount: user.following?.length || 0,
        isFollowing
      }
    })
  } catch (error: any) {
    console.error('Failed to load user:', error)
    return NextResponse.json({ error: 'Failed to load user' }, { status: 500 })
  }
}