import type { NextAuthConfig } from 'next-auth'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { comparePassword } from '@/lib/auth'

export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          await connectDB()

          const user = await User.findOne({ email: credentials.email })

          if (!user) {
            return null
          }

          const isValid = await comparePassword(
            credentials.password as string,
            user.password
          )

          if (!isValid) {
            return null
          }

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
      }
    })
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
   async signIn({ user, account }) {
  if (account?.provider === 'google') {
    try {
      await connectDB()

      let existingUser = await User.findOne({ email: user.email })

      if (!existingUser) {
        const username = user.email?.split('@')[0] + Math.random().toString(36).substring(7)
        
        existingUser = await User.create({
          name: user.name,
          email: user.email,
          username: username,
          avatar: user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}`,
          password: Math.random().toString(36), // Random password for OAuth users
          isVerified: true,
          bio: `Establishing high-frequency connections on MannyGram. Digital aesthetics specialist.`
        })
      }

      // IMPORTANT: Update user object with database ID
      user.id = existingUser._id.toString()
    } catch (error) {
      console.error('Sign in error:', error)
      return false
    }
  }
  return true
},
    async jwt({ token, user, account }) {
      // Add user ID to token on first sign in
      if (user) {
        token.userId = user.id
      }
      return token
    },
    async session({ session, token }) {
      // Add user ID to session from token
      if (session.user && token.userId) {
        (session.user as any).id = token.userId
      }
      return session
    }
  },
} satisfies NextAuthConfig