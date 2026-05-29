import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { getToken } from 'next-auth/jwt'

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token' })
    await connectDB()
    const query = token?.userId ? { _id: { $ne: token.userId } } : {}
    const users = await User.find(query).select('name username avatar isVerified bio').limit(10).lean()
    return NextResponse.json({ users })
  } catch {
    return NextResponse.json({ users: [] })
  }
}