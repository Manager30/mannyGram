'use client'

import Link from 'next/link'
import { Home, User, Settings, Bell, Search, PlusSquare, MessageCircle, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 h-screen
        w-64 border-r bg-white p-4 z-40
        transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="mb-8 mt-12 lg:mt-0">
          <h1 className="text-2xl font-bold">Mannygram</h1>
        </div>
        
        <nav className="space-y-2">
          <Link 
            href="/" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <Home size={24} />
            <span className="font-medium">Home</span>
          </Link>

          <Link 
            href="/search" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <Search size={24} />
            <span className="font-medium">Search</span>
          </Link>

          <Link 
            href="/explore" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <Bell size={24} />
            <span className="font-medium">Explore</span>
          </Link>

          <Link 
            href="/messages" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <MessageCircle size={24} />
            <span className="font-medium">Messages</span>
          </Link>

          <Link 
            href="/notifications" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <Bell size={24} />
            <span className="font-medium">Notifications</span>
          </Link>

          <Link 
            href="/create" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <PlusSquare size={24} />
            <span className="font-medium">Create</span>
          </Link>

          <Link 
            href="/profile" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition"
          >
            <User size={24} />
            <span className="font-medium">Profile</span>
          </Link>
        </nav>
      </aside>
    </>
  )
}