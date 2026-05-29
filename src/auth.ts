import dotenv from 'dotenv'
import { resolve } from 'path'
import NextAuth from 'next-auth'
import authConfig from './auth.config'

dotenv.config({ path: resolve(process.cwd(), '.env.local') })

if (!process.env.NEXTAUTH_URL) {
  process.env.NEXTAUTH_URL = 'http://localhost:3000'
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === 'production' 
        ? `__Secure-next-auth.session-token` 
        : `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          const connectDB = (await import('./lib/mongodb')).default
          const User = (await import('./lib/models/User')).default
          await connectDB()

          // Check if user exists
          const existingUser = await User.findOne({ email: user.email })
          if (!existingUser) {
            // Generate unique username
            let baseUsername = user.email?.split('@')[0] || 'user'
            let username = baseUsername
            let counter = 1
            
            // Ensure username is unique
            while (await User.findOne({ username })) {
              username = `${baseUsername}${counter}`
              counter++
            }

            // Create new user
            const newUser = new User({
              name: user.name,
              username: username,
              email: user.email,
              avatar: user.image,
              password: '', // No password for Google users
              isVerified: true,
            })
            await newUser.save()
            console.log('Created Google user:', user.email, 'with username:', username)
          }
          return true
        } catch (error) {
          console.error('Google signin error:', error)
          return false
        }
      }
      return true
    },
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === 'google') {
          // For Google users, find the DB user by email
          try {
            const connectDB = (await import('./lib/mongodb')).default
            const User = (await import('./lib/models/User')).default
            await connectDB()
            const dbUser = await User.findOne({ email: user.email })
            if (dbUser) {
              token.id = dbUser._id.toString()
            }
          } catch (error) {
            console.error('Error finding Google user in DB:', error)
          }
        } else {
          // For credentials users, user.id is already the DB _id
          token.id = user.id
        }
      }
      // Keep both `id` and `userId` in sync for compatibility
      if ((token as any).id && !(token as any).userId) (token as any).userId = (token as any).id
      if ((token as any).userId && !(token as any).id) (token as any).id = (token as any).userId
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
      }
      return session
    },
  },
})