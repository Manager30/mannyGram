import mongoose from 'mongoose'

const CommentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
})

const QuotedPostSchema = new mongoose.Schema({
  originalPostId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
  authorName: { type: String },
  authorUsername: { type: String },
  authorAvatar: { type: String },
  authorVerified: { type: Boolean, default: false },
  content: { type: String },
  image: { type: String },
  createdAt: { type: Date }
}, { _id: false })

const PostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  image: { type: String },
  images: [{ type: String }],
  quotedPost: QuotedPostSchema,
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [CommentSchema],
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Post || mongoose.model('Post', PostSchema)