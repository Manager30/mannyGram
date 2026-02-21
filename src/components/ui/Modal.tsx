'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  message: string
  type?: 'success' | 'error' | 'info' | 'confirmation'
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void
  onCancel?: () => void
  isLoading?: boolean
}

export default function Modal({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  isLoading = false,
}: ModalProps) {
  const bgColors = {
    success: 'from-green-500/10 to-emerald-500/10 border-green-500/20',
    error: 'from-red-500/10 to-rose-500/10 border-red-500/20',
    info: 'from-blue-500/10 to-cyan-500/10 border-blue-500/20',
    confirmation: 'from-purple-500/10 to-pink-500/10 border-purple-500/20',
  }

  const iconColors = {
    success: 'text-green-400',
    error: 'text-red-400',
    info: 'text-blue-400',
    confirmation: 'text-purple-400',
  }

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    confirmation: AlertCircle,
  }

  const Icon = icons[type]

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 flex items-center justify-center z-[1000] p-4"
          >
            <motion.div
              className={`relative w-full max-w-md rounded-2xl border bg-gradient-to-br ${bgColors[type]} backdrop-blur-xl p-6 shadow-2xl`}
              layoutId="modal"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 hover:bg-white/10 rounded-full transition"
              >
                <X size={20} className="text-gray-400 hover:text-white" />
              </button>

              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring' }}
                className={`mb-4 ${iconColors[type]}`}
              >
                <Icon size={40} />
              </motion.div>

              {/* Title */}
              <motion.h2
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-2xl font-bold text-white mb-2"
              >
                {title}
              </motion.h2>

              {/* Message */}
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-gray-300 mb-6 leading-relaxed"
              >
                {message}
              </motion.p>

              {/* Buttons */}
              {(onConfirm || onCancel) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex gap-3"
                >
                  {onCancel && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        onCancel?.()
                        onClose()
                      }}
                      disabled={isLoading}
                      className="flex-1 px-4 py-2.5 rounded-lg border border-white/20 text-white hover:bg-white/10 transition disabled:opacity-50"
                    >
                      {cancelText}
                    </motion.button>
                  )}

                  {onConfirm && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        onConfirm?.()
                        onClose()
                      }}
                      disabled={isLoading}
                      className={`flex-1 px-4 py-2.5 rounded-lg font-semibold text-white transition disabled:opacity-50 ${
                        type === 'error'
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                          />
                          Loading...
                        </span>
                      ) : (
                        confirmText
                      )}
                    </motion.button>
                  )}
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
