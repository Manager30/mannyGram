export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET() {
  try {
    const session = await auth()
    const currentUserId = (session?.user as any)?.id || (session?.user as any)?._id || null
    await connectDB()
    let query: any = {}
    if (currentUserId) {
      try {
        const currentUser = await User.findById(currentUserId)
        if (currentUser) {
          const excludeIds = [currentUserId, ...(currentUser.following || []).map((id: any) => id.toString())]
          query = { _id: { $nin: excludeIds } }
        }
      } catch {
        query = { _id: { $ne: currentUserId } }
      }
    }
    const users = await User.find(query)
      .select('name username avatar bio isVerified followers following')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()
    return NextResponse.json({ users })
  } catch (error: any) {
    console.error('Suggestions error:', error)
    return NextResponse.json({ users: [] })
  }
}
