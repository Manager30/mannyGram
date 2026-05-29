import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import Post from '@/lib/models/Post'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const userId = token.userId as string
    await connectDB()
    const post = await Post.findById(id)
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const liked = post.likes?.map((l: any) => l.toString()).includes(userId)
    if (liked) {
      post.likes = post.likes.filter((l: any) => l.toString() !== userId)
    } else {
      post.likes = [...(post.likes || []), userId]
    }
    await post.save()
    return NextResponse.json({ success: true, liked: !liked, likes: post.likes.length })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
