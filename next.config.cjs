/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  images: {
    domains: ['images.unsplash.com', 'i.pravatar.cc', 'api.dicebear.com', 'res.cloudinary.com', 'ui-avatars.com', 'lh3.googleusercontent.com'],
  },
}  
module.exports = nextConfig
