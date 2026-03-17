import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const post = await Post.findByIdAndUpdate(
      params.id,
      { $inc: { views: 1 } },
      { new: true }
    )

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    return NextResponse.json({ views: post.views })
  } catch (error) {
    console.error('Increment views error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
