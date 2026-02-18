import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Notification from '@/lib/models/Notification'
import { getAuthUser } from '@/lib/auth'

export async function PUT(request: Request) {
  try {
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { notificationId } = await request.json()

    await connectDB()

    if (notificationId) {
      // Mark single notification as read
      await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: userId },
        { read: true }
      )
    } else {
      // Mark all notifications as read
      await Notification.updateMany(
        { recipient: userId, read: false },
        { read: true }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Mark read error:', error)
    return NextResponse.json(
      { error: 'Failed to mark as read' },
      { status: 500 }
    )
  }
}