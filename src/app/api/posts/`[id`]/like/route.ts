import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import { auth } from '@/auth'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    await connectDB()

    const post = await Post.findById(id)
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    // Find user ID from session email
    const User = (await import('@/lib/models/User')).default
    const user = await User.findOne({ email: session.user.email }).select('_id')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const userId = user._id.toString()
    const likeIndex = post.likes.findIndex((id: any) => id.toString() === userId)
    const isLiked = likeIndex === -1

    if (isLiked) {
      post.likes.push(user._id)
    } else {
      post.likes.splice(likeIndex, 1)
    }

    await post.save()

    return NextResponse.json({
      success: true,
      isLiked,
      likeCount: post.likes.length
    })
  } catch (error: any) {
    console.error('Like error:', error)
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 })
  }
}