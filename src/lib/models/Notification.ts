import mongoose from 'mongoose'

const NotificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { 
    type: String, 
    enum: ['like', 'comment', 'follow', 'mention', 'story_view', 'story_like'],
    required: true 
  },
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
  story: { type: mongoose.Schema.Types.ObjectId, ref: 'Story' },
  comment: { type: String },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
})

NotificationSchema.index({ recipient: 1, createdAt: -1 })

export default mongoose.models.Notification || mongoose.model('Notification', NotificationSchema)
