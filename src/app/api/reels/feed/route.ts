import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ reels: getMockReels() })
}

function getMockReels() {
  return [
    { _id: 'r1', author: { _id: 'u1', name: 'Sarah Johnson', username: 'sarahj', avatar: 'https://i.pravatar.cc/150?img=1', isVerified: true }, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', thumbnailUrl: 'https://picsum.photos/seed/reel1/400/700', caption: '✨ Creating magic in the city tonight! #NightPhotography', likes: [], comments: [], views: 12400, shares: 234, duration: 15, music: { name: 'Dreamy Nights', artist: 'Lo-Fi Beats' }, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { _id: 'r2', author: { _id: 'u2', name: 'Mike Chen', username: 'mikechen', avatar: 'https://i.pravatar.cc/150?img=12', isVerified: false }, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', thumbnailUrl: 'https://picsum.photos/seed/reel2/400/700', caption: '🎨 New art piece! #DigitalArt', likes: [], comments: [], views: 8900, shares: 156, duration: 30, music: { name: 'Creative Flow', artist: 'Chill Vibes' }, createdAt: new Date(Date.now() - 7200000).toISOString() },
    { _id: 'r3', author: { _id: 'u3', name: 'Emma Wilson', username: 'emmawilson', avatar: 'https://i.pravatar.cc/150?img=5', isVerified: true }, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', thumbnailUrl: 'https://picsum.photos/seed/reel3/400/700', caption: '🌊 Beach vibes 🌅 #BeachLife', likes: [], comments: [], views: 45600, shares: 892, duration: 20, music: { name: 'Ocean Breeze', artist: 'Summer Sounds' }, createdAt: new Date(Date.now() - 10800000).toISOString() },
    { _id: 'r4', author: { _id: 'u4', name: 'David Park', username: 'davidp', avatar: 'https://i.pravatar.cc/150?img=8', isVerified: true }, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', thumbnailUrl: 'https://picsum.photos/seed/reel4/400/700', caption: '🚀 Building the future #Coding', likes: [], comments: [], views: 23100, shares: 445, duration: 25, music: { name: 'Tech Dreams', artist: 'Digital Beats' }, createdAt: new Date(Date.now() - 14400000).toISOString() },
    { _id: 'r5', author: { _id: 'u5', name: 'Lisa Martinez', username: 'lisamart', avatar: 'https://i.pravatar.cc/150?img=9', isVerified: false }, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', thumbnailUrl: 'https://picsum.photos/seed/reel5/400/700', caption: '💃 Dance like nobody is watching! #DanceLife', likes: [], comments: [], views: 67800, shares: 1234, duration: 18, music: { name: 'Dancing Queen', artist: 'Party Mix' }, createdAt: new Date(Date.now() - 18000000).toISOString() }
  ]
}
