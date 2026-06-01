'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { X, Video, Phone, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react'
import { motion } from 'framer-motion'
import OptimizedImage from '@/app/shared/OptimizedImage'

interface CallProps {
  userId: string
  userName: string
  userAvatar: string
  isVideo: boolean
  onEnd: () => void
}

export function VideoCall({ userId, userName, userAvatar, isVideo, onEnd }: CallProps) {
  const [muted, setMuted] = useState(false)
  const [videoOff, setVideoOff] = useState(false)
  const [connected, setConnected] = useState(false)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)

  const endCall = useCallback(() => {
    const localStream = localVideoRef.current?.srcObject as MediaStream
    localStream?.getTracks().forEach(track => track.stop())
    onEnd()
  }, [onEnd])

  const startCall = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: isVideo,
        audio: true
      })
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }
      setTimeout(() => setConnected(true), 2000)
    } catch (err) {
      console.error('Media error:', err)
    }
  }, [isVideo])

  useEffect(() => {
    void startCall()
    return () => endCall()
  }, [endCall, startCall])

  return (
    <div className="fixed inset-0 bg-black z-[500] flex flex-col">
      {/* Remote video (or avatar if no video) */}
      <div className="flex-1 relative">
        {isVideo ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900 to-pink-900">
            <img src={userAvatar} className="w-40 h-40 rounded-full border-4 border-white/30" alt="" />
          </div>
        )}
        
        {/* Status */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2">
          <div className="bg-black/60 backdrop-blur-xl rounded-full px-6 py-3 text-white">
            <p className="font-bold text-lg">{userName}</p>
            <p className="text-sm text-gray-300">{connected ? 'Connected' : 'Connecting...'}</p>
          </div>
        </div>
      </div>

      {/* Local video (small preview) */}
      {isVideo && !videoOff && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-20 right-4 w-32 h-48 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl"
        >
          <video
            ref={localVideoRef}
            autoPlay
            muted
            className="w-full h-full object-cover mirror"
          />
        </motion.div>
      )}

      {/* Controls */}
      <div className="p-8 flex items-center justify-center gap-4">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setMuted(!muted)}
          className={`w-16 h-16 rounded-full flex items-center justify-center ${muted ? 'bg-red-600' : 'bg-white/20 backdrop-blur'}`}
        >
          {muted ? <MicOff size={24} /> : <Mic size={24} />}
        </motion.button>

        {isVideo && (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setVideoOff(!videoOff)}
            className={`w-16 h-16 rounded-full flex items-center justify-center ${videoOff ? 'bg-red-600' : 'bg-white/20 backdrop-blur'}`}
          >
            {videoOff ? <VideoOff size={24} /> : <Video size={24} />}
          </motion.button>
        )}

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={endCall}
          className="w-20 h-20 rounded-full bg-red-600 flex items-center justify-center shadow-[0_0_40px_rgba(239,68,68,0.5)]"
        >
          <PhoneOff size={32} />
        </motion.button>
      </div>

      <style jsx>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  )
}