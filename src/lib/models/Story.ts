import mongoose, { Schema, Document } from 'mongoose'

export interface IStory extends Document {
  userId: mongoose.Types.ObjectId
  mediaUrl: string
  mediaType: 'image' | 'video'
  thumbnail?: string
  duration?: number
  caption?: string
  views: Array<{
    userId: mongoose.Types.ObjectId
    viewedAt: Date
  }>
  likes: mongoose.Types.ObjectId[]
  replies: Array<{
    userId: mongoose.Types.ObjectId
    message: string
    createdAt: Date
    isRead?: boolean
  }>
  settings: {
    visibility: 'public' | 'friends' | 'close_friends' | 'custom'
    allowReplies: boolean
    allowSharing: boolean
    hideViewCount: boolean
  }
  customViewers?: mongoose.Types.ObjectId[]
  isActive: boolean
  deletedAt?: Date
  expiresAt: Date
  analytics: {
    impressions: number
    reach: number
    exits: number
    replies: number
    shares: number
  }
  metadata: {
    deviceType?: string
    location?: {
      latitude: number
      longitude: number
      name: string
    }
    hashtags?: string[]
    mentions?: mongoose.Types.ObjectId[]
  }
  createdAt: Date
  updatedAt: Date
}

const StorySchema = new Schema<IStory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true
    },
    mediaUrl: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      required: [true, 'Media type is required']
    },
    thumbnail: {
      type: String,
      trim: true
    },
    duration: {
      type: Number,
      default: function () {
        return this.mediaType === 'video' ? 15 : 5
      },
      min: [1, 'Duration must be at least 1 second'],
      max: [60, 'Duration cannot exceed 60 seconds']
    },
    caption: {
      type: String,
      maxlength: 500,
      trim: true,
      default: ''
    },
    views: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        viewedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    replies: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        message: {
          type: String,
          required: true,
          maxlength: 1000
        },
        createdAt: {
          type: Date,
          default: Date.now
        },
        isRead: {
          type: Boolean,
          default: false
        }
      }
    ],
    settings: {
      visibility: {
        type: String,
        enum: ['public', 'friends', 'close_friends', 'custom'],
        default: 'friends'
      },
      allowReplies: {
        type: Boolean,
        default: true
      },
      allowSharing: {
        type: Boolean,
        default: true
      },
      hideViewCount: {
        type: Boolean,
        default: false
      }
    },
    customViewers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    deletedAt: {
      type: Date,
      default: null
    },
    expiresAt: {
      type: Date,
      default: function () {
        return new Date(Date.now() + 24 * 60 * 60 * 1000)
      },
      index: true,
      required: true
    },
    analytics: {
      impressions: {
        type: Number,
        default: 0
      },
      reach: {
        type: Number,
        default: 0
      },
      exits: {
        type: Number,
        default: 0
      },
      replies: {
        type: Number,
        default: 0
      },
      shares: {
        type: Number,
        default: 0
      }
    },
    metadata: {
      deviceType: String,
      location: {
        latitude: Number,
        longitude: Number,
        name: String
      },
      hashtags: [String],
      mentions: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User'
        }
      ]
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
)

// Indexes
StorySchema.index({ userId: 1, createdAt: -1 })
StorySchema.index({ userId: 1, isActive: 1, expiresAt: 1 })
StorySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
StorySchema.index({ 'settings.visibility': 1 })
StorySchema.index({ createdAt: -1 })

// Virtuals
StorySchema.virtual('viewCount').get(function () {
  return this.views?.length || 0
})

StorySchema.virtual('likeCount').get(function () {
  return this.likes?.length || 0
})

StorySchema.virtual('replyCount').get(function () {
  return this.replies?.length || 0
})

// Methods
StorySchema.methods.hasUserViewed = function (userId: any) {
  return this.views?.some((view: any) => view.userId?.toString() === userId.toString())
}

StorySchema.methods.hasUserLiked = function (userId: any) {
  return this.likes?.some((likeUserId: any) => likeUserId.toString() === userId.toString())
}

StorySchema.methods.addView = async function (userId: any) {
  if (this.userId.toString() === userId.toString()) return this
  if (this.hasUserViewed(userId)) return this

  this.views.push({ userId, viewedAt: new Date() })
  this.analytics.impressions = (this.analytics.impressions || 0) + 1
  this.analytics.reach = this.views.length
  return await this.save()
}

StorySchema.methods.toggleLike = async function (userId: any) {
  const index = this.likes.findIndex((l: any) => l.toString() === userId.toString())
  if (index > -1) this.likes.splice(index, 1)
  else this.likes.push(userId)
  return await this.save()
}

StorySchema.methods.addReply = async function (userId: any, message: string) {
  this.replies.push({ userId, message, createdAt: new Date(), isRead: false })
  this.analytics.replies = (this.analytics.replies || 0) + 1
  return await this.save()
}

// Statics
StorySchema.statics.getActiveStoriesForUser = async function (userId: any) {
  return await this.find({
    userId,
    isActive: true,
    expiresAt: { $gt: new Date() },
    deletedAt: null
  })
    .sort({ createdAt: 1 })
    .lean()
}

StorySchema.statics.getStoriesFeed = async function (currentUserId: any, followingUserIds: any[]) {
  const userIds = [currentUserId, ...(followingUserIds || [])]
  return await this.find({
    userId: { $in: userIds },
    isActive: true,
    expiresAt: { $gt: new Date() },
    deletedAt: null
  })
    .populate('userId', 'username name avatar _id')
    .sort({ userId: 1, createdAt: 1 })
    .lean()
}

// Hooks
StorySchema.pre('save', function (next: any) {
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
  }
  next()
})

StorySchema.pre('save', function (next: any) {
  if (this.isModified && this.views) {
    this.analytics.reach = this.views.length
  }
  next()
})

export default mongoose.models.Story || mongoose.model('Story', StorySchema)
