import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { auth } from '@/auth'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const currentUserId = (session.user as any).id
    const { id } = await params
    if (currentUserId === id) return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
    await connectDB()
    const targetUser = await User.findById(id)
    if (!targetUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    const isFollowing = targetUser.followers?.map((f: any) => f.toString()).includes(currentUserId)
    if (isFollowing) {
      await User.findByIdAndUpdate(id, { $pull: { followers: currentUserId } })
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: id } })
    } else {
      await User.findByIdAndUpdate(id, { $addToSet: { followers: currentUserId } })
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: id } })
    }
    return NextResponse.json({ success: true, following: !isFollowing })
  } catch (error) {
    console.error('Follow error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
