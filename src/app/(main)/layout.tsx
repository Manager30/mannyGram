'use client'

export const dynamic = 'force-dynamic'
export const dynamicParams = true

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="flex-1 overflow-y-auto">
      {children}
    </main>
  )
}
