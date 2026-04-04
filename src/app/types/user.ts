export interface UserProfile {
  id: string
  username: string
  name: string
  email: string
  bio?: string | null
  image?: string | null
  coverImage?: string | null
  verified: boolean
  website?: string | null
  location?: string | null
  birthdate?: Date | null
  joinedAt: Date
}

export interface UserStats {
  followers: number
  following: number
  posts: number
  likes: number
}

export interface UserWithStats extends UserProfile {
  stats: UserStats
}

export interface UserSettings {
  privacy: {
    privateAccount: boolean
    allowTagging: boolean
    showActivityStatus: boolean
  }
  notifications: {
    likes: boolean
    comments: boolean
    follows: boolean
    messages: boolean
    email: boolean
  }
  appearance: {
    theme: 'light' | 'dark' | 'auto'
    fontSize: number
  }
}

export interface FollowStatus {
  isFollowing: boolean
  isFollowedBy: boolean
  isPending: boolean
}

export interface UserSearchResult {
  id: string
  username: string
  name: string
  image?: string | null
  verified: boolean
  bio?: string | null
  followers: number
}

export interface UpdateProfileData {
  name?: string
  bio?: string
  website?: string
  location?: string
  birthdate?: Date
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface UserPreferences {
  language: string
  timezone: string
  emailNotifications: boolean
  pushNotifications: boolean
}