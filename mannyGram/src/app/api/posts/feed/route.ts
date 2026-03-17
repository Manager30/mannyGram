import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import { getAuthUser } from '@/lib/auth'

export async function GET() {
  try {
    await connectDB()

    const posts = await Post.find()
      .populate('author', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar')
      .sort({ createdAt: -1 })
      .limit(50)

    return NextResponse.json({ posts })
  } catch (error) {
    console.error('Get feed error:', error)
    return NextResponse.json(
      { error: 'Failed to get posts' },
      { status: 500 }
    )
  }
}