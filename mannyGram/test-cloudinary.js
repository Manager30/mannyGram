require('dotenv').config({ path: '.env.local' })
const cloudinary = require('cloudinary').v2

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET

console.log('Testing Cloudinary Connection...')
console.log('Cloud Name:', cloudName || 'MISSING')
console.log('API Key:', apiKey || 'MISSING')
console.log('API Secret:', apiSecret ? '***' + apiSecret.slice(-4) : 'MISSING')

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret
})

cloudinary.api.ping()
  .then(result => {
    console.log('\n✅ Cloudinary Connected Successfully!')
    console.log('Status:', result.status)
    process.exit(0)
  })
  .catch(error => {
    console.error('\n❌ Cloudinary Error:', error.error || error)
    process.exit(1)
  })