import Link from 'next/link'
import { Home, User, Settings, Bell } from 'lucide-react'

export default function Sidebar() {
  return (
    <aside className="w-64 border-r h-screen p-4 sticky top-0 bg-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Social</h1>
      </div>
      <nav className="space-y-2">
        <Link href="/" className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition">
          <Home size={20} />
          <span>Home</span>
        </Link>
        <Link href="/profile" className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition">
          <User size={20} />
          <span>Profile</span>
        </Link>
      </nav>
    </aside>
  )
}
