import type { NextAuthConfig } from 'next-auth'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'

// Edge-safe config — NO mongoose/DB imports here
// DB work happens in auth.ts callbacks which run in Node.js runtime
export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        try {
          // Dynamic import so mongoose never loads in Edge runtime
          const connectDB = (await import('@/lib/mongodb')).default
          const User = (await import('@/lib/models/User')).default
          const { comparePassword } = await import('@/lib/auth')
          await connectDB()
          const user = await User.findOne({ email: credentials.email })
          if (!user) return null
          const isValid = await comparePassword(credentials.password as string, user.password)
          if (!isValid) return null
          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            image: user.avatar,
          }
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        (session.user as any).id = token.userId
      }
      return session
    },
  },
} satisfies NextAuthConfig