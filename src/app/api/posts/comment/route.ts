import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import User from '@/lib/models/User'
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
    const { content } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 })
    }

    await connectDB()

    const user = await User.findOne({ email: session.user.email }).select('_id')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const post = await (Post as any).findOne({ _id: id })
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    post.comments.push({
      user: user._id,
      text: content.trim(),
      likes: [],
      createdAt: new Date()
    })

    await post.save()

    const updatedPost = await (Post as any).findOne({ _id: id })
      .populate('comments.user', 'name username avatar')

    return NextResponse.json({
      success: true,
      comments: updatedPost?.comments || [],
      commentCount: updatedPost?.comments?.length || 0
    })
  } catch (error: any) {
    console.error('Comment error:', error)
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 })
  }
}