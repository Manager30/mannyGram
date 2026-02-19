'use client'
import { useState } from 'react'
import { Video, Phone } from 'lucide-react'
import { VideoCall } from './VideoCall'

export function CallButtons({ userId, userName, userAvatar }: { userId: string; userName: string; userAvatar: string }) {
  const [calling, setCalling] = useState<'video' | 'voice' | null>(null)

  if (calling) {
    return (
      <VideoCall
        userId={userId}
        userName={userName}
        userAvatar={userAvatar}
        isVideo={calling === 'video'}
        onEnd={() => setCalling(null)}
      />
    )
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => setCalling('voice')}
        className="p-2.5 hover:bg-white/5 rounded-full transition"
        title="Voice call"
      >
        <Phone size={20} />
      </button>
      <button
        onClick={() => setCalling('video')}
        className="p-2.5 hover:bg-white/5 rounded-full transition"
        title="Video call"
      >
        <Video size={20} />
      </button>
    </div>
  )
}