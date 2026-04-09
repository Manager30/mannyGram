import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { verifyToken } from '@/lib/jwt'

const PUBLIC = ['/login', '/signup', '/api/auth', '/api/users/register', '/api/auth/login', '/api/auth/signup']
const PUBLIC_PREFIX = ['/_next/', '/favicon', '/icon', '/manifest', '/sw.js', '/badge', '/apple', '/browserconfig', '/robots.txt', '/sitemap', '/googlec', '/opengraph', '/twitter', '/og-image']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (PUBLIC.some(r => pathname === r || pathname.startsWith(r))) return NextResponse.next()
  if (PUBLIC_PREFIX.some(p => pathname.startsWith(p))) return NextResponse.next()

  const token = await getToken({ 
    req, 
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: process.env.NODE_ENV === 'production' 
      ? '__Secure-next-auth.session-token' 
      : 'next-auth.session-token'
  })
  const customToken = req.cookies.get('auth-token')?.value
  const customTokenValid = customToken ? verifyToken(customToken) : null

  if (!token && !customTokenValid) {
    const url = new URL('/login', req.url)
    url.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}