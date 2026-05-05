import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import { getAuthUser } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const userId = await getAuthUser()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content, image, images, quotePostId } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    await connectDB()

    let quotedPost = null
    if (quotePostId) {
      const origin = await (Post as any).findOne({ _id: quotePostId }).populate('author', 'name username avatar isVerified')
      if (!origin) {
        return NextResponse.json({ error: 'Quoted post not found' }, { status: 404 })
      }

      quotedPost = {
        originalPostId: origin._id,
        authorName: origin.author?.name,
        authorUsername: origin.author?.username,
        authorAvatar: origin.author?.avatar,
        authorVerified: origin.author?.isVerified,
        content: origin.content,
        image: origin.image || (origin.images?.[0] ?? null),
        createdAt: origin.createdAt,
      }
    }

    const imageUrl = images && images.length > 0 ? images[0] : image

    const post = await Post.create({
      content: content.trim(),
      author: userId,
      image: imageUrl || null,
      images: images && images.length > 0 ? images : imageUrl ? [imageUrl] : [],
      quotedPost,
      likes: [],
      comments: [],
      createdAt: new Date()
    })

    const populatedPost = await (Post as any).findOne({ _id: post._id })
      .populate('author', 'name username avatar isVerified')

    return NextResponse.json({ success: true, post: populatedPost })
  } catch (error) {
    console.error('Create post error:', error)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}