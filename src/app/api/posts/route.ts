import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User' // Ensure User schema is registered
import Post from '@/lib/models/Post'
import { getAuthUser } from '@/lib/auth'

void User

export async function GET(request: Request) {
  try {
    await connectDB()

    const url = new URL(request.url)
    const cursor = url.searchParams.get('cursor')
    const limit = Number(url.searchParams.get('limit') ?? 10)

    const query = cursor ? { _id: { $lt: cursor } } : {}
    const posts = await Post.find(query)
      .populate('author', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()

    const nextCursor = posts.length > 0 ? posts[posts.length - 1]._id.toString() : null

    const normalized = (posts || []).map((p: any) => {
      if (p.author) p.author.name = p.author.name || p.author.username || 'User'
      if (Array.isArray(p.comments)) {
        p.comments = p.comments.map((c: any) => {
          if (c.user) c.user.name = c.user.name || c.user.username || 'User'
          return c
        })
      }
      return p
    })

    return NextResponse.json({ posts: normalized, nextCursor })
  } catch (error) {
    console.error('Get posts error:', error)
    return NextResponse.json({ error: 'Unable to load posts' }, { status: 500 })
  }
}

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
      const origin = await Post.findOne({ _id: quotePostId }).populate('author', 'name username avatar isVerified')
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
      createdAt: new Date(),
    })

    const populatedPost = await Post.findOne({ _id: post._id }).populate('author', 'name username avatar isVerified')
    return NextResponse.json({ success: true, post: populatedPost })
  } catch (error) {
    console.error('Create post error:', error)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}
