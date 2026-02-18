import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'elena@example.com' },
      update: {},
      create: {
        email: 'elena@example.com',
        username: 'elenavas',
        name: 'Elena Vasquez',
        bio: 'Night photographer | Urban explorer 📸',
        verified: true,
        image: '/images/avatars/elena.jpg',
      },
    }),
    prisma.user.upsert({
      where: { email: 'marcus@example.com' },
      update: {},
      create: {
        email: 'marcus@example.com',
        username: 'marcuschen',
        name: 'Marcus Chen',
        bio: 'Software Engineer | Open Source Enthusiast 💻',
        verified: true,
        image: '/images/avatars/marcus.jpg',
      },
    }),
    prisma.user.upsert({
      where: { email: 'nature@example.com' },
      update: {},
      create: {
        email: 'nature@example.com',
        username: 'naturescanvas',
        name: "Nature's Canvas",
        bio: 'Capturing Earth\'s beauty 🌍 Conservation advocate',
        verified: true,
        image: '/images/avatars/nature.jpg',
      },
    }),
    prisma.user.upsert({
      where: { email: 'sophia@example.com' },
      update: {},
      create: {
        email: 'sophia@example.com',
        username: 'sophiakim',
        name: 'Sophia Kim',
        bio: 'Tech entrepreneur | Building the future 🚀',
        image: '/images/avatars/sophia.jpg',
      },
    }),
  ])

  console.log(`✅ Created ${users.length} users`)

  // Create posts
  const posts = await Promise.all([
    prisma.post.create({
      data: {
        content: 'The city never sleeps 🌃 Captured this breathtaking aerial shot tonight. The way neon lights paint the urban landscape is pure magic. #NightPhotography #UrbanExplorer',
        authorId: users[0].id,
        media: {
          create: [
            {
              url: '/images/posts/post-1.jpg',
              type: 'IMAGE',
              width: 1200,
              height: 800,
            },
          ],
        },
      },
    }),
    prisma.post.create({
      data: {
        content: 'Just shipped a major update to our open-source framework — 3x faster rendering, tree-shaking support, and a completely redesigned API.\n\nThis has been 6 months in the making. Thank you to every contributor who made this possible. 🚀\n\nThread below 👇',
        authorId: users[1].id,
      },
    }),
    prisma.post.create({
      data: {
        content: 'Golden hour at its finest. Some moments remind you why we need to protect these landscapes for future generations. 🌅🏔️ #NaturePhotography #Conservation',
        authorId: users[2].id,
        media: {
          create: [
            {
              url: '/images/posts/post-2.jpg',
              type: 'IMAGE',
              width: 1200,
              height: 800,
            },
          ],
        },
      },
    }),
  ])

  console.log(`✅ Created ${posts.length} posts`)

  // Create some likes
  await Promise.all([
    prisma.like.create({
      data: {
        userId: users[1].id,
        postId: posts[0].id,
      },
    }),
    prisma.like.create({
      data: {
        userId: users[2].id,
        postId: posts[0].id,
      },
    }),
  ])

  console.log('✅ Created likes')

  // Create follows
  await Promise.all([
    prisma.follow.create({
      data: {
        followerId: users[0].id,
        followingId: users[1].id,
      },
    }),
    prisma.follow.create({
      data: {
        followerId: users[0].id,
        followingId: users[2].id,
      },
    }),
  ])

  console.log('✅ Created follows')

  console.log('🎉 Seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })