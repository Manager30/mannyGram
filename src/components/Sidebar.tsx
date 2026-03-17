'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Search, Bell, Mail, User, Settings, Plus, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'
import { signOut, useSession } from 'next-auth/react'
import NotificationsDropdown from './notifications/NotificationsDropdown'

const menuItems = [
  { icon: Home, label: 'Home', href: '/home' },
  { icon: Search, label: 'Explore', href: '/explore' },
  { icon: Bell, label: 'Notifications', component: NotificationsDropdown },
  { icon: Mail, label: 'Messages', href: '/messages' },
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/settings' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session } = useSession()

  return (
    <aside className="w-20 lg:w-64 h-screen border-r border-white/10 flex flex-col p-4 bg-background z-50">
      <Link href="/home" className="mb-8 p-2 block">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl" />
      </Link>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <div key={item.label}>
            {item.component ? (
              <item.component />
            ) : (
              <Link
                href={item.href!}
                className={`flex items-center gap-4 p-3 rounded-2xl transition-all hover:bg-white/5 group ${
                  pathname === item.href ? 'text-primary' : 'text-gray-400'
                }`}
              >
                <item.icon size={26} className="group-hover:scale-110 transition-transform" />
                <span className="hidden lg:block font-bold">{item.label}</span>
              </Link>
            )}
          </div>
        ))}

        <button
          onClick={() => router.push('/home?post=new')}
          className="w-full mt-4 p-4 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
        >
          <Plus size={24} />
          <span className="hidden lg:block">Post</span>
        </button>
      </nav>

      <div className="mt-auto pt-4 border-t border-white/5">
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-4 p-3 rounded-2xl text-gray-500 hover:text-red-400 hover:bg-red-400/5 transition-all group"
        >
          <LogOut size={26} className="group-hover:scale-110 transition-transform" />
          <span className="hidden lg:block font-bold">Logout</span>
        </button>
      </div>
    </aside>
  )
}
