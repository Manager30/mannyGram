import mongoose from 'mongoose'

const ConversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  lastMessage: {
    content: String,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: Date
  },
  updatedAt: { type: Date, default: Date.now }
})

// Ensure unique conversations
ConversationSchema.index({ participants: 1 }, { unique: true })

export default mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema)