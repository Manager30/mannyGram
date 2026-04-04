import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await connectDB()
    const mongoose = await import('mongoose')
    const db = mongoose.default.connection.db!
    const story = await db.collection('stories').findOne({ _id: new mongoose.default.Types.ObjectId(id) })
    if (!story) return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    const userId = token.userId as string
    const likes = story.likes || []
    const liked = likes.includes(userId)
    const update = liked ? { $pull: { likes: userId } } as any : { $push: { likes: userId } } as any
    await db.collection('stories').updateOne({ _id: new mongoose.default.Types.ObjectId(id) }, update)
    return NextResponse.json({ liked: !liked })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
