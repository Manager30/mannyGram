import mongoose, { Schema, Document } from 'mongoose'

export interface IMessage extends Document {
  sender: mongoose.Types.ObjectId
  recipient: mongoose.Types.ObjectId
  content: string
  read: boolean
  createdAt: Date
  updatedAt: Date
}

const MessageSchema = new Schema<IMessage>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    read: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
)

MessageSchema.index({ sender: 1, recipient: 1, createdAt: -1 })
MessageSchema.index({ recipient: 1, read: 1 })

export default mongoose.models.Message ||
  mongoose.model<IMessage>('Message', MessageSchema)
