import Sidebar from '@/components/Sidebar'
import CallView from '@/components/CallView'
import { CallProvider, useCall } from '@/context/CallContext'

function AppLayout({ children }: { children: React.ReactNode }) {
  const { call } = useCall()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
      {call && <CallView />}
    </div>
  )
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <CallProvider>
      <AppLayout>{children}</AppLayout>
    </CallProvider>
  )
}
