import User from '@/lib/models/User'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'

async function handleMarkRead(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const User = (await import('@/lib/models/User')).default
    const currentUser = await User.findOne({ email: session.user.email }).select('_id')
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const Notification = (await import('@/lib/models/Notification')).default

    let notificationId: string | undefined
    try {
      const body = await request.json()
      notificationId = body.notificationId
    } catch {
      // No body = mark all
    }

    if (notificationId) {
      await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: currentUser._id },
        { read: true }
      )
    } else {
      await Notification.updateMany(
        { recipient: currentUser._id, read: false },
        { read: true }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Mark read error:', error)
    return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 })
  }
}

// Accept both PUT and POST
export async function PUT(request: Request) {
  return handleMarkRead(request)
}

export async function POST(request: Request) {
  return handleMarkRead(request)
}