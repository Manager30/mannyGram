import type { User, Media } from './index'

export interface PostAuthor {
  id: string
  username: string
  name: string
  image?: string | null
  verified: boolean
}

export interface PostMedia {
  id: string
  url: string
  type: 'IMAGE' | 'VIDEO' | 'GIF'
  width?: number
  height?: number
  blurhash?: string
}

export interface PostInteraction {
  liked: boolean
  bookmarked: boolean
  reposted: boolean
}

export interface PostCardProps {
  id: string
  author: string
  handle: string
  initial: string
  time: string
  verified?: boolean
  content: string
  image?: string
  video?: string
  likes: number
  comments: number
  reposts: number
  bookmarks?: number
  isComment?: boolean
  expanded?: boolean
}

export interface CreatePostData {
  content: string
  mediaUrls?: string[]
  visibility?: 'PUBLIC' | 'PRIVATE' | 'FOLLOWERS'
  authorId: string
}

export interface UpdatePostData {
  content?: string
  visibility?: 'PUBLIC' | 'PRIVATE' | 'FOLLOWERS'
}

export interface PostFilters {
  authorId?: string
  visibility?: 'PUBLIC' | 'PRIVATE' | 'FOLLOWERS'
  hasMedia?: boolean
  dateFrom?: Date
  dateTo?: Date
}

export interface PostStats {
  likes: number
  comments: number
  reposts: number
  bookmarks: number
  views: number
}

export interface PostWithRelations {
  id: string
  content: string
  author: PostAuthor
  media: PostMedia[]
  stats: PostStats
  interaction?: PostInteraction
  createdAt: string
  updatedAt: string
}