import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    await connectDB()

    const user = await User.findById(userId)
      .select('-password')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      user: {
        _id: (user as any)._id?.toString(),
        name: (user as any).name,
        username: (user as any).username,
        email: (user as any).email,
        avatar: (user as any).avatar,
        bio: (user as any).bio || '',
        location: (user as any).location || '',
        website: (user as any).website || '',
        followers: (user as any).followers || [],
        following: (user as any).following || [],
        isVerified: (user as any).isVerified || false,
        createdAt: (user as any).createdAt
      }
    })
  } catch (error: any) {
    console.error('User fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user', details: error.message },
      { status: 500 }
    )
  }
}