/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  compiler: { removeConsole: process.env.NODE_ENV === 'production' },
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) config.devtool = false
    return config
  },
  images: {
    domains: ['ui-avatars.com', 'i.pravatar.cc', 'lh3.googleusercontent.com', 'res.cloudinary.com'],
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}

module.exports = nextConfig