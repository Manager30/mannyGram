import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import Notification from '@/lib/models/Notification'
import { getAuthUser } from '@/lib/auth'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { text } = await request.json()

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'Comment cannot be empty' }, { status: 400 })
    }

    await connectDB()

    const post = await Post.findById(params.id)

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    // Add comment
    post.comments.push({
      user: userId,
      text: text.trim(),
      createdAt: new Date()
    })

    await post.save()

    // Create notification (don't notify yourself)
    if (post.author.toString() !== userId) {
      await Notification.create({
        recipient: post.author,
        sender: userId,
        type: 'comment',
        post: post._id,
        comment: text.trim()
      })
    }

    // Get updated post with populated comments
    const updatedPost = await Post.findById(params.id)
      .populate('comments.user', 'name username avatar')

    return NextResponse.json({
      success: true,
      comments: updatedPost.comments
    })
  } catch (error) {
    console.error('Comment error:', error)
    return NextResponse.json(
      { error: 'Failed to add comment' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()

    const post = await Post.findById(params.id)
      .populate('comments.user', 'name username avatar')

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    return NextResponse.json({ comments: post.comments })
  } catch (error) {
    console.error('Get comments error:', error)
    return NextResponse.json(
      { error: 'Failed to get comments' },
      { status: 500 }
    )
  }
}