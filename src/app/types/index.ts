export interface User {
  id: string
  username: string
  email: string
  name: string | null
  bio: string | null
  image: string | null
  coverImage: string | null
  website: string | null
  location: string | null
  verified: boolean
  private: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Post {
  id: string
  content: string
  authorId: string
  author: User
  media: Media[]
  likes: Like[]
  comments: Comment[]
  shares: number
  views: number
  visibility: PostVisibility
  createdAt: Date
  updatedAt: Date
}

export interface Media {
  id: string
  url: string
  type: MediaType
  width?: number
  height?: number
  blurHash?: string
  postId?: string
  reelId?: string
  storyId?: string
  createdAt: Date
}

export interface Like {
  id: string
  userId: string
  user: User
  postId: string
  post: Post
  createdAt: Date
}

export interface Comment {
  id: string
  content: string
  userId: string
  user: User
  postId: string
  post: Post
  parentId?: string
  parent?: Comment
  replies: Comment[]
  createdAt: Date
  updatedAt: Date
}

export interface Follow {
  id: string
  followerId: string
  follower: User
  followingId: string
  following: User
  createdAt: Date
}

export interface Notification {
  id: string
  type: NotificationType
  recipientId: string
  recipient: User
  senderId?: string
  sender?: User
  content?: string
  link?: string
  read: boolean
  createdAt: Date
}

export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  GIF = 'GIF',
}

export enum PostVisibility {
  PUBLIC = 'PUBLIC',
  FOLLOWERS = 'FOLLOWERS',
  PRIVATE = 'PRIVATE',
}

export enum NotificationType {
  LIKE = 'LIKE',
  COMMENT = 'COMMENT',
  FOLLOW = 'FOLLOW',
  MENTION = 'MENTION',
  REPOST = 'REPOST',
  MESSAGE = 'MESSAGE',
}

export interface PaginatedResponse<T> {
  data: T[]
  nextCursor?: string
  hasMore: boolean
}

export interface ApiError {
  message: string
  code: string
  status: number
}