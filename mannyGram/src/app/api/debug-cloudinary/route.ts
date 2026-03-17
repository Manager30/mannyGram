import { NextResponse } from 'next/server'

export async function GET() {
  const config = {
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'MISSING',
    api_key: process.env.CLOUDINARY_API_KEY ? `${process.env.CLOUDINARY_API_KEY.slice(0, 4)}...` : 'MISSING',
    api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'MISSING',
    node_env: process.env.NODE_ENV,
  }

  try {
    const cloudinaryModule = await import('cloudinary')
    const cloudinary = cloudinaryModule.v2
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })

    const ping = await cloudinary.api.ping()
    return NextResponse.json({ success: true, config, ping })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      config,
      error: error.message,
      http_code: error.http_code,
    }, { status: 200 })
  }
}