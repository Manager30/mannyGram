import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import Post from '@/lib/models/Post'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { postId, text } = await req.json()
    if (!postId || !text?.trim()) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    await connectDB()
    const post = await Post.findById(postId)
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    post.comments.push({ user: token.userId, text: text.trim(), createdAt: new Date() })
    await post.save()
    const updated = await Post.findById(postId)
      .populate('comments.user', 'name username avatar')
      .lean()
    return NextResponse.json({ success: true, comments: (updated as any).comments })
  } catch (error) {
    console.error('Comment error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}