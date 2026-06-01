'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useToast } from '@/app/hooks/use-toast'

export default function Toaster() {
  const { toasts, dismiss } = useToast()
  const timeoutRefs = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    const currentTimeouts = timeoutRefs.current

    toasts.forEach((toast) => {
      if (toast.open === false) return
      if (currentTimeouts.has(toast.id)) return

      const timeoutId = window.setTimeout(() => {
        dismiss(toast.id)
        currentTimeouts.delete(toast.id)
      }, 5000)

      currentTimeouts.set(toast.id, timeoutId)
    })

    return () => {
      currentTimeouts.forEach((timeoutId) => {
        window.clearTimeout(timeoutId)
      })
      currentTimeouts.clear()
    }
  }, [toasts, dismiss])

  const visibleToasts = toasts.filter((toast) => toast.open !== false)
  if (visibleToasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-3 px-4 pointer-events-none">
      {visibleToasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl text-white"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {toast.title ? (
                <p className="font-semibold text-sm text-white truncate">{toast.title}</p>
              ) : null}
              {toast.description ? (
                <p className="mt-1 text-sm text-slate-300 leading-5">{toast.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
          {toast.action ? (
            <div className="mt-3">{toast.action}</div>
          ) : null}
        </div>
      ))}
    </div>
  )
}
