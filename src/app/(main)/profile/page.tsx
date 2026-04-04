import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PostCard from '@/components/feed/PostCard'
import { MapPin, Link as LinkIcon, Calendar, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
<<<<<<< Updated upstream
  params: { username: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `@${params.username}`,
    description: `View @${params.username}'s profile on MannyGram`,
=======
  params: Promise<{ username: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  return {
    title: `@${username} - MannyGram`,
    description: `View @${username}'s profile on MannyGram`,
>>>>>>> Stashed changes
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

export default async function ProfilePage({ params }: Props) {
<<<<<<< Updated upstream
  const user = await getUser(params.username)
  const posts = await getUserPosts(params.username)
=======
  const { username } = await params
  const user = await getUser(username)
  const posts = await getUserPosts(username)
>>>>>>> Stashed changes

  if (!user) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-2xl mx-auto">
          <div className="h-48 bg-gradient-to-r from-primary/20 to-accent/20"></div>

          <div className="px-4 pb-4">
            <div className="flex justify-between items-start -mt-16 mb-4">
              <div className="w-32 h-32 rounded-full border-4 border-background bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl font-bold text-white">
                {user.image}
              </div>
              <div className="flex gap-2 mt-20">
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
                <Button>Follow</Button>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold">{user.name}</h1>
                {user.verified && (
                  <svg
                    className="w-6 h-6 text-primary"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <p className="text-muted-foreground">@{user.username}</p>
            </div>

            <p className="text-foreground mb-4">{user.bio}</p>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
              {user.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {user.location}
                </div>
              )}
              {user.website && (
                <div className="flex items-center gap-1">
                  <LinkIcon className="w-4 h-4" />
                  <a
                    href={`https://${user.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {user.website}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {user.joinedDate}
              </div>
            </div>

            <div className="flex gap-4 text-sm mb-6">
              <div>
                <span className="font-bold text-foreground">
                  {user.following.toLocaleString()}
                </span>{' '}
                <span className="text-muted-foreground">Following</span>
              </div>
              <div>
                <span className="font-bold text-foreground">
                  {user.followers.toLocaleString()}
                </span>{' '}
                <span className="text-muted-foreground">Followers</span>
              </div>
            </div>

            <div className="border-b border-border">
              <div className="flex gap-8">
                <button className="py-4 px-1 border-b-2 border-primary text-foreground font-semibold">
                  Posts
                </button>
                <button className="py-4 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground">
                  Replies
                </button>
                <button className="py-4 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground">
                  Media
                </button>
                <button className="py-4 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground">
                  Likes
                </button>
              </div>
            </div>
          </div>

          <div className="px-4 mt-4">
            {posts.map((post) => (
              <PostCard key={post.id} {...post} />
            ))}
        </div>
      </main>
    </div>
  )
}

