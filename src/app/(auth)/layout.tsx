import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'Sign in to MannyGram or create a new account',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}