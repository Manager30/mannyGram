'use client'
import { useCall } from '@/context/CallContext'
import { Phone, PhoneOff, Video, VideoOff, Mic, MicOff, Maximize2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function CallView() {
  const { call, callAccepted, myVideo, userVideo, callEnded, stream, leaveCall, answerCall } = useCall()

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[1000] bg-black flex flex-col items-center justify-center p-4"
    >
      <div className="relative w-full max-w-4xl aspect-video bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl">
        {/* Remote Video */}
        {callAccepted && !callEnded ? (
          <video playsInline ref={userVideo} autoPlay className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl font-black">
              {call.name?.[0]?.toUpperCase() || '?'}
            </div>
            <p className="text-xl font-bold text-white">Calling {call.name}...</p>
          </div>
        )}

        {/* Local Video */}
        <div className="absolute bottom-6 right-6 w-48 aspect-video bg-zinc-800 rounded-2xl overflow-hidden border-2 border-white/10 shadow-xl">
          <video playsInline muted ref={myVideo} autoPlay className="w-full h-full object-cover" />
        </div>

        {/* Call Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full">
          <button className="p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all">
            <Mic size={24} />
          </button>
          <button className="p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all">
            <Video size={24} />
          </button>
          <button
            onClick={leaveCall}
            className="p-4 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all shadow-lg shadow-red-500/20"
          >
            <PhoneOff size={24} />
          </button>
        </div>
      </div>

      {/* Incoming Call Dialog */}
      <AnimatePresence>
        {call.isReceivingCall && !callAccepted && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-md p-6 bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl flex flex-col items-center gap-6"
          >
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl font-black mb-4 mx-auto">
                {call.name?.[0]?.toUpperCase() || '?'}
              </div>
              <h3 className="text-xl font-bold text-white">{call.name} is calling...</h3>
            </div>
            <div className="flex gap-4 w-full">
              <button
                onClick={leaveCall}
                className="flex-1 py-4 bg-red-500/10 text-red-400 rounded-2xl font-bold hover:bg-red-500/20 transition-all"
              >
                Decline
              </button>
              <button
                onClick={answerCall}
                className="flex-1 py-4 bg-green-500 text-white rounded-2xl font-bold hover:bg-green-600 transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2"
              >
                <Phone size={20} />
                Answer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
