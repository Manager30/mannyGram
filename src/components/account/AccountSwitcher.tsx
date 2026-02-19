'use client'
import { useState } from 'react'
import { Plus, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Account {
  id: string
  name: string
  username: string
  avatar: string
}

export function AccountSwitcher({ currentUser, onSwitch }: { currentUser: any; onSwitch: () => void }) {
  const router = useRouter()
  const [accounts] = useState<Account[]>([
    // Load from localStorage or API
  ])

  const addAccount = () => {
    router.push('/login?add=true')
  }

  return (
    <div className="p-4">
      <p className="text-sm text-gray-500 mb-3">Switch account</p>
      
      {/* Current account */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 mb-2">
        <div className="flex items-center gap-3">
          <img src={currentUser?.avatar} className="w-10 h-10 rounded-full" alt="" />
          <div>
            <p className="font-bold text-sm">{currentUser?.name}</p>
            <p className="text-xs text-gray-500">@{currentUser?.username}</p>
          </div>
        </div>
        <Check size={20} className="text-purple-500" />
      </div>

      {/* Other accounts */}
      {accounts.map(acc => (
        <button
          key={acc.id}
          onClick={() => {/* Switch logic */}}
          className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition"
        >
          <img src={acc.avatar} className="w-10 h-10 rounded-full" alt="" />
          <div className="text-left">
            <p className="font-bold text-sm">{acc.name}</p>
            <p className="text-xs text-gray-500">@{acc.username}</p>
          </div>
        </button>
      ))}

      {/* Add account */}
      <button
        onClick={addAccount}
        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition mt-2"
      >
        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
          <Plus size={20} />
        </div>
        <p className="font-bold text-sm">Add existing account</p>
      </button>
    </div>
  )
}