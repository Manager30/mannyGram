import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ notifications: [] })
    const currentUserId = (session.user as any).id || (session.user as any)._id
    if (!currentUserId) return NextResponse.json({ notifications: [] })
    await connectDB()
    try {
      const Notification = (await import('@/lib/models/Notification')).default
      const notifications = await Notification.find({ recipient: currentUserId })
        .populate('sender', 'name username avatar')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()
      return NextResponse.json({ notifications })
    } catch {
      return NextResponse.json({ notifications: [] })
    }
  } catch (error: any) {
    return NextResponse.json({ notifications: [] })
  }
}
