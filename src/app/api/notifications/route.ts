import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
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

    let notifications: any[] = []
    try {
      const Notification = (await import('@/lib/models/Notification')).default
      notifications = await Notification.find({ recipient: currentUser._id } as any)
        .populate('sender', 'name username avatar')
        .populate('post', 'content')  // Add post content for notifications
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()
    } catch {
      notifications = []
    }

    const unreadCount = notifications.filter((n: any) => !n.read).length  // ✅ uses 'read' not 'isRead'

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount
    })
  } catch (error: any) {
    console.error('Notifications error:', error)
    return NextResponse.json(
      {
        success: false,
        notifications: [],
        unreadCount: 0,
        error: 'Failed to fetch notifications',
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=30' }
      }
    )
  }
}