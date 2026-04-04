import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { name, username, email, password } = await req.json()
    if (!name || !username || !email || !password) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }
    await connectDB()
    const existing = await User.findOne({ $or: [{ email }, { username }] })
    if (existing) {
      return NextResponse.json({ error: 'Email or username already taken' }, { status: 400 })
    }
    const hashedPassword = await bcrypt.hash(password, 12)
    const user = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
      avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name),
      isVerified: false,
      bio: '',
    })
    return NextResponse.json({ success: true, userId: user._id.toString() }, { status: 201 })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
