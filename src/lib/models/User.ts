import mongoose, { Schema } from 'mongoose'

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  bio: { type: String, default: '' },
  avatar: { type: String, default: '' },
  followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
}, { strict: false })

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const User = (mongoose.models.User || mongoose.model('User', UserSchema)) as any
export default User
