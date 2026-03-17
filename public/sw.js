const APP_NAME = 'MannyGram'

self.addEventListener('push', function (event) {
  if (!event.data) return
  let data
  try { data = event.data.json() } catch { data = { title: APP_NAME, body: event.data.text(), type: 'general' } }
  const options = {
    body: data.body || 'You have a new notification',
    icon: data.icon || '/icon-192x192.png',
    badge: '/badge-72x72.png',
    vibrate: [100, 50, 100, 50, 100],
    tag: data.tag || data.type || 'general',
    renotify: true,
    requireInteraction: false,
    silent: false,
    timestamp: Date.now(),
    data: { url: data.url || '/', type: data.type || 'general', notificationId: data.notificationId || null },
    actions: getActions(data.type),
  }
  event.waitUntil(self.registration.showNotification(data.title || APP_NAME, options))
})

self.addEventListener('notificationclick', function (event) {
  event.notification.close()
  const notifData = event.notification.data || {}
  let targetUrl = notifData.url || '/'
  if (event.action === 'reply') targetUrl = '/messages'
  else if (event.action === 'dismiss') return
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.focus()
          client.postMessage({ type: 'NAVIGATE', url: targetUrl })
          return
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl)
    })
  )
})

self.addEventListener('pushsubscriptionchange', function (event) {
  event.waitUntil(
    self.registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: event.oldSubscription?.options?.applicationServerKey
    }).then((subscription) => fetch('/api/notifications/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription })
    }))
  )
})

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()))

function getActions(type) {
  switch (type) {
    case 'like': case 'comment': case 'mention':
      return [{ action: 'view', title: 'View' }, { action: 'dismiss', title: 'Dismiss' }]
    case 'follow':
      return [{ action: 'view', title: 'Profile' }, { action: 'dismiss', title: 'Dismiss' }]
    case 'message': case 'story_reply':
      return [{ action: 'reply', title: 'Reply' }, { action: 'dismiss', title: 'Dismiss' }]
    default:
      return [{ action: 'view', title: 'View' }]
  }
}