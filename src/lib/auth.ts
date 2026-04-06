import jwt from 'jsonwebtoken'
import { auth } from '@/auth'
import bcrypt from 'bcryptjs'

export async function getAuthUser(): Promise<string | null> {
  try {
    const session = await auth()
    if (!session?.user) return null
    return (session.user as any).id || (session.user as any)._id || null
  } catch (error) {
    console.error('getAuthUser error:', error)
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// JWT token generation
export function generateToken(userId: string): string {
  const secret = process.env.JWT_SECRET || 'fallback-secret-key'
  const token = jwt.sign({ userId }, secret, { expiresIn: '30d' })
  return token
}

// JWT token verification
export function verifyToken(token: string): { userId: string } | null {
  try {
    const secret = process.env.JWT_SECRET || 'fallback-secret-key'
    const decoded = jwt.verify(token, secret) as { userId: string }
    return decoded
  } catch (error) {
    return null
  }
}
