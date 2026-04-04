import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getAuthUser } from '@/lib/auth'

export async function PUT(request: Request) {
  try {
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, username, bio, avatar } = await request.json()

    await connectDB()

    // Check if username is taken
    const existingUser = await User.findOne({ 
      username, 
      _id: { $ne: userId } 
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 400 })
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { name, username, bio, avatar },
      { new: true }
    ).select('-password')

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error('Update error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}