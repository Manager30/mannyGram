import NextAuth from 'next-auth'
import authConfig from './auth.config'

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          const connectDB = (await import('@/lib/mongodb')).default
          const User = (await import('@/lib/models/User')).default
          await connectDB()
          let existingUser = await User.findOne({ email: user.email })
          if (!existingUser) {
            const username = user.email?.split('@')[0] + Math.random().toString(36).substring(7)
            existingUser = await User.create({
              name: user.name,
              email: user.email,
              username,
              avatar: user.image || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name || 'User'),
              password: Math.random().toString(36),
              isVerified: true,
              bio: 'New to MannyGram',
            })
          }
          user.id = existingUser._id.toString()
        } catch (error) {
          console.error('Google sign in error:', error)
          return false
        }
      }
      return true
    },
  },
})