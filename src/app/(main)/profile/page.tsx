import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PostCard from '@/components/feed/PostCard'
import { MapPin, Link as LinkIcon, Calendar, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  params: { username: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getUser(params.username)

  return {
    title: `${user.name} (@${user.username})`,
    description: user.bio,
    openGraph: {
      title: user.name,
      description: user.bio,
      images: [user.image || '/og-image.jpg'],
    },
  }
}

const getUser = async (username: string) => {
  return {
    username,
    name: 'Elena Vasquez',
    bio: 'Night photographer | Urban explorer Ã°Å¸â€œÂ¸',
    image: 'E',
    verified: true,
    followers: 12500,
    following: 890,
    posts: 456,
    location: 'New York, USA',
    website: 'elenavasquez.com',
    joinedDate: 'Joined March 2023',
  }
}

const getUserPosts = async (username: string) => {
  return [
    {
      id: '1',
      author: 'Elena Vasquez',
      handle: `@${username}`,
      initial: 'E',
      time: '2h',
      content: 'The city never sleeps Ã°Å¸Å’Æ’ #NightPhotography',
      image: '/images/posts/post-1.jpg',
      likes: 2847,
      comments: 142,
      reposts: 389,
      verified: true,
    },
  ]
}

import { ProfileHeader, ProfileTabs, PostCard } from '@/components/profile'

export default async function ProfilePage({ params }: Props) {
  const user = await getUser(params.username)
  const posts = await getUserPosts(params.username)

  if (!user) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-2xl mx-auto">
        <ProfileHeader user={user} />
        <ProfileTabs />
        <div className="px-4 mt-4">
          {posts.map((post) => (
            <PostCard key={post.id} {...post} />
          ))}
        </div>
      </main>
    </div>
  )
}

