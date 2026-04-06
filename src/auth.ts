import NextAuth from 'next-auth'
import authConfig from './auth.config'

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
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
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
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