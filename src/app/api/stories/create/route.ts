import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import Story from '@/lib/models/Story'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { mediaUrl, mediaType, caption } = await req.json()
    if (!mediaUrl) return NextResponse.json({ error: 'Media required' }, { status: 400 })
    await connectDB()
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
    const story = await Story.create({
      userId: token.userId,
      mediaUrl,
      mediaType: mediaType || 'image',
      caption: caption || '',
      expiresAt,
      views: [],
      likes: [],
    })
    return NextResponse.json({ success: true, story })
  } catch (error) {
    console.error('Create story error:', error)
    return NextResponse.json({ error: 'Failed to create story' }, { status: 500 })
  }
}