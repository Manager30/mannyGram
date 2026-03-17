require('dotenv').config({ path: '.env.local' })
const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI

console.log('Testing MongoDB Connection...')
console.log('URI exists:', !!MONGODB_URI)
console.log('URI preview:', MONGODB_URI ? MONGODB_URI.substring(0, 20) + '...' : 'MISSING')

async function testConnection() {
  try {
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in .env.local')
    }

    await mongoose.connect(MONGODB_URI)
    console.log('\n✅ MongoDB Connected Successfully!')
    console.log('Database:', mongoose.connection.name)
    console.log('Host:', mongoose.connection.host)
    await mongoose.connection.close()
    process.exit(0)
  } catch (error) {
    console.error('\n❌ MongoDB Connection Failed:', error.message)
    process.exit(1)
  }
}

testConnection()