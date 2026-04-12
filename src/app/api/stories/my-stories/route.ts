import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'
import User from '@/lib/models/User'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findOne({ email: session.user.email }).select('_id').lean()
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    

    const stories = await Story.find({
      userId: currentUser._id,
      isActive: true,
      expiresAt: { $gt: new Date() },
      deletedAt: null
    } as any).sort({ createdAt: -1 }).lean()

    return NextResponse.json({ success: true, stories })
  } catch (error: any) {
    console.error('❌ Error fetching my stories:', error)
    return NextResponse.json(
      {
        success: false,
        stories: [],
        error: 'Failed to fetch my stories',
        details: error?.message || 'Unknown error'
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=30' }
      }
    )
  }
}