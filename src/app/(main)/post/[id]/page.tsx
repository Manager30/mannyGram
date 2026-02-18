import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import PostCard from '@/components/feed/PostCard'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

type Props = {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: 'Post',
    description: 'View post on MannyGram',
  }
}

const getPost = async (id: string) => {
  return {
    id,
    author: 'Elena Vasquez',
    handle: '@elenavas',
    initial: 'E',
    time: '2h',
    content: 'The city never sleeps 🌃 Captured this breathtaking aerial shot tonight. The way neon lights paint the urban landscape is pure magic. #NightPhotography #UrbanExplorer',
    image: '/images/posts/post-1.jpg',
    likes: 2847,
    comments: 142,
    reposts: 389,
    verified: true,
  }
}

const getComments = async (postId: string) => {
  return [
    {
      id: '1',
      author: 'Sarah Johnson',
      handle: '@sarahj',
      initial: 'S',
      time: '1h',
      content: 'Amazing shot! The composition is perfect 📸',
      likes: 45,
      verified: false,
    },
    {
      id: '2',
      author: 'Mike Chen',
      handle: '@mikechen',
      initial: 'M',
      time: '30m',
      content: 'This is incredible! What camera did you use?',
      likes: 23,
      verified: true,
    },
  ]
}

export default async function PostPage({ params }: Props) {
  const post = await getPost(params.id)
  const comments = await getComments(params.id)

  if (!post) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="ml-20 xl:ml-72">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to feed</span>
          </Link>

          <div className="glass rounded-2xl p-6 mb-6">
            <div className="flex gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-lg font-bold text-foreground shrink-0">
                {post.initial}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">
                    {post.author}
                  </span>
                  {post.verified && (
                    <svg
                      className="w-5 h-5 text-primary"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <span>{post.handle}</span>
                  <span>·</span>
                  <span>{post.time}</span>
                </div>
              </div>
            </div>

            <p className="text-foreground text-lg leading-relaxed mb-4">
              {post.content}
            </p>

            {post.image && (
              <img
                src={post.image}
                alt="Post"
                className="w-full rounded-xl mb-4"
              />
            )}

            <div className="flex items-center gap-6 text-muted-foreground text-sm border-t border-border pt-4">
              <div>
                <span className="font-semibold text-foreground">
                  {post.likes.toLocaleString()}
                </span>{' '}
                Likes
              </div>
              <div>
                <span className="font-semibold text-foreground">
                  {post.comments}
                </span>{' '}
                Comments
              </div>
              <div>
                <span className="font-semibold text-foreground">
                  {post.reposts}
                </span>{' '}
                Reposts
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-6">Comments</h2>
            <div className="space-y-6">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-foreground shrink-0">
                    {comment.initial}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">
                        {comment.author}
                      </span>
                      {comment.verified && (
                        <svg
                          className="w-4 h-4 text-primary"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                      <span className="text-muted-foreground text-sm">
                        {comment.handle}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        · {comment.time}
                      </span>
                    </div>
                    <p className="text-sm text-foreground mb-2">
                      {comment.content}
                    </p>
                    <button className="text-xs text-muted-foreground hover:text-primary">
                      {comment.likes} likes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}