import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import User from '@/lib/models/User'
import Notification from '@/lib/models/Notification'
import { getAuthUser } from '@/lib/auth'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthUser()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { content } = await request.json()
    if (!content?.trim()) {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 })
    }

    await connectDB()

    const user = await User.findById(userId).select('_id name username avatar')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const post = await Post.findOne({ _id: id })
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    post.comments.push({
      user: user._id,
      text: content.trim(),
      likes: [],
      createdAt: new Date(),
    })

    await post.save()

    // Create notification for post author (if not commenting on own post)
    if (post.author.toString() !== userId) {
      await Notification.create({
        recipient: post.author,
        sender: userId,
        type: 'comment',
        post: id,
        comment: content.trim(),
      })
    }

    const updatedPost = await Post.findOne({ _id: id }).populate('comments.user', 'name username avatar')

    return NextResponse.json({
      success: true,
      comments: updatedPost?.comments || [],
      commentCount: updatedPost?.comments?.length || 0,
    })
  } catch (error) {
    console.error('Comment post error:', error)
    return NextResponse.json({ error: 'Unable to add comment' }, { status: 500 })
  }
}
