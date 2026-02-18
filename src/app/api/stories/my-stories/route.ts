import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    
    const userId = (session.user as any).id || (session.user as any)._id
    await connectDB()
    
    const stories = await Story.find({
      author: userId,
      expiresAt: { $gt: new Date() }
    }).sort('-createdAt').populate('author', 'name username avatar').limit(20)
    
    return NextResponse.json({ stories })
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}