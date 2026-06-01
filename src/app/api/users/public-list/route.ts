import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET() {
  try {
    await connectDB()
    const users = await User.find({})
      .select('username name avatar bio isVerified')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Public users list error:', error)
    return NextResponse.json(
      { users: [], error: 'Failed to load public users' },
      { status: 500 }
    )
  }
}
