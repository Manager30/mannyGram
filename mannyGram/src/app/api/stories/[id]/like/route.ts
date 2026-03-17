import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { pushNotifyUser } from '@/lib/sendPushNotification'
export const dynamic = 'force-dynamic'

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await connectDB()
    const currentUser = await User.findOne({ email: session.user.email }).select('_id name username').lean()
    if (!currentUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    const mongoose = await import('mongoose')
    const db = mongoose.default.connection.db!
    const story = await db.collection('stories').findOne({ _id: new mongoose.default.Types.ObjectId(params.id) })
    if (!story) return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    const userId = (currentUser as any)._id
    const isOwnStory = userId.toString() === story.userId.toString()
    const isLiked = story.likes?.some((l: any) => l.toString() === userId.toString())
    if (isLiked) {
      await db.collection('stories').updateOne({ _id: story._id }, { $pull: { likes: userId } })
    } else {
      await db.collection('stories').updateOne({ _id: story._id }, { $addToSet: { likes: userId } })
      if (!isOwnStory) {
        pushNotifyUser(story.userId.toString(), {
          title: ((currentUser as any).name || (currentUser as any).username) + ' liked your story',
          body: 'Tap to view your story',
          type: 'like',
          url: '/',
          notificationId: 'like-story-' + params.id + '-' + userId,
        }).catch(() => {})
      }
    }
    const updated = await db.collection('stories').findOne({ _id: story._id })
    return NextResponse.json({ success: true, isLiked: !isLiked, likeCount: updated?.likes?.length || 0 })
  } catch {
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 })
  }
}