import dotenv from 'dotenv'
import mongoose from 'mongoose'

dotenv.config({ path: '.env.local' })

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env.local')
  process.exit(1)
}

console.log('🔍 Testing MongoDB connection...')
console.log('URI starts with:', MONGODB_URI.substring(0, 20) + '...')

try {
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  })
  console.log('✅ MongoDB connected successfully')
  console.log('Database:', mongoose.connection.name)
  console.log('Host:', mongoose.connection.host)
  await mongoose.connection.close()
  console.log('✅ Connection closed')
} catch (error) {
  console.error('❌ MongoDB connection failed:')
  console.error(error.message)
  process.exit(1)
}