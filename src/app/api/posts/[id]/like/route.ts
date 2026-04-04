import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    await connectDB()
    const post = await Post.findById(id)
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    const userId = token.userId as string
    const liked = post.likes.includes(userId)
    if (liked) {
      post.likes = post.likes.filter((l: string) => l !== userId)
    } else {
      post.likes.push(userId)
    }
    await post.save()
    return NextResponse.json({ likes: post.likes.length, liked: !liked })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
