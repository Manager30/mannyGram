import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || (session.user as any)._id
    const { id } = await params

    await connectDB()

    const story = await Story.findById(id)
    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }

    // Add view if not already viewed
    if (!story.views.some((v: any) => v.toString() === userId.toString())) {
      story.views.push(userId)
      await story.save()
    }

    return NextResponse.json({ success: true, views: story.views.length })
  } catch (error: any) {
    console.error('Story view error:', error)
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 })
  }
}