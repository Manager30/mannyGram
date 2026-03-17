import { Metadata } from 'next'
import PostContent from '@/components/feed/PostContent'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_URL || 'https://manny-gram.vercel.app'
  
  try {
    const res = await fetch(`${baseUrl}/api/posts/${params.id}`)
    const data = await res.json()
    const post = data.post

    if (!post) {
      return {
        title: 'Post Not Found | MannyGram',
      }
    }

    return {
      title: `${post.author.name}: "${post.content.substring(0, 50)}..."`,
      description: post.content,
      openGraph: {
        title: `${post.author.name} on MannyGram`,
        description: post.content,
        images: [post.image || '/og-image.jpg'],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${post.author.name} on MannyGram`,
        description: post.content,
        images: [post.image || '/og-image.jpg'],
      }
    }
  } catch (error) {
    return {
      title: 'MannyGram Post',
    }
  }
}

export default function PostPage() {
  return <PostContent />
}
