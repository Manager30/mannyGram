import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const currentUserId = token.userId as string
    if (currentUserId === id) return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
    await connectDB()
    const targetUser = await User.findById(id)
    if (!targetUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    const isFollowing = targetUser.followers?.includes(currentUserId)
    if (isFollowing) {
      await User.findByIdAndUpdate(id, { $pull: { followers: currentUserId } })
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: id } })
    } else {
      await User.findByIdAndUpdate(id, { $addToSet: { followers: currentUserId } })
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: id } })
    }
    return NextResponse.json({ following: !isFollowing })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
