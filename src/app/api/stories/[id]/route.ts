import User from '@/lib/models/User'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import Story from '@/lib/models/Story'

export const dynamic = 'force-dynamic'

/**
 * DELETE /api/stories/[id]
 * Delete a story (only owner can delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || (session.user as any)._id
    const storyId = params.then(p => p.id)

    await connectDB()

    // Find story and check ownership
    const story = await Story.findById(storyId)
    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }

    if (story.userId.toString() !== userId.toString()) {
      return NextResponse.json({ error: 'Unauthorized - Not your story' }, { status: 403 })
    }

    // Delete story
    await Story.findByIdAndDelete(storyId)
    console.log('✅ Story deleted:', storyId)

    return NextResponse.json({ success: true, message: 'Story deleted successfully' })
  } catch (error: any) {
    console.error('❌ Delete story error:', error.message)
    return NextResponse.json(
      { error: 'Failed to delete story', details: error.message },
      { status: 500 }
    )
  }
}
