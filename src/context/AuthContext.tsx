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
  loginWithGoogle: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  loginWithGoogle: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'loading') return
    if (session?.user) {
      setUser({
        id: (session.user as any).id || '',
        name: session.user.name || '',
        username: (session.user as any).username || session.user.email?.split('@')[0] || '',
        email: session.user.email || '',
        avatar: session.user.image || '',
        bio: (session.user as any).bio || '',
      })
    } else {
      setUser(null)
    }
    setLoading(false)
  }, [session, status])

  const login = async (email: string, password: string) => {
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })
    if (result?.error) {
      throw new Error('Invalid email or password')
    }
    router.push('/')
    router.refresh()
  }

  const signup = async (name: string, username: string, email: string, password: string) => {
    const res = await fetch('/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, username, email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Registration failed')

    // Auto sign in after registration
    const result = await signIn('credentials', { email, password, redirect: false })
    if (result?.error) throw new Error('Signed up but login failed — try logging in manually')
    router.push('/')
    router.refresh()
  }

  const logout = async () => {
    await signOut({ redirect: false })
    setUser(null)
    router.push('/login')
  }

  const loginWithGoogle = async () => {
    await signIn('google', { callbackUrl: '/' })
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}