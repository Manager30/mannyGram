'use client'

export const dynamic = 'force-dynamic'





import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { 
  User, Bell, Lock, Palette, Globe, Camera, Loader2, 
  ArrowLeft, Save, Moon, Sun, Monitor, Mail, 
  MessageCircle, Heart, Check, Shield, LogOut, ChevronRight,
  Eye, Zap
} from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'
import { motion, AnimatePresence } from 'framer-motion'

type SettingSection = 'account' | 'notifications' | 'privacy' | 'appearance' | 'language'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeSection, setActiveSection] = useState<SettingSection>('account')
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    email: user?.email || '',
    emailNotifications: true,
    pushNotifications: true,
    likeNotifications: true,
    commentNotifications: true,
    followNotifications: true,
    privateAccount: false,
    showActivity: true,
    allowTags: true,
    allowMessages: 'everyone' as 'everyone' | 'followers' | 'none',
    theme: 'dark' as 'light' | 'dark' | 'system',
    language: 'en',
  })

  const [mocking, setMocking] = useState(false)

  const sections = [
    { id: 'account' as const, name: 'Profile', icon: User, desc: 'Public identity' },
    { id: 'notifications' as const, name: 'Alerts', icon: Bell, desc: 'Stay connected' },
    { id: 'privacy' as const, name: 'Security', icon: Lock, desc: 'Privacy & Safety' },
    { id: 'appearance' as const, name: 'Visuals', icon: Palette, desc: 'Theme & Style' },
    { id: 'language' as const, name: 'Region', icon: Globe, desc: 'Localization' },
    { id: 'developer' as const, name: 'Developer', icon: Zap, desc: 'Advanced settings' },
  ]

  const toggleMocking = async () => {
    const action = mocking ? 'stop' : 'start'
    try {
      await fetch(`/api/notifications/mock?action=${action}`, { method: 'POST' })
      setMocking(!mocking)
    } catch (e) {
      console.error('Failed to toggle mocking', e)
    }
  }

  const handleUpdate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/user/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch (error) {
      console.error('Update failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const renderAccount = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-8"
    >
      <div className="flex flex-col items-center p-8 bg-white/[0.02] border border-white/5 rounded-[2rem] hover:border-white/10 transition-all">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-tr from-purple-600 via-pink-600 to-blue-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000" />
          <img
            src={formData.avatar}
            alt="Avatar"
            className="relative w-32 h-32 rounded-full border-4 border-[#050505] object-cover shadow-2xl"
          />
          <CldUploadWidget
            uploadPreset="mannygram_upload"
            onSuccess={(result: any) => setFormData({ ...formData, avatar: result.info.secure_url })}
          >
            {({ open }) => (
              <button
                type="button"
                onClick={() => open()}
                className="absolute bottom-0 right-0 p-3 bg-white text-black rounded-full hover:scale-110 transition-all shadow-xl"
              >
                <Camera size={18} />
              </button>
            )}
          </CldUploadWidget>
        </div>
        <p className="mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Identity Core</p>
      </div>

      <div className="grid gap-6">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">
            Full Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">
            Handle
          </label>
          <div className="relative">
            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-purple-500 font-bold">@</span>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 rounded-2xl pl-10 pr-5 py-4 text-white focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">
            Email
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">
            Transmission Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
            maxLength={160}
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none"
            placeholder="Tell the world about yourself..."
          />
          <div className="flex justify-end mt-2">
            <span className="text-[10px] font-bold text-gray-600">{formData.bio.length}/160</span>
          </div>
        </div>
      </div>
    </motion.div>
  )

  const renderNotifications = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-4"
    >
      {[
        { id: 'pushNotifications', label: 'Push Protocol', desc: 'Real-time desktop alerts', icon: Bell },
        { id: 'emailNotifications', label: 'Email Logs', desc: 'Activity summaries to inbox', icon: Mail },
        { id: 'likeNotifications', label: 'Pulse Alerts', desc: 'When others react to you', icon: Heart },
        { id: 'commentNotifications', label: 'Reply Signal', desc: 'New comment notifications', icon: MessageCircle },
        { id: 'followNotifications', label: 'Network Sync', desc: 'New follower alerts', icon: Zap },
      ].map((item) => (
        <div 
          key={item.id} 
          className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl hover:border-white/10 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <item.icon size={20} />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight">{item.label}</div>
              <div className="text-[10px] text-gray-500 uppercase font-black tracking-tighter">{item.desc}</div>
            </div>
          </div>
          <button
            onClick={() => setFormData({ ...formData, [item.id]: !formData[item.id as keyof typeof formData] })}
            className={`relative w-12 h-6 rounded-full transition-all ${
              formData[item.id as keyof typeof formData] 
                ? 'bg-purple-600 shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
                : 'bg-gray-800'
            }`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
              formData[item.id as keyof typeof formData] ? 'translate-x-7' : 'translate-x-1'
            }`} />
          </button>
        </div>
      ))}
    </motion.div>
  )

  const renderPrivacy = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-4"
    >
      <div className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl hover:border-white/10 transition-all">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400">
            <Lock size={20} />
          </div>
          <div>
            <div className="font-bold text-sm">Private Account</div>
            <div className="text-[10px] text-gray-500 uppercase font-black">Only followers see posts</div>
          </div>
        </div>
        <button
          onClick={() => setFormData({ ...formData, privateAccount: !formData.privateAccount })}
          className={`relative w-12 h-6 rounded-full transition-all ${
            formData.privateAccount ? 'bg-red-600' : 'bg-gray-800'
          }`}
        >
          <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
            formData.privateAccount ? 'translate-x-7' : 'translate-x-1'
          }`} />
        </button>
      </div>

      <div className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl hover:border-white/10 transition-all">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400">
            <Eye size={20} />
          </div>
          <div>
            <div className="font-bold text-sm">Show Activity Status</div>
            <div className="text-[10px] text-gray-500 uppercase font-black">Let others see when online</div>
          </div>
        </div>
        <button
          onClick={() => setFormData({ ...formData, showActivity: !formData.showActivity })}
          className={`relative w-12 h-6 rounded-full transition-all ${
            formData.showActivity ? 'bg-green-600' : 'bg-gray-800'
          }`}
        >
          <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
            formData.showActivity ? 'translate-x-7' : 'translate-x-1'
          }`} />
        </button>
      </div>

      <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl">
        <div className="flex items-center gap-3 mb-4">
          <MessageCircle size={20} className="text-gray-400" />
          <div className="font-bold text-sm">Who can message you</div>
        </div>
        <div className="space-y-2 ml-8">
          {(['everyone', 'followers', 'none'] as const).map((option) => (
            <button
              key={option}
              onClick={() => setFormData({ ...formData, allowMessages: option })}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all"
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                formData.allowMessages === option
                  ? 'border-purple-500 bg-purple-500'
                  : 'border-gray-600'
              }`}>
                {formData.allowMessages === option && <Check size={14} className="text-white" />}
              </div>
              <span className="capitalize text-sm">{option}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )

  const renderAppearance = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {[
        { value: 'light', icon: Sun, label: 'Nebula', desc: 'Light mode' },
        { value: 'dark', icon: Moon, label: 'Void', desc: 'Dark mode' },
        { value: 'system', icon: Monitor, label: 'Neural', desc: 'System default' },
      ].map((t) => (
        <button
          key={t.value}
          onClick={() => setFormData({ ...formData, theme: t.value as any })}
          className={`p-8 rounded-[2rem] border-2 transition-all group flex flex-col items-center gap-4 hover:scale-105 ${
            formData.theme === t.value 
              ? 'border-purple-500 bg-purple-500/10 shadow-2xl' 
              : 'border-white/5 bg-white/[0.02] hover:border-white/20'
          }`}
        >
          <t.icon size={32} className={formData.theme === t.value ? 'text-purple-400' : 'text-gray-600'} />
          <div className="text-center">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-1">{t.label}</div>
            <div className="text-[8px] text-gray-500 uppercase tracking-wider">{t.desc}</div>
          </div>
        </button>
      ))}
    </motion.div>
  )

  const renderLanguage = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl">
        <div className="flex items-center gap-3 mb-4">
          <Globe size={20} className="text-gray-400" />
          <div className="font-bold text-sm">Display Language</div>
        </div>
        <select
          value={formData.language}
          onChange={(e) => setFormData({ ...formData, language: e.target.value })}
          className="w-full px-5 py-4 bg-white/[0.03] border border-white/10 rounded-2xl text-white focus:border-purple-500/50 outline-none transition-all cursor-pointer"
        >
          <option value="en">English</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
          <option value="pt">Português</option>
          <option value="ja">日本語</option>
          <option value="ko">한국어</option>
          <option value="zh">中文</option>
          <option value="ar">العربية</option>
          <option value="hi">हिन्दी</option>
        </select>
      </div>
    </motion.div>
  )

  const renderDeveloper = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-4"
    >
      <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl">
        <h3 className="font-bold text-sm tracking-tight mb-2">Mock Real-time Notifications</h3>
        <p className="text-[10px] text-gray-500 uppercase font-black tracking-tighter mb-4">Simulate live activity like new followers, likes, and comments.</p>
        <button 
          onClick={toggleMocking}
          className={`w-full p-4 rounded-2xl font-bold text-sm transition-all ${mocking ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'}`}>
          {mocking ? 'Stop Mocking' : 'Start Mocking'}
        </button>
      </div>
    </motion.div>
  )

  return (
    <div className="min-h-screen bg-[#020202] text-white font-sans selection:bg-purple-500/30">
      <div className="max-w-6xl mx-auto px-6 py-12">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
          <div className="flex items-center gap-6">
            <button
              onClick={() => router.back()}
              className="w-14 h-14 flex items-center justify-center bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
            >
              <ArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-4xl font-black italic tracking-tighter">TERMINAL_SETTINGS</h1>
              <p className="text-gray-500 text-xs font-black uppercase tracking-[0.4em] mt-1">
                Configure your Mannygram experience
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => logout()}
              className="px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-red-500 border border-red-500/20 hover:bg-red-500/5 transition-all flex items-center gap-2"
            >
              <LogOut size={16} />
              Logout
            </button>
            <button
              onClick={handleUpdate}
              disabled={loading}
              className={`px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all flex items-center gap-3 shadow-2xl ${
                saved 
                  ? 'bg-green-500 text-white' 
                  : 'bg-white text-black hover:scale-105 active:scale-95'
              }`}
            >
              {loading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : saved ? (
                <Check size={16} />
              ) : (
                <Save size={16} />
              )}
              {saved ? 'Synchronized' : 'Update Protocol'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-[300px_1fr] gap-12">
          
          <nav className="space-y-2">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center justify-between p-5 rounded-[1.5rem] transition-all group ${
                  activeSection === s.id 
                    ? 'bg-white text-black shadow-2xl scale-105' 
                    : 'text-gray-500 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-4">
                  <s.icon size={20} className={activeSection === s.id ? 'text-black' : 'text-gray-600'} />
                  <div className="text-left">
                    <div className="font-black text-xs uppercase tracking-tighter">{s.name}</div>
                    <div className={`text-[9px] font-bold uppercase tracking-widest ${
                      activeSection === s.id ? 'opacity-60' : 'text-gray-700'
                    }`}>
                      {s.desc}
                    </div>
                  </div>
                </div>
                <ChevronRight 
                  size={14} 
                  className={`${activeSection === s.id ? 'text-black' : 'text-gray-800'} group-hover:translate-x-1 transition-transform`} 
                />
              </button>
            ))}
          </nav>

          <div className="min-h-[500px]">
            <AnimatePresence mode="wait">
              {activeSection === 'account' && renderAccount()}
              {activeSection === 'notifications' && renderNotifications()}
              {activeSection === 'privacy' && renderPrivacy()}
              {activeSection === 'appearance' && renderAppearance()}
              {activeSection === 'language' && renderLanguage()}
              {activeSection === 'developer' && renderDeveloper()}
            </AnimatePresence>
          </div>

        </div>
      </div>

      <style jsx global>{`
        input, textarea, select { caret-color: #a855f7; }
        select option { background: #1a1a1a; color: white; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  )
}


