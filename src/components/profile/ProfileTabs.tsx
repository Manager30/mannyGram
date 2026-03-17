'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'

const tabs = [
  { id: 'posts', label: 'Posts' },
  { id: 'replies', label: 'Replies' },
  { id: 'media', label: 'Media' },
  { id: 'likes', label: 'Likes' },
]

export default function ProfileTabs() {
  const [activeTab, setActiveTab] = useState('posts')

  return (
    <div className="flex border-b border-white/10">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className="flex-1 relative py-4 text-sm font-bold transition-colors group"
        >
          <span className={activeTab === tab.id ? 'text-white' : 'text-gray-500 group-hover:text-white'}>
            {tab.label}
          </span>
          {activeTab === tab.id && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full mx-auto w-16"
            />
          )}
        </button>
      ))}
    </div>
  )
}
