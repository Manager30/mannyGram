import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mannygram.com'
  
  // Static routes
  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'always' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/explore`,
      lastModified: new Date(),
      changeFrequency: 'always' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/discover`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/reels`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
  ]

  // In production, you would fetch dynamic routes from your database
  // Example:
  // const posts = await prisma.post.findMany({
  //   select: { id: true, updatedAt: true },
  //   orderBy: { updatedAt: 'desc' },
  //   take: 50000,
  // })
  
  // const postRoutes = posts.map((post) => ({
  //   url: `${baseUrl}/post/${post.id}`,
  //   lastModified: post.updatedAt,
  //   changeFrequency: 'weekly' as const,
  //   priority: 0.7,
  // }))

  // const users = await prisma.user.findMany({
  //   select: { username: true, updatedAt: true },
  //   take: 10000,
  // })
  
  // const userRoutes = users.map((user) => ({
  //   url: `${baseUrl}/profile/${user.username}`,
  //   lastModified: user.updatedAt,
  //   changeFrequency: 'weekly' as const,
  //   priority: 0.6,
  // }))

  // For now, return static routes
  return [...staticRoutes]
}