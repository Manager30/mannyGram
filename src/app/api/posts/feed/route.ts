import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User' // Ensure User schema is registered
import Post from '@/lib/models/Post'

export async function GET() {
  try {
    await connectDB()

    const posts = await Post.find()
      .populate('author', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    return NextResponse.json({ posts: posts || [] })
  } catch (error) {
    console.error('Get feed error:', error)
    return NextResponse.json(
      {
        posts: [],
        success: false,
        error: 'Unable to load posts right now. Please try again soon.',
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=30' }
      }
    )
  }
}