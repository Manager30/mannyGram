import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import Post from '@/lib/models/Post'
import { auth } from '@/auth'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const userId = (session.user as any).id
    const { id } = await params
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
