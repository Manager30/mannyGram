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
    const currentUser = await User.findOne({ email: session.user.email }).select('_id name username following').lean()
    if (!currentUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    const currentUserId = (currentUser as any)._id
    const targetUser = await User.findById(params.id).select('_id followers').lean()
    if (!targetUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    const isFollowing = (targetUser as any).followers?.some((f: any) => f.toString() === currentUserId.toString())
    if (isFollowing) {
      await User.findByIdAndUpdate(params.id, { $pull: { followers: currentUserId } })
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: params.id } })
    } else {
      await User.findByIdAndUpdate(params.id, { $addToSet: { followers: currentUserId } })
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: params.id } })
      pushNotifyUser(params.id, {
        title: ((currentUser as any).name || (currentUser as any).username) + ' started following you',
        body: 'Tap to view their profile',
        type: 'follow',
        url: '/profile/' + currentUserId,
        notificationId: 'follow-' + currentUserId + '-' + params.id,
      }).catch(() => {})
    }
    const updated = await User.findById(params.id).select('followers').lean()
    return NextResponse.json({ success: true, isFollowing: !isFollowing, followersCount: (updated as any).followers?.length || 0 })
  } catch {
    return NextResponse.json({ error: 'Failed to follow' }, { status: 500 })
  }
}