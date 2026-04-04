import webpush from 'web-push'

// ✅ Lazy init — only configure when actually sending, not at module load time
// This prevents build-time crash when env vars aren't available
let vapidConfigured = false

function ensureVapidConfigured() {
  if (vapidConfigured) return
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  const email = process.env.VAPID_EMAIL || 'admin@mannygram.com'

  if (!publicKey || !privateKey) {
    console.warn('VAPID keys not configured — push notifications disabled')
    return
  }

  webpush.setVapidDetails('mailto:' + email, publicKey, privateKey)
  vapidConfigured = true
}

export interface PushPayload {
  title: string
  body: string
  type: 'like' | 'comment' | 'follow' | 'mention' | 'story_view' | 'story_reply' | 'message' | 'general'
  url?: string
  icon?: string
  image?: string
  tag?: string
  notificationId?: string
}

export async function sendPushToUser(
  pushSubscriptions: Array<{
    endpoint: string
    keys: { p256dh: string; auth: string }
    expirationTime?: number | null
  }>,
  payload: PushPayload
): Promise<void> {
  if (!pushSubscriptions?.length) return

  ensureVapidConfigured()
  if (!vapidConfigured) return

  const notifPayload = JSON.stringify({
    title: payload.title,
    body: payload.body,
    type: payload.type,
    url: payload.url || '/',
    icon: payload.icon || '/icon-192x192.png',
    image: payload.image,
    tag: payload.tag || payload.type,
    notificationId: payload.notificationId,
  })

  await Promise.allSettled(
    pushSubscriptions.map((sub) =>
      webpush.sendNotification(
        { endpoint: sub.endpoint, expirationTime: sub.expirationTime, keys: sub.keys },
        notifPayload,
        { urgency: 'high', TTL: 60 }
      )
    )
  )
}

export async function pushNotifyUser(
  recipientUserId: string,
  payload: PushPayload
): Promise<void> {
  try {
    const User = (await import('@/lib/models/User')).default
    const user = await User.findById(recipientUserId).select('pushSubscriptions').lean()
    if (!user || !(user as any).pushSubscriptions?.length) return
    await sendPushToUser((user as any).pushSubscriptions, payload)
  } catch (err) {
    console.error('pushNotifyUser error:', err)
  }
}