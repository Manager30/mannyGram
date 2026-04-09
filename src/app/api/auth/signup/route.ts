import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import bcrypt from 'bcryptjs'
import { sendWelcomeEmail } from '@/lib/email'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, username, email, password } = body

    // Validation with proper undefined checks
    if (!name?.trim() || !username?.trim() || !email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    const trimmedName = name.trim()
    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (trimmedPassword.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    await connectDB()

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: trimmedEmail }, { username: trimmedUsername }]
    })

    if (existingUser) {
      if (existingUser.email === trimmedEmail) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 400 }
        )
      }
      if (existingUser.username === trimmedUsername) {
        return NextResponse.json(
          { error: 'Username already taken' },
          { status: 400 }
        )
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(trimmedPassword, 12)

    // Create user
    const user = await User.create({
      name: trimmedName,
      username: trimmedUsername,
      email: trimmedEmail,
      password: hashedPassword,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${trimmedUsername}`,
      bio: '',
      followers: [],
      following: [],
      isVerified: false
    })

    // Send welcome email (non-blocking)
    try {
      await sendWelcomeEmail(trimmedEmail, trimmedName)
      console.log(`âœ¨ Welcome email sent to ${trimmedEmail}`)
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError)
    }

    return NextResponse.json({
      success: true,
      message: 'Account created successfully! Check your email for a welcome message.',
      user: {
        id: user._id.toString(),
        name: trimmedName,
        username: trimmedUsername,
        email: trimmedEmail,
        avatar: user.avatar,
      },
    })

  } catch (error: any) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}

