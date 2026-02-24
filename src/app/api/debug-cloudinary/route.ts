import { NextResponse } from 'next/server'
import { auth } from '@/auth'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check env vars are present (don't expose secrets)
    const config = {
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'MISSING',
      api_key: process.env.CLOUDINARY_API_KEY ? `${process.env.CLOUDINARY_API_KEY.slice(0, 4)}...` : 'MISSING',
      api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET (hidden)' : 'MISSING',
    }

    // Try a real Cloudinary ping
    const cloudinary = (await import('@/lib/cloudinary')).default
    const result = await cloudinary.api.ping()

    return NextResponse.json({
      success: true,
      config,
      cloudinary_ping: result,
      message: 'Cloudinary is connected!'
    })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      config: {
        cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'MISSING',
        api_key: process.env.CLOUDINARY_API_KEY ? `${process.env.CLOUDINARY_API_KEY.slice(0, 4)}...` : 'MISSING',
        api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET (hidden)' : 'MISSING',
      }
    }, { status: 500 })
  }
}