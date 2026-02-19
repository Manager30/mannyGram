import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import { getAuthUser } from '@/lib/auth'

export async function GET() {
  try {
    await connectDB()

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('author', 'name username avatar isVerified')

    return NextResponse.json({ posts })
  } catch (error) {
    console.error('Get posts error:', error)
    return NextResponse.json({ error: 'Failed to get posts' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthUser()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content, image } = await request.json()

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    await connectDB()

    const post = await Post.create({
      content: content.trim(),
      image,
      author: userId,
      likes: [],
      comments: [],
    })

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name username avatar isVerified')

    return NextResponse.json({ post: populatedPost })
  } catch (error) {
    console.error('Create post error:', error)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}