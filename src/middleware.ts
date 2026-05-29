import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

const PUBLIC = ['/api','/login', '/signup', '/api/auth', '/api/users/register', '/api/auth/login', '/api/auth/signup']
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
  const customTokenValid = customToken ? await verifyCustomToken(customToken) : null

  if (!token && !customTokenValid) {
    const url = new URL('/login', req.url)
    url.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

async function verifyCustomToken(token: string) {
  const secret = process.env.JWT_SECRET || 'fallback-secret-key'

  try {
    const [header, payload, signature] = token.split('.')
    if (!header || !payload || !signature) return null

    const normalizeBase64Url = (value: string) =>
      value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4)

    const decodeBase64Url = (value: string) => {
      const normalized = normalizeBase64Url(value)
      const decoded = atob(normalized)
      const bytes = new Uint8Array(decoded.length)
      for (let i = 0; i < decoded.length; i += 1) {
        bytes[i] = decoded.charCodeAt(i)
      }
      return bytes
    }

    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    const signatureBytes = decodeBase64Url(signature)
    const data = encoder.encode(`${header}.${payload}`)
    const isValid = await crypto.subtle.verify('HMAC', key, signatureBytes, data)
    if (!isValid) return null

    const payloadJson = new TextDecoder().decode(decodeBase64Url(payload))
    const parsed = JSON.parse(payloadJson)
    if (!parsed || typeof parsed !== 'object' || typeof parsed.userId !== 'string') return null
    if (typeof parsed.exp === 'number' && parsed.exp * 1000 < Date.now()) return null

    return { userId: parsed.userId }
  } catch {
    return null
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}