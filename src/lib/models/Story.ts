import mongoose, { Schema, Document } from 'mongoose'

export interface IStory extends Document {
  author: mongoose.Types.ObjectId
  mediaUrl: string
  mediaType: 'image' | 'video'
  caption?: string
  views: mongoose.Types.ObjectId[]
  expiresAt: Date
  createdAt: Date
}

const StorySchema = new Schema<IStory>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    mediaUrl: {
      type: String,
      required: true
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image'
    },
    caption: {
      type: String,
      maxlength: 200
    },
    views: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    }
  },
  { timestamps: true }
)

StorySchema.index({ author: 1, createdAt: -1 })
StorySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.models.Story || 
  mongoose.model<IStory>('Story', StorySchema)
