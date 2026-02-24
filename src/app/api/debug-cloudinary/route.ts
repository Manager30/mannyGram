import { NextResponse } from 'next/server'

export async function GET() {
  const config = {
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'MISSING',
    api_key: process.env.CLOUDINARY_API_KEY ? `${process.env.CLOUDINARY_API_KEY.slice(0, 4)}...` : 'MISSING',
    api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'MISSING',
    node_env: process.env.NODE_ENV,
  }

  

  try {
    const { v2 as cloudinary } = await import('cloudinary')
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })

    // Try ping
    const ping = await cloudinary.api.ping()
    return NextResponse.json({ success: true, config, ping })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      config,
      error: error.message,
      error_name: error.name,
      http_code: error.http_code,
      full_error: JSON.stringify(error)
    }, { status: 200 }) // return 200 so we can read it
  }
}