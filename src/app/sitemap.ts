import { MetadataRoute } from 'next'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://manny-gram.vercel.app'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: APP_URL,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: APP_URL + '/explore',
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.9,
    },
    {
      url: APP_URL + '/notifications',
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.7,
    },
    {
      url: APP_URL + '/profile',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: APP_URL + '/messages',
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.7,
    },
  ]

  let userPages: MetadataRoute.Sitemap = []
  try {
    const res = await fetch(APP_URL + '/api/users/public-list', {
      next: { revalidate: 3600 }
    })
    if (res.ok) {
      const data = await res.json()
      userPages = (data.users || []).map((user: { username: string; updatedAt: string }) => ({
        url: APP_URL + '/profile/' + user.username,
        lastModified: new Date(user.updatedAt || Date.now()),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      }))
    }
  } catch {}

  return [...staticPages, ...userPages]
}