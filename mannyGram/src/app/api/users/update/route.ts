import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getAuthUser } from '@/lib/auth'

export async function PUT(req: NextRequest) {
  try {
    const userId = await getAuthUser()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const data = await req.json()
    const { name, username, email, bio, avatar, image } = data

    await connectDB()

    if (username) {
      const existingUser = await User.findOne({ 
        username, 
        _id: { $ne: userId } 
      })
      
      if (existingUser) {
        return NextResponse.json(
          { error: 'Username already taken' },
          { status: 400 }
        )
      }
    }

    if (email) {
      const existingEmail = await User.findOne({ 
        email, 
        _id: { $ne: userId } 
      })
      
      if (existingEmail) {
        return NextResponse.json(
          { error: 'Email already taken' },
          { status: 400 }
        )
      }
    }

    const updateData: any = {}
    if (name) updateData.name = name
    if (username) updateData.username = username
    if (email) updateData.email = email
    if (bio !== undefined) updateData.bio = bio
    if (avatar) updateData.avatar = avatar
    if (image) updateData.image = image

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password')

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
        bio: updatedUser.bio,
        avatar: updatedUser.avatar,
        image: updatedUser.image,
      }
    })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  return PUT(req)
}