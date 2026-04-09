'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { signIn, signOut, useSession } from 'next-auth/react'

interface User {
  id: string
  name: string
  username: string
  email: string
  avatar: string
  bio?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, username: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { data: session, status, update } = useSession()

  useEffect(() => {
    if (status === 'loading') return
    if (session?.user) {
      setUser({
        id: (session.user as any).id || '',
        name: session.user.name || 'User',
        username: (session.user as any).username || session.user.email?.split('@')[0] || 'user',
        email: session.user.email || '',
        avatar: session.user.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email || 'user'}`,
        bio: (session.user as any).bio || '',
      })
    } else {
      setUser(null)
    }
    setLoading(false)
  }, [session, status])

  const login = async (email: string, password: string) => {
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl: '/',
      })
      console.log('Login result:', result)
      if (result?.error) {
        throw new Error(result.error || 'Invalid email or password')
      }
      if (!result?.ok) {
        throw new Error('Login failed')
      }
      // Update the session to ensure it's refreshed
      await update()
      // Wait a moment for session to be established
      await new Promise(resolve => setTimeout(resolve, 500))
      router.push('/')
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  const signup = async (name: string, username: string, email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username, email, password }),
      })
      const data = await res.json()
      console.log('Signup response:', data)
      if (!res.ok) throw new Error(data.error || 'Registration failed')

      // Auto sign in after registration
      const result = await signIn('credentials', { 
        email, 
        password, 
        redirect: false,
        callbackUrl: '/',
      })
      console.log('Signup signin result:', result)
      if (result?.error) {
        throw new Error('Signed up but login failed — try logging in manually')
      }
      if (!result?.ok) {
        throw new Error('Signup signin failed')
      }
      // Update the session
      await update()
      // Wait a moment for session to be established
      await new Promise(resolve => setTimeout(resolve, 500))
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  const logout = async () => {
    await signOut({ redirect: false })
    setUser(null)
    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}