import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'

// Edge-safe config — NO mongoose/DB imports here
// DB work happens in auth.ts callbacks which run in Node.js runtime
export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log('Missing credentials')
          return null
        }
        try {
          const connectDB = (await import('@/lib/mongodb')).default
          const User = (await import('@/lib/models/User')).default
          await connectDB()
          const user = await User.findOne({ email: credentials.email })
          if (!user) {
            console.log('User not found:', credentials.email)
            return null
          }
          const isValid = await bcrypt.compare(credentials.password as string, user.password)
          if (!isValid) {
            console.log('Password invalid for user:', credentials.email)
            return null
          }
          console.log('Auth successful for:', credentials.email)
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
        const uid = (user as any).id
        token.userId = uid
        // also set `id` for compatibility
        (token as any).id = uid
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