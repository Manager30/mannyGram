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

    await connectDB()

    const post = await Post.findById(params.id)

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    const hasLiked = post.likes.includes(userId)

    if (hasLiked) {
      // Unlike
      post.likes = post.likes.filter((id: any) => id.toString() !== userId)
      
      // Delete notification
      await Notification.deleteOne({
        recipient: post.author,
        sender: userId,
        post: post._id,
        type: 'like'
      })
    } else {
      // Like
      post.likes.push(userId)
      
      // Create notification (don't notify yourself)
      if (post.author.toString() !== userId) {
        await Notification.create({
          recipient: post.author,
          sender: userId,
          type: 'like',
          post: post._id
        })
      }
    }

    await post.save()

    return NextResponse.json({
      success: true,
      liked: !hasLiked,
      likesCount: post.likes.length
    })
  } catch (error) {
    console.error('Like error:', error)
    return NextResponse.json(
      { error: 'Failed to like post' },
      { status: 500 }
    )
  }
}