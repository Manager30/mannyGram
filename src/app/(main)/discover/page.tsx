import { Metadata } from 'next'
import Sidebar from '@/components/layout/Sidebar'
import PostCard from '@/components/feed/PostCard'
import { Sparkles, TrendingUp, Users, Film } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Discover',
  description: 'Discover new content, people, and trends on MannyGram',
}

const categories = [
  {
    id: 'trending',
    name: 'Trending Now',
    icon: TrendingUp,
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 'popular',
    name: 'Popular Today',
    icon: Sparkles,
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'people',
    name: 'People to Follow',
    icon: Users,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'reels',
    name: 'Trending Reels',
    icon: Film,
    color: 'from-green-500 to-emerald-500',
  },
]

const suggestedPosts = [
  {
    id: '1',
    author: 'Tech Innovations',
    handle: '@techinnovations',
    initial: 'T',
    time: '1h',
    content: 'The future of AI is here! Check out these groundbreaking developments in machine learning and neural networks. 🤖 #AI #Technology',
    image: '/images/posts/tech-1.jpg',
    likes: 15420,
    comments: 892,
    reposts: 2341,
    verified: true,
  },
  {
    id: '2',
    author: 'Travel Wanderlust',
    handle: '@travelwander',
    initial: 'T',
    time: '3h',
    content: 'Hidden gems of Southeast Asia 🌴 Places that will take your breath away!',
    image: '/images/posts/travel-1.jpg',
    likes: 8934,
    comments: 456,
    reposts: 1205,
    verified: true,
  },
]

export default function DiscoverPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="ml-20 xl:ml-72">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold mb-2">Discover</h1>
            <p className="text-muted-foreground">
              Find content tailored to your interests
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {categories.map((category) => (
              <button
                key={category.id}
                className="glass rounded-2xl p-6 hover:bg-card/70 transition-all hover:scale-105 text-left group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <category.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">{category.name}</h3>
              </button>
            ))}
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Trending Posts
            </h2>
          </div>

          <div className="max-w-2xl">
            {suggestedPosts.map((post) => (
              <PostCard key={post.id} {...post} />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}