import { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'MannyGram',
    template: '%s | MannyGram',
  },
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}