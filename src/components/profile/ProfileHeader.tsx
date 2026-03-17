'use client'
import { BadgeCheck, Calendar, Link as LinkIcon, MapPin, MoreHorizontal } from 'lucide-react'
import { motion } from 'framer-motion'

interface ProfileHeaderProps {
  user: {
    name: string
    username: string
    bio?: string
    avatar?: string
    coverImage?: string
    verified?: boolean
    location?: string
    website?: string
    joinedDate?: string
    followers?: number
    following?: number
  }
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <div className="border-b border-white/10">
      {/* Cover Image */}
      <div className="h-48 bg-zinc-900 relative">
        {user.coverImage && (
          <img src={user.coverImage} className="w-full h-full object-cover" alt="" />
        )}
      </div>

      <div className="px-4 pb-4">
        <div className="relative flex justify-between items-end -mt-16 mb-4">
          {/* Avatar */}
          <div className="w-32 h-32 rounded-full border-4 border-background bg-zinc-800 overflow-hidden shadow-2xl">
            {user.avatar ? (
              <img src={user.avatar} className="w-full h-full object-cover" alt="" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl font-black text-white/20">
                {user.name[0]?.toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex gap-2 mb-2">
            <button className="p-2 border border-white/20 rounded-full hover:bg-white/5 transition-colors">
              <MoreHorizontal size={20} />
            </button>
            <button className="px-6 py-2 bg-white text-black rounded-full font-bold hover:bg-gray-200 transition-colors">
              Follow
            </button>
          </div>
        </div>

        <div className="space-y-1 mb-4">
          <div className="flex items-center gap-1.5">
            <h1 className="text-2xl font-black text-white tracking-tight">{user.name}</h1>
            {user.verified && <BadgeCheck size={22} className="text-blue-400" />}
          </div>
          <p className="text-gray-500">@{user.username}</p>
        </div>

        {user.bio && <p className="text-white/90 mb-4 leading-relaxed">{user.bio}</p>}

        <div className="flex flex-wrap gap-4 text-gray-500 text-sm mb-4">
          {user.location && (
            <div className="flex items-center gap-1">
              <MapPin size={16} />
              <span>{user.location}</span>
            </div>
          )}
          {user.website && (
            <div className="flex items-center gap-1">
              <LinkIcon size={16} />
              <a href={user.website} target="_blank" className="text-primary hover:underline">{user.website}</a>
            </div>
          )}
          {user.joinedDate && (
            <div className="flex items-center gap-1">
              <Calendar size={16} />
              <span>{user.joinedDate}</span>
            </div>
          )}
        </div>

        <div className="flex gap-5 text-sm">
          <div className="hover:underline cursor-pointer">
            <span className="font-black text-white">{(user.following || 0).toLocaleString()}</span>
            <span className="text-gray-500 ml-1">Following</span>
          </div>
          <div className="hover:underline cursor-pointer">
            <span className="font-black text-white">{(user.followers || 0).toLocaleString()}</span>
            <span className="text-gray-500 ml-1">Followers</span>
          </div>
        </div>
      </div>
    </div>
  )
}
