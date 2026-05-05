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

    const { id } = params
    await connectDB()

    const post = await Post.findOne({ _id: id })
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    const alreadyLiked = post.likes.some((like) => like.toString() === userId)
    if (alreadyLiked) {
      post.likes = post.likes.filter((like) => like.toString() !== userId)
    } else {
      post.likes.push(userId)
      
      // Create notification for post author (if not liking own post)
      if (post.author.toString() !== userId) {
        await Notification.create({
          recipient: post.author,
          sender: userId,
          type: 'like',
          post: id,
        })
      }
    }

    await post.save()

    return NextResponse.json({
      success: true,
      isLiked: !alreadyLiked,
      likeCount: post.likes.length,
    })
  } catch (error) {
    console.error('Like post error:', error)
    return NextResponse.json({ error: 'Unable to update like status' }, { status: 500 })
  }
}
