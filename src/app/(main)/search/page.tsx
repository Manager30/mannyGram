'use client'

export const dynamic = 'force-dynamic'



import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Search, Loader2, CheckCircle2, MessageCircle, UserPlus } from 'lucide-react'
import { motion } from 'framer-motion'
import { CallButtons } from '@/components/calling/CallButtons'
import { useToast } from '@/app/hooks/use-toast'

export default function SearchPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  
  const [searchQuery, setSearchQuery] = useState(query)
  const [activeTab, setActiveTab] = useState<'people' | 'posts'>('people')
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (query) {
      setSearchQuery(query)
      searchUsers(query)
    }
  }, [query])

  const searchUsers = async (q: string) => {
    if (!q || q.length < 2) return
    
    setLoading(true)
    try {
      const res = await fetch(`/api/search/users?q=${encodeURIComponent(q)}`)
      const contentType = res.headers.get("content-type")
      
      if (contentType?.includes("application/json")) {
        const data = await res.json()
        setUsers(data.users || [])
      } else {
        console.error('Invalid response format')
        setUsers([])
      }
    } catch (error) {
      console.error('Search error:', error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const { toast } = useToast()

  const handleFollow = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' })
      const data = await res.json()
      
      if (data.following !== undefined) {
        const newFollowing = new Set(followingUsers)
        if (data.following) {
          newFollowing.add(userId)
          toast({
            title: 'Following now',
            description: 'You are now following this user.',
          })
        } else {
          newFollowing.delete(userId)
          toast({
            title: 'Unfollowed',
            description: 'You have unfollowed this user.',
          })
        }
        setFollowingUsers(newFollowing)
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

  return (
    <div className="min-h-screen bg-[#020202] text-white">
      <div className="max-w-2xl mx-auto">
        
        <div className="sticky top-0 z-50 bg-[#020202]/80 backdrop-blur-2xl border-b border-white/5 p-4">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition"
            >
              <ArrowLeft size={20} />
            </button>
            
            <form onSubmit={handleSearch} className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people..."
                autoFocus
                className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 outline-none focus:border-purple-500 transition"
              />
            </form>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('people')}
              className={`flex-1 py-3 text-sm font-bold transition ${
                activeTab === 'people'
                  ? 'border-b-2 border-purple-500 text-white'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              People
            </button>
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex-1 py-3 text-sm font-bold transition ${
                activeTab === 'posts'
                  ? 'border-b-2 border-purple-500 text-white'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              Posts
            </button>
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin h-10 w-10 text-purple-500" />
            </div>
          ) : activeTab === 'people' ? (
            users.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <p className="text-lg font-bold mb-2">No results for &quot;{query}&quot;</p>
                <p className="text-sm">Try searching for something else</p>
              </div>
            ) : (
              <div className="space-y-4">
                {users.map((user) => (
                  <motion.div
                    key={user._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition"
                  >
                    <button
                      onClick={() => router.push(`/profile/${user._id}`)}
                      className="relative hover:scale-110 transition"
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-white/10"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <button
                        onClick={() => router.push(`/profile/${user._id}`)}
                        className="flex items-center gap-2 hover:underline mb-1"
                      >
                        <h3 className="font-bold text-lg truncate">{user.name}</h3>
                        {user.isVerified && (
                          <CheckCircle2 size={16} className="text-blue-400 flex-shrink-0" />
                        )}
                      </button>
                      <p className="text-sm text-gray-500 mb-2">@{user.username}</p>
                      {user.bio && (
                        <p className="text-sm text-gray-400 line-clamp-2">{user.bio}</p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleFollow(user._id)}
                        className={`px-6 py-2 rounded-full text-sm font-bold transition ${
                          followingUsers.has(user._id)
                            ? 'bg-transparent border border-white/20 text-white hover:bg-red-500/10 hover:border-red-500 hover:text-red-500'
                            : 'bg-white text-black hover:bg-gray-200'
                        }`}
                      >
                        {followingUsers.has(user._id) ? (
                          <span className="flex items-center gap-2">
                            <CheckCircle2 size={16} />
                            Following
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <UserPlus size={16} />
                            Follow
                          </span>
                        )}
                      </button>
                      
                      <CallButtons 
                        userId={user._id} 
                        userName={user.name} 
                        userAvatar={user.avatar} 
                      />
                      
                      <button
                        onClick={() => router.push(`/messages?user=${user._id}`)}
                        className="px-6 py-2 rounded-full text-sm font-bold bg-purple-600 hover:bg-purple-700 transition flex items-center gap-2 justify-center"
                      >
                        <MessageCircle size={16} />
                        Message
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )
          ) : (
            <div className="text-center py-20 text-gray-500">
              <p>Post search coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

