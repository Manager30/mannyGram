export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    let query = searchParams.get('q') || ''

    if (!query || query.length < 2) {
      return NextResponse.json({ users: [] })
    }

    // Remove @ if present
    query = query.replace('@', '').trim()

    if (query.length < 2) {
      return NextResponse.json({ users: [] })
    }

    await connectDB()

    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { username: { $regex: query, $options: 'i' } }
      ]
    })
      .select('name username avatar bio isVerified followers')
      .limit(20)

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ users: [] })
  }
}