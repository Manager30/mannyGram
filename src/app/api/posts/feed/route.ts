import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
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
    const safePosts = (posts || []).filter((p: any) => p.author != null)
    return NextResponse.json({ posts: safePosts })
  } catch (error) {
    console.error('Feed error:', error)
    return NextResponse.json({ posts: [] })
  }
}