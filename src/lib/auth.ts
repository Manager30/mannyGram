import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

export async function getAuthUser(): Promise<string | null> {
  try {
    const { auth } = await import('@/auth')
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
