'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, MapPin, Link as LinkIcon, Calendar, MoreHorizontal, Loader2, MessageCircle, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { CallButtons } from '@/components/calling/CallButtons'
import { useToast } from '@/app/hooks/use-toast'

export default function ProfilePage() {
  const params = useParams()
  const router = useRouter()
  const userId = params?.id as string
  
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [following, setFollowing] = useState(false)

  useEffect(() => {
    if (userId) {
      fetch(`/api/users/${userId}`)
        .then(res => res.json())
        .then(data => {
          setUser(data)
          // Initialize following as false, will update on server response
          setFollowing(false)
        })
        .catch(err => console.error('Failed to load user:', err))
        .finally(() => setLoading(false))
    }
  }, [userId])

  const joinedAt = useMemo(
    () => user?.createdAt ? formatDistanceToNow(new Date(user.createdAt), { addSuffix: true }) : '',
    [user]
  )

  const { toast } = useToast()

  const handleFollow = async () => {
    try {
      const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' })
      const data = await res.json()
      if (data.following !== undefined) {
        setFollowing(data.following)
        toast({
          title: data.following ? 'Following' : 'Unfollowed',
          description: data.following
            ? 'You are now following this user.'
            : 'You have unfollowed this user.',
        })
      } else {
        toast({
          title: 'Follow failed',
          description: 'Could not update follow status. Please try again.',
        })
      }
    } catch (error) {
      console.error('Follow error:', error)
      toast({
        title: 'Unable to follow',
        description: 'Please try again in a moment.',
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={48} />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-xl font-bold mb-2">User not found</p>
          <button 
            onClick={() => router.back()}
            className="text-purple-400 hover:text-purple-300"
          >
            Go back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="max-w-2xl mx-auto">
        <div className="sticky top-0 z-50 backdrop-blur-xl bg-black/60 border-b border-white/5 px-4 py-3 flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-full transition">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="font-black">{user.name}</h1>
            <p className="text-xs text-gray-500">{user.posts?.length || 0} posts</p>
          </div>
        </div>

        <div className="h-48 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500" />
        <div className="px-4">
          <div className="flex justify-between items-start -mt-16 mb-4">
            <img 
              src={user.avatar} 
              className="w-32 h-32 rounded-full border-4 border-[#050505] shadow-2xl" 
              alt={user.name}
            />
            <div className="flex gap-2 mt-20">
              <button className="p-2 border border-white/20 rounded-full hover:bg-white/5 transition">
                <MoreHorizontal size={20} />
              </button>
              {following ? (
                <button 
                  onClick={handleFollow}
                  className="px-6 py-2 border border-white/20 rounded-full font-bold hover:bg-red-500/10 hover:border-red-500 hover:text-red-500 transition flex items-center gap-2"
                >
                  <Check size={16} />
                  Following
                </button>
              ) : (
                <button 
                  onClick={handleFollow}
                  className="px-6 py-2 bg-white text-black rounded-full font-bold hover:bg-gray-200 transition"
                >
                  Follow
                </button>
              )}
              <CallButtons 
                userId={userId} 
                userName={user.name} 
                userAvatar={user.avatar} 
              />
              <button 
                onClick={() => router.push(`/messages?user=${userId}`)}
                className="p-2 border border-white/20 rounded-full hover:bg-white/5 transition"
              >
                <MessageCircle size={20} />
              </button>
            </div>
          </div>

          <div className="mb-4">
            <h1 className="text-2xl font-black mb-1">{user.name}</h1>
            <p className="text-gray-500">@{user.username}</p>
          </div>

          {user.bio && (
            <p className="text-gray-200 mb-4">{user.bio}</p>
          )}

          <div className="flex gap-4 text-sm text-gray-500 mb-4">
            {user.location && (
              <div className="flex items-center gap-1">
                <MapPin size={16} />
                {user.location}
              </div>
            )}
            {user.website && (
              <div className="flex items-center gap-1">
                <LinkIcon size={16} />
                <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">
                  {user.website}
                </a>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Calendar size={16} />
              Joined {joinedAt}
            </div>
          </div>

          <div className="flex gap-4 text-sm mb-6">
            <div>
              <span className="font-bold text-white">{user.following?.length || 0}</span>{' '}
              <span className="text-gray-500">Following</span>
            </div>
            <div>
              <span className="font-bold text-white">{user.followers?.length || 0}</span>{' '}
              <span className="text-gray-500">Followers</span>
            </div>
          </div>

          <div className="border-b border-white/5">
            <div className="flex">
              <button className="py-4 px-6 border-b-2 border-purple-500 text-white font-bold">Posts</button>
              <button className="py-4 px-6 text-gray-500 hover:text-white">Replies</button>
              <button className="py-4 px-6 text-gray-500 hover:text-white">Media</button>
              <button className="py-4 px-6 text-gray-500 hover:text-white">Likes</button>
            </div>
          </div>
        </div>

        <div className="p-4 text-center text-gray-500">
          <p>Posts coming soon...</p>
        </div>
      </div>
    </div>
  )
}