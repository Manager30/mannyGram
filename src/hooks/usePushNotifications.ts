'use client'
import { useState, useEffect, useCallback } from 'react'

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i)
  return outputArray
}

export type PushPermission = 'default' | 'granted' | 'denied' | 'unsupported'

export function usePushNotifications() {
  const [permission, setPermission] = useState<PushPermission>('default')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPermission('unsupported'); return
    }
    setPermission(Notification.permission as PushPermission)
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .then((reg) => { setSwRegistration(reg); return reg.pushManager.getSubscription() })
      .then((sub) => { if (sub) { setIsSubscribed(true); setPermission('granted') } })
      .catch((err) => console.error('SW registration failed:', err))
  }, [])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.serviceWorker) return
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'NAVIGATE') window.location.href = event.data.url
    }
    navigator.serviceWorker.addEventListener('message', handler)
    return () => navigator.serviceWorker.removeEventListener('message', handler)
  }, [])

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!swRegistration) return false
    setIsLoading(true)
    try {
      const result = await Notification.requestPermission()
      setPermission(result as PushPermission)
      if (result !== 'granted') return false
      
      // Safely fetch VAPID key with error handling
      let publicKey: string
      try {
        const keyRes = await fetch('/api/notifications/vapid-key')
        if (!keyRes.ok) {
          console.warn('VAPID key not available, push notifications disabled')
          return false
        }
        const keyData = await keyRes.json()
        publicKey = keyData.publicKey
        if (!publicKey) {
          console.warn('Invalid VAPID key, push notifications disabled')
          return false
        }
      } catch (err) {
        console.warn('Failed to fetch VAPID key:', err)
        return false
      }
      
      const subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as unknown as ArrayBuffer
      })
      
      // Safely save subscription
      try {
        const saveRes = await fetch('/api/notifications/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription })
        })
        if (!saveRes.ok) {
          console.warn('Failed to save push subscription')
          return false
        }
      } catch (err) {
        console.warn('Failed to save subscription:', err)
        return false
      }
      
      setIsSubscribed(true)
      return true
    } catch (err) {
      console.error('Push subscription failed:', err)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [swRegistration])

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!swRegistration) return false
    setIsLoading(true)
    try {
      const sub = await swRegistration.pushManager.getSubscription()
      if (sub) {
        await sub.unsubscribe()
        await fetch('/api/notifications/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint })
        })
      }
      setIsSubscribed(false)
      return true
    } catch { return false }
    finally { setIsLoading(false) }
  }, [swRegistration])

  return { permission, isSubscribed, isLoading, subscribe, unsubscribe }
}