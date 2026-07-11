import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { auth } from '@/auth'

export async function GET(_req: NextRequest) {
  try {
    await connectDB()
    const session = await auth()
    const currentUserId = (session?.user as any)?.id
    const query: any = { name: { $exists: true }, username: { $exists: true } }
    if (currentUserId) query._id = { $ne: currentUserId }
    const users = await User.find(query)
      .select('name username avatar isVerified bio followers following')
      .limit(20)
      .lean()
    const filtered = users.filter((u: any) => u.name && u.username)
    return NextResponse.json({ users: filtered })
  } catch (error) {
    console.error('Users error:', error)
    return NextResponse.json({ users: [] })
  }
}
