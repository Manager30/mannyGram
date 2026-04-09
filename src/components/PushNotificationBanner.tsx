'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, Smartphone } from 'lucide-react'
import { usePushNotifications } from '@/hooks/usePushNotifications'

export default function PushNotificationBanner() {
  const { permission, isSubscribed, isLoading, subscribe } = usePushNotifications()
  const [show, setShow] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [justSubscribed, setJustSubscribed] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (localStorage?.getItem?.('push-banner-dismissed')) return
    if (permission === 'default' && !isSubscribed) {
      const t = setTimeout(() => setShow(true), 3000)
      return () => clearTimeout(t)
    }
  }, [permission, isSubscribed])

  const handleSubscribe = async () => {
    if (typeof subscribe === 'function') {
      const success = await subscribe()
      if (success) { 
        setJustSubscribed(true); 
        setTimeout(() => setShow(false), 2500) 
      }
    }
  }

  const handleDismiss = () => {
    setShow(false); 
    setDismissed(true)
    try {
      localStorage?.setItem?.('push-banner-dismissed', '1')
    } catch (e) {
      // Ignore localStorage errors
    }
  }

  // Don't show if push notifications are not supported or already subscribed
  if (permission === 'unsupported' || permission === 'denied' || isSubscribed || !permission) return null

  return (
    <AnimatePresence>
      {show && !dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 80, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.95 }}
          transition={{ type: 'spring', damping: 20, stiffness: 260 }}
          className="fixed bottom-24 left-4 right-4 z-[999] md:left-auto md:right-6 md:w-[380px]"
        >
          <div className="relative bg-[#111] border border-white/10 rounded-3xl p-5 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500" />
            <button onClick={handleDismiss} className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-zinc-500">
              <X size={14} />
            </button>
            {justSubscribed ? (
              <div className="flex flex-col items-center py-2 gap-3 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }}
                  className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Bell size={26} className="text-green-400 fill-green-400" />
                </motion.div>
                <div>
                  <p className="font-black text-white text-base">You are all set!</p>
                  <p className="text-zinc-400 text-sm mt-0.5">Instant notifications are on</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <Smartphone size={22} className="text-white" />
                  </div>
                  <div className="flex-1 pr-6">
                    <p className="font-black text-white text-sm">Stay in the loop</p>
                    <p className="text-zinc-400 text-xs mt-0.5 leading-relaxed">Get instant alerts for likes, comments, follows and story views.</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleDismiss} className="flex-1 py-3 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 text-xs font-bold hover:bg-white/10 transition-all">
                    Not now
                  </button>
                  <button onClick={handleSubscribe} disabled={isLoading}
                    className="flex-[2] py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-black hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {isLoading
                      ? <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Enabling...</>
                      : <><Bell size={14} />Enable Notifications</>
                    }
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}