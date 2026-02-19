'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Search, Bell, Mail, User, Settings,
  MessageCircle, Repeat2, Camera, Heart, Share, CheckCircle2,
  Plus, X, MoreHorizontal, Loader2, LogOut, HelpCircle,
  UserPlus, ShieldCheck, Sparkles, Image as ImageIcon,
  BarChart2, MapPin, Smile, Film, Bookmark, RefreshCw,
  Globe, PenSquare
} , Camera } , Camera } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { CameraCapture } from '@/components/CameraCapture'

// ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ TYPES ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬
interface Post {
  _id: string
  content: string
  image?: string
  author: {
    _id: string
    name: string
    username: string
    avatar: string
    isVerified?: boolean
  }
  likes: string[]
  comments: any[]
  createdAt: string
  reposts?: number
}

interface Story {
  id: string
  user: { name: string; username: string; avatar: string }
  gradient: string
  viewed: boolean
  isOwn?: boolean
}

// ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ STATIC DATA ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬
const NAV_ITEMS = [
  { icon: Home,   label: 'Home',          href: '/' },
  { icon: Search, label: 'Explore',       href: '/explore' },
  { icon: Bell,   label: 'Notifications', href: '/notifications' },
  { icon: Mail,   label: 'Messages',      href: '/messages' },
  { icon: Film,   label: 'Reels',         href: '/reels' },
  { icon: User,   label: 'Profile',       href: '/profile' },
]

const MOCK_STORIES: Story[] = [
  { id: 'mine', user: { name: 'Your Story', username: 'you', avatar: '' }, gradient: 'from-purple-500 to-pink-500', viewed: false, isOwn: true },
  { id: 's1',  user: { name: 'Alex Rivera', username: 'alexr',  avatar: 'https://i.pravatar.cc/150?img=1'  }, gradient: 'from-orange-400 to-pink-600',   viewed: false },
  { id: 's2',  user: { name: 'Jamie Lee',   username: 'jamiee', avatar: 'https://i.pravatar.cc/150?img=2'  }, gradient: 'from-blue-400 to-purple-600',  viewed: true  },
  { id: 's3',  user: { name: 'Sam Chen',    username: 'samcc',  avatar: 'https://i.pravatar.cc/150?img=3'  }, gradient: 'from-green-400 to-teal-600',   viewed: false },
  { id: 's4',  user: { name: 'Priya K',     username: 'priyak', avatar: 'https://i.pravatar.cc/150?img=4'  }, gradient: 'from-yellow-400 to-red-500',   viewed: true  },
  { id: 's5',  user: { name: 'Jordan M',    username: 'jordm',  avatar: 'https://i.pravatar.cc/150?img=5'  }, gradient: 'from-pink-400 to-purple-600',  viewed: false },
  { id: 's6',  user: { name: 'Maya Patel',  username: 'mayap',  avatar: 'https://i.pravatar.cc/150?img=6'  }, gradient: 'from-cyan-400 to-blue-600',    viewed: false },
]

// ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ STORY VIEWER ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬
function StoryViewer({ story, onClose }: { story: Story; onClose: () => void }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { onClose(); return 100 }
        return p + 1.67 // 6 seconds total
      })
    }, 100)
    return () => clearInterval(interval)
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[380px] aspect-[9/16] rounded-3xl overflow-hidden shadow-[0_0_100px_rgba(168,85,247,0.4)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Progress bar */}
        <div className="absolute top-4 left-4 right-4 z-20 h-1 bg-white/25 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-white rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ ease: 'linear' }}
          />
        </div>

        {/* Header row */}
        <div className="absolute top-9 left-4 right-4 z-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={story.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(story.user.name)}&background=8B5CF6&color=fff`}
              className="w-9 h-9 rounded-full border-2 border-white/60 object-cover"
              alt=""
            />
            <div>
              <p className="text-white font-bold text-sm drop-shadow">{story.user.name}</p>
              <p className="text-white/60 text-xs">@{story.user.username}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-black/40 rounded-full flex items-center justify-center hover:bg-black/60 transition"
          >
            <X size={16} className="text-white" />
          </button>
        </div>

        {/* Story background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${story.gradient}`} />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 0.95, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Sparkles size={100} className="text-white/20" />
          </motion.div>
        </div>

        {/* Reply bar */}
        <div className="absolute bottom-6 left-4 right-4 z-20 flex items-center gap-2">
          <input
            className="flex-1 bg-white/10 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/50 outline-none"
            placeholder="Reply to story..."
            onClick={e => e.stopPropagation()}
          />
          <button className="w-10 h-10 bg-white/20 border border-white/30 rounded-full flex items-center justify-center hover:bg-white/30 transition">
            <Share size={16} className="text-white" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ CREATE POST MODAL ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬
function CreatePostModal({
  isOpen, onClose, user, onPostCreated
}: {
  isOpen: boolean
  onClose: () => void
  user: any
  onPostCreated: (post: Post) => void
}) {
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [error, setError] = useState('')
  const textRef = useRef<HTMLTextAreaElement>(null)
  const MAX = 280

  useEffect(() => {
    if (isOpen) setTimeout(() => textRef.current?.focus(), 150)
    else { setContent(''); setImageUrl(''); setError('') }
  }, [isOpen])

  const handleSubmit = async () => {
    if (!content.trim() || loading || content.length > MAX) return
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), image: imageUrl || undefined })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to post')
      onPostCreated(data.post)
      setContent(''); setImageUrl('')
      onClose()
    } catch (e: any) {
      setError(e.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const avatar = user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || 'U')}&background=8B5CF6&color=fff`
  const charsLeft = MAX - content.length
  const isOver = content.length > MAX

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[150]"
            onClick={() => !loading && onClose()}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 40 }}
            transition={{ type: 'spring', damping: 28, stiffness: 340 }}
            className="fixed inset-0 z-[151] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-[590px] bg-[#0e0e0e] border border-white/15 rounded-2xl shadow-[0_40px_100px_rgba(0,0,0,0.9)] overflow-hidden pointer-events-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* Top bar */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                <button
                  onClick={() => !loading && onClose()}
                  className="w-9 h-9 flex items-center justify-center hover:bg-white/8 rounded-full transition disabled:opacity-40"
                  disabled={loading}
                >
                  <X size={19} />
                </button>
                <span className="text-sm font-semibold text-gray-300">Create Post</span>
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={handleSubmit}
                  disabled={!content.trim() || loading || isOver}
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-full font-bold text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                >
                  {loading && <Loader2 size={14} className="animate-spin" />}
                  {loading ? 'PostingÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦' : 'Post'}
                </motion.button>
              </div>

              {/* Body */}
              <div className="p-5">
                <div className="flex gap-3">
                  <img src={avatar} className="w-11 h-11 rounded-full border border-white/15 shrink-0 object-cover" alt="" />
                  <div className="flex-1 min-w-0">
                    {/* Audience pill */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-bold text-sm">{user?.name}</span>
                      <div className="flex items-center gap-1 bg-white/[0.07] border border-white/15 rounded-full px-2.5 py-1 text-[11px] font-semibold text-gray-300">
                        <Globe size={10} /> Everyone
                      </div>
                    </div>
                    <textarea
                      ref={textRef}
                      value={content}
                      onChange={e => setContent(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); handleSubmit() } }}
                      placeholder="What's happening?!"
                      rows={5}
                      className="w-full bg-transparent outline-none text-white text-[15px] resize-none placeholder:text-gray-600 leading-relaxed"
                    />
                    {imageUrl && (
                      <div className="relative mt-2">
                        <img src={imageUrl} className="w-full rounded-xl max-h-52 object-cover border border-white/10" alt="" />
                        <button onClick={() => setImageUrl('')} className="absolute top-2 right-2 p-1.5 bg-black/70 rounded-full hover:bg-black/90 transition">
                          <X size={14} />
                        </button>
                      </div>
                    )}
                    {error && <p className="mt-2 text-red-400 text-sm font-medium">{error}</p>}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between">
                <div className="flex gap-1">
                  {[
                    { icon: ImageIcon, action: () => { const u = prompt('Paste image URL:'); if (u) setImageUrl(u) }
          { icon: Camera, action: () => setShowCamera(true), title: 'Camera' },, title: 'Image' },
                    { icon: Film,      action: () => {},                                                               title: 'Video' },
                    { icon: BarChart2, action: () => {},                                                               title: 'Poll'  },
                    { icon: Smile,     action: () => {},                                                               title: 'Emoji' },
                    { icon: MapPin,    action: () => {},                                                               title: 'Location' },
                  ].map(({ icon: Icon, action, title }) => (
                    <motion.button key={title} whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
                      onClick={action} title={title}
                      className="p-2 hover:bg-purple-500/12 rounded-full transition text-purple-400 hover:text-purple-300">
                      <Icon size={19} />
                    </motion.button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  {content.length > 0 && (
                    <div className="relative w-8 h-8">
                      <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                        <circle cx="16" cy="16" r="12" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                        <circle cx="16" cy="16" r="12" fill="none"
                          stroke={isOver ? '#ef4444' : charsLeft < 30 ? '#eab308' : '#8B5CF6'}
                          strokeWidth="3"
                          strokeDasharray={`${Math.min((content.length / MAX) * 75.4, 75.4)} 75.4`}
                          strokeLinecap="round"
                        />
                      </svg>
                      {charsLeft < 30 && (
                        <span className={`absolute inset-0 flex items-center justify-center text-[9px] font-bold ${isOver ? 'text-red-400' : 'text-yellow-400'}`}>
                          {charsLeft}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="w-px h-5 bg-white/10" />
                  <span className="text-xs text-gray-600 tabular-nums">{charsLeft}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function PostCard({
  post, currentUserId, onLike, onShare, onUserClick, onPostClick
}: {
  post: Post
  currentUserId: string
  onLike: (id: string, name: string) => void
  onShare: (post: Post) => void
  onUserClick: (author: any) => void
  onPostClick: (id: string) => void
}) {
  const isLiked = post.likes?.some(id => id.toString() === currentUserId)
  const avatar = post.author?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author?.name || 'U')}&background=8B5CF6&color=fff`

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-white/[0.06] hover:bg-white/[0.025] transition-colors cursor-pointer group relative"
      onClick={() => onPostClick(post._id)}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/[0.02] group-hover:to-pink-500/[0.02] transition-all pointer-events-none" />

      <div className="p-4 md:p-5 flex gap-3 relative">
        <motion.img
          whileHover={{ scale: 1.07 }}
          src={avatar}
          alt={post.author?.name}
          className="w-11 h-11 rounded-full border-2 border-white/10 shrink-0 object-cover cursor-pointer"
          onClick={e => { e.stopPropagation(); onUserClick(post.author) }}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
              <button
                onClick={e => { e.stopPropagation(); onUserClick(post.author) }}
                className="font-bold text-[14px] hover:underline truncate"
              >
                {post.author?.name}
              </button>
              {post.author?.isVerified && <CheckCircle2 size={13} className="text-blue-400 shrink-0" />}
              <span className="text-gray-500 text-[13px] truncate">@{post.author?.username}</span>
              <span className="text-gray-700 text-[13px]">ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â·</span>
              <span className="text-gray-500 text-[12px] shrink-0">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </span>
            </div>
            <button
              onClick={e => e.stopPropagation()}
              className="p-1 hover:bg-white/5 rounded-full transition shrink-0"
            >
              <MoreHorizontal size={16} className="text-gray-600 hover:text-gray-400" />
            </button>
          </div>

          <p className="text-[14.5px] leading-[1.65] text-white/90 whitespace-pre-wrap break-words mb-3">
            {post.content}
          </p>

          {post.image && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-white/10">
              <img
                src={post.image}
                alt=""
                className="w-full max-h-[400px] object-cover hover:opacity-95 transition-opacity"
              />
            </div>
          )}

          <div className="flex items-center gap-0.5 -ml-2" onClick={e => e.stopPropagation()}>
            <motion.button whileTap={{ scale: 0.85 }}
              onClick={() => onPostClick(post._id)}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-full text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition-all group/a">
              <MessageCircle size={17} className="group-hover/a:scale-110 transition-transform" />
              {(post.comments?.length || 0) > 0 && <span className="text-xs font-bold">{post.comments.length}</span>}
            </motion.button>

            <motion.button whileTap={{ scale: 0.85 }}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-full text-gray-500 hover:text-green-400 hover:bg-green-400/10 transition-all group/a">
              <Repeat2 size={17} className="group-hover/a:scale-110 transition-transform" />
              {(post.reposts || 0) > 0 && <span className="text-xs font-bold">{post.reposts}</span>}
            </motion.button>

            <motion.button whileTap={{ scale: 0.85 }}
              onClick={() => onLike(post._id, post.author?.name)}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-full transition-all group/a ${isLiked ? 'text-pink-500' : 'text-gray-500 hover:text-pink-400 hover:bg-pink-400/10'}`}>
              <Heart size={17} className={`transition-all group-hover/a:scale-110 ${isLiked ? 'fill-current' : ''}`} />
              {(post.likes?.length || 0) > 0 && <span className="text-xs font-bold">{post.likes.length}</span>}
            </motion.button>

            <motion.button whileTap={{ scale: 0.85 }}
              className="flex items-center px-2.5 py-2 rounded-full text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition-all group/a">
              <Bookmark size={17} className="group-hover/a:scale-110 transition-transform" />
            </motion.button>

            <motion.button whileTap={{ scale: 0.85 }}
              onClick={() => onShare(post)}
              className="flex items-center px-2.5 py-2 rounded-full text-gray-500 hover:text-purple-400 hover:bg-purple-400/10 transition-all group/a">
              <Share size={17} className="group-hover/a:scale-110 transition-transform" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

function ProfileModal({ user: selectedUser, onClose, onNavigate }: { user: any; onClose: () => void; onNavigate: (id: string) => void }) {
  const avatar = selectedUser?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser?.name || 'U')}&background=8B5CF6&color=fff`
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 24 }}
        transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        className="bg-[#0e0e0e] w-full max-w-md rounded-[2.5rem] border border-white/15 overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.9)]"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-28 bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400" />
        <div className="px-6 pb-8 relative">
          <div className="absolute -top-14 left-6 p-1 bg-[#0e0e0e] rounded-full">
            <img src={avatar} className="w-24 h-24 rounded-full border-4 border-[#0e0e0e] object-cover shadow-2xl" alt="" />
          </div>
          <button onClick={onClose} className="absolute top-3 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all">
            <X size={18} />
          </button>
          <div className="mt-16">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-black">{selectedUser?.name}</h2>
              {selectedUser?.isVerified && <CheckCircle2 size={18} className="text-blue-400" />}
            </div>
            <p className="text-gray-500 text-sm mb-3">@{selectedUser?.username}</p>
            <p className="text-gray-300 text-sm leading-relaxed mb-5">{selectedUser?.bio || 'No bio yet ÃƒÆ’Ã‚Â¢Ãƒâ€¦Ã¢â‚¬Å“Ãƒâ€šÃ‚Â¨'}</p>
            <div className="flex gap-8 border-t border-white/10 pt-5 mb-5">
              <div>
                <span className="font-black text-lg">{selectedUser?.followers?.length || 0}</span>
                <span className="text-gray-500 text-sm ml-1">Followers</span>
              </div>
              <div>
                <span className="font-black text-lg">{selectedUser?.following?.length || 0}</span>
                <span className="text-gray-500 text-sm ml-1">Following</span>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate(selectedUser?._id)}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-bold shadow-[0_0_24px_rgba(168,85,247,0.4)] hover:shadow-[0_0_36px_rgba(168,85,247,0.6)] transition-all"
            >
              View Full Profile
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function HomePage() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()

  const [posts, setPosts] = useState<Post[]>([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState<'forYou' | 'following'>('forYou')

  const [stories, setStories] = useState<Story[]>(MOCK_STORIES)
  const [viewedStories, setViewedStories] = useState<Set<string>>(new Set())
  const [activeStory, setActiveStory] = useState<Story | null>(null)

  const [toasts, setToasts] = useState<{ id: number; text: string; type: string }[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [showPostModal, setShowPostModal] = useState(false)
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set())

  useEffect(() => { if (!loading && !user) router.push('/login') }, [user, loading, router])

  const loadPosts = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true)
    else setLoadingPosts(true)
    try {
      const res = await fetch(`/api/posts/feed?tab=${activeTab}`)
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setPosts(data.posts || [])
    } catch {
      addToast('Failed to load posts', 'error')
    } finally {
      setLoadingPosts(false)
      setRefreshing(false)
    }
  }, [activeTab])

  useEffect(() => { if (user) loadPosts() }, [user, activeTab])

  const addToast = (text: string, type = 'success') => {
    const id = Date.now()
    setToasts(p => [...p, { id, text, type }])
    setTimeout(() => setToasts(p => p.filter(n => n.id !== id)), 3500)
  }

  const handleLike = async (postId: string, authorName: string) => {
    const isLiked = likedPosts.has(postId)
    setLikedPosts(prev => { const s = new Set(prev); isLiked ? s.delete(postId) : s.add(postId); return s })
    setPosts(prev => prev.map(p => p._id !== postId ? p : {
      ...p,
      likes: isLiked
        ? p.likes.filter(id => id !== user?.id)
        : [...(p.likes || []), user?.id as string]
    }))
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
      if (!res.ok) throw new Error()
      if (!isLiked) addToast(`ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚ÂÃƒâ€šÃ‚Â¤ÃƒÆ’Ã‚Â¯Ãƒâ€šÃ‚Â¸Ãƒâ€šÃ‚Â Liked ${authorName}'s post`)
    } catch {
      setLikedPosts(prev => { const s = new Set(prev); isLiked ? s.add(postId) : s.delete(postId); return s })
    }
  }

  const handleShare = async (post: Post) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`)
      addToast('ÃƒÆ’Ã‚Â°Ãƒâ€¦Ã‚Â¸ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Link copied to clipboard!')
    } catch { addToast('Link copied!') }
  }

  const handleViewStory = (story: Story) => {
    if (story.isOwn) {
      router.push('/stories/create')
      return
    }
    router.push(`/stories/${story.id}`)
    setViewedStories(prev => new Set(prev).add(story.id))
    setActiveStory(story)
  }

  const userAvatar = user?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || 'U')}&background=8B5CF6&color=fff`

  const AccountMenu = () => (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.95 }}
      className="absolute bottom-full mb-3 left-0 right-0 bg-black/85 backdrop-blur-2xl border border-white/20 rounded-[1.8rem] shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden z-[200]"
    >
      <div className="p-4 border-b border-white/10 bg-gradient-to-br from-purple-500/10 to-pink-500/10">
        <div className="flex items-center gap-3">
          <img src={userAvatar} className="w-10 h-10 rounded-full border-2 border-purple-500/50 object-cover" alt="" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm truncate">{user?.name}</p>
            <p className="text-gray-400 text-xs truncate">@{user?.username}</p>
          </div>
          <CheckCircle2 size={15} className="text-purple-400 shrink-0" />
        </div>
      </div>
      <div className="py-2">
        {[
          { icon: UserPlus,    label: 'Add existing account',  fn: () => {} },
          { icon: ShieldCheck, label: 'Privacy & Safety',       fn: () => router.push('/settings') },
          { icon: Settings,    label: 'Settings',               fn: () => router.push('/settings') },
          { icon: HelpCircle,  label: 'Help Center',            fn: () => {} },
        ].map(({ icon: Icon, label, fn }) => (
          <button key={label} onClick={() => { fn(); setShowAccountMenu(false) }}
            className="w-full flex items-center gap-3 px-5 py-3 hover:bg-white/5 text-sm font-medium group transition-colors">
            <Icon size={15} className="text-gray-500 group-hover:text-purple-400 transition-colors" />
            <span className="group-hover:text-white transition-colors">{label}</span>
          </button>
        ))}
      </div>
      <button
        onClick={() => { logout?.(); setShowAccountMenu(false) }}
        className="w-full p-4 border-t border-white/10 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-bold flex items-center justify-center gap-2"
      >
        <LogOut size={14} /> Log out @{user?.username}
      </button>
    </motion.div>
  )

  if (loading || !user) return (
    <div className="h-screen bg-[#050505] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 text-sm font-medium">Loading MannygramÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-purple-500/30 overflow-x-hidden">

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[180px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-pink-600/5 rounded-full blur-[160px]" />
      </div>

      <div className="fixed top-4 right-4 z-[300] flex flex-col gap-2 max-w-xs w-full">
        <AnimatePresence>
          {toasts.map(n => (
            <motion.div key={n.id}
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              className={`px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 backdrop-blur-xl border text-sm font-bold ${
                n.type === 'error'
                  ? 'bg-red-500/20 border-red-500/30 text-red-300'
                  : 'bg-white/10 border-white/20 text-white'
              }`}
            >
              <div className={`w-2 h-2 rounded-full animate-pulse ${n.type === 'error' ? 'bg-red-400' : 'bg-purple-400'}`} />
              {n.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {activeStory && (
          <StoryViewer story={activeStory} onClose={() => setActiveStory(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedUser && (
          <ProfileModal
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            onNavigate={id => { router.push(`/profile/${id}`); setSelectedUser(null) }}
          />
        )}
      </AnimatePresence>

      <CreatePostModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        user={user}
        onPostCreated={post => {
          setPosts(prev => [post, ...prev])
          addToast('ÃƒÆ’Ã‚Â°Ãƒâ€¦Ã‚Â¸Ãƒâ€¦Ã‚Â¡ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ Post published!')
        }}
      />

      <div className="max-w-[1300px] mx-auto flex relative z-10">

        <aside className="hidden md:flex w-[80px] lg:w-[275px] h-screen sticky top-0 flex-col justify-between py-4 px-3 border-r border-white/10">
          <div className="space-y-1">
            <motion.div
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => router.push('/')}
              className="flex items-center justify-center lg:justify-start gap-3 px-3 py-3 mb-2 cursor-pointer"
            >
              <div className="relative w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-[0_0_28px_rgba(168,85,247,0.7)] border border-white/30">
                <span className="text-xl font-black italic text-white leading-none">M</span>
                <motion.div
                  className="absolute inset-0 rounded-full bg-white/20"
                  animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 3.5, repeat: Infinity }}
                />
              </div>
              <span className="hidden lg:block font-black text-xl bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
                Mannygram
              </span>
            </motion.div>

            {NAV_ITEMS.map(item => (
              <motion.button
                key={item.label}
                whileHover={{ x: 4 }} whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (item.label === 'Profile') router.push(`/profile/${user?.id || ''}`)
                  else router.push(item.href)
                }}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-full hover:bg-white/8 transition-all group"
              >
                <item.icon size={25} className="text-gray-400 group-hover:text-white transition-colors shrink-0" />
                <span className="hidden lg:block text-[18px] font-normal text-gray-300 group-hover:text-white transition-colors">
                  {item.label}
                </span>
              </motion.button>
            ))}

            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setShowPostModal(true)}
              className="w-full mt-3 bg-gradient-to-r from-purple-600 to-pink-600 py-3.5 rounded-full font-black text-lg shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:shadow-[0_0_50px_rgba(168,85,247,0.7)] transition-all flex items-center justify-center gap-2"
            >
              <PenSquare size={20} className="lg:hidden" />
              <span className="hidden lg:inline">Post</span>
            </motion.button>
          </div>

          <div className="relative px-1">
            <AnimatePresence>{showAccountMenu && <AccountMenu />}</AnimatePresence>
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={() => setShowAccountMenu(!showAccountMenu)}
              className="w-full flex items-center gap-3 p-3 rounded-full hover:bg-white/10 transition-all"
            >
              <div className="relative shrink-0">
                <img src={userAvatar} className="w-10 h-10 rounded-full border-2 border-purple-500/40 object-cover" alt="" />
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#050505]" />
              </div>
              <div className="hidden lg:block flex-1 text-left min-w-0">
                <p className="font-bold text-sm truncate">{user.name}</p>
                <p className="text-gray-500 text-xs truncate">@{user.username}</p>
              </div>
              <MoreHorizontal size={16} className="hidden lg:block text-gray-500 shrink-0" />
            </motion.button>
          </div>
        </aside>

        <main className="flex-1 max-w-[600px] border-r border-white/10 min-h-screen pb-24 md:pb-8">

          <header className="md:hidden sticky top-0 z-50 bg-black/65 backdrop-blur-2xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowAccountMenu(!showAccountMenu)} className="relative">
              <img src={userAvatar} className="w-9 h-9 rounded-full border-2 border-purple-500/40 object-cover" alt="" />
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-purple-500 rounded-full border-2 border-[#050505] shadow-[0_0_8px_rgba(168,85,247,0.9)]" />
            </motion.button>

            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }}
              onClick={() => router.push('/')}
              className="relative w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-[0_0_22px_rgba(168,85,247,0.7)] border border-white/30 cursor-pointer"
            >
              <span className="text-xl font-black italic text-white leading-none">M</span>
              <motion.div
                className="absolute inset-0 rounded-full bg-white/20"
                animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            </motion.div>

            <motion.button whileTap={{ scale: 0.9 }} onClick={() => router.push('/settings')}>
              <Settings size={22} className="text-gray-400" />
            </motion.button>
          </header>

          <AnimatePresence>
            {showAccountMenu && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm"
                onClick={() => setShowAccountMenu(false)}
              >
                <motion.div
                  initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                  className="absolute inset-y-0 left-0 w-72 bg-[#0d0d0d] border-r border-white/10 flex flex-col"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="p-6 pb-4 border-b border-white/10 bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                    <div className="relative w-fit mb-4">
                      <img src={userAvatar} className="w-14 h-14 rounded-full border-2 border-purple-500/50 object-cover" alt="" />
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0d0d0d]" />
                    </div>
                    <p className="font-bold text-base">{user.name}</p>
                    <p className="text-gray-400 text-sm">@{user.username}</p>
                    <div className="flex gap-5 mt-3 text-sm">
                      <span><b className="text-white">{user?.following?.length || 0}</b> <span className="text-gray-500">Following</span></span>
                      <span><b className="text-white">{user?.followers?.length || 0}</b> <span className="text-gray-500">Followers</span></span>
                    </div>
                  </div>
                  <div className="flex-1 p-3 overflow-y-auto">
                    {NAV_ITEMS.map(item => (
                      <button key={item.label}
                        onClick={() => {
                          if (item.label === 'Profile') router.push(`/profile/${user?.id || ''}`)
                          else router.push(item.href)
                          setShowAccountMenu(false)
                        }}
                        className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-full hover:bg-white/5 text-left transition-colors"
                      >
                        <item.icon size={22} className="text-gray-400" />
                        <span className="font-medium text-[15px] text-gray-200">{item.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="p-4 border-t border-white/10 space-y-1">
                    <button onClick={() => { router.push('/settings'); setShowAccountMenu(false) }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-full text-sm font-medium text-gray-300 transition-colors">
                      <Settings size={18} /> Settings
                    </button>
                    <button onClick={() => logout?.()}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 rounded-full text-sm font-bold text-red-400 transition-colors">
                      <LogOut size={18} /> Log out
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="sticky top-0 md:top-0 z-40 bg-black/55 backdrop-blur-2xl border-b border-white/10">
            <div className="flex">
              {(['For You', 'Following'] as const).map(tab => {
                const key = tab === 'For You' ? 'forYou' : 'following'
                return (
                  <button key={tab} onClick={() => setActiveTab(key as any)}
                    className="flex-1 py-[18px] hover:bg-white/5 transition-colors relative">
                    <span className={`text-[15px] ${activeTab === key ? 'font-black text-white' : 'text-gray-500'}`}>{tab}</span>
                    {activeTab === key && (
                      <motion.div layoutId="tab-underline"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-[0_0_12px_rgba(168,85,247,0.8)]" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-b border-white/10 py-4 px-4 bg-gradient-to-b from-white/[0.015] to-transparent">
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
              {stories.map(story => {
                const isViewed = viewedStories.has(story.id)
                const avatar = story.isOwn
                  ? userAvatar
                  : story.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(story.user.name)}&background=8B5CF6&color=fff`

                return (
                  <motion.button
                    key={story.id}
                    whileHover={{ scale: 1.07, y: -2 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleViewStory(story)}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <div className={`p-[2.5px] rounded-full bg-gradient-to-tr ${isViewed ? 'from-gray-700 to-gray-600' : story.gradient} shadow-lg ${!isViewed && !story.isOwn ? 'shadow-[0_0_14px_rgba(168,85,247,0.35)]' : ''}`}>
                      <div className="p-[2px] bg-[#050505] rounded-full">
                        <div className="relative w-[58px] h-[58px]">
                          <img
                            src={avatar}
                            className="w-full h-full rounded-full object-cover"
                            alt={story.user.name}
                          />
                          {story.isOwn && (
                            <div className="absolute bottom-0 right-0 w-5 h-5 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center border-2 border-[#050505] shadow-lg">
                              <Plus size={11} />
                            </div>
                          )}
                          {isViewed && !story.isOwn && (
                            <div className="absolute inset-0 rounded-full bg-black/30" />
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium truncate max-w-[64px] text-center leading-tight">
                      {story.isOwn ? 'Your Story' : story.user.name.split(' ')[0]}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="border-b border-white/10 px-4 py-4">
            <div className="flex gap-3 items-start">
              <img src={userAvatar} className="w-10 h-10 rounded-full border border-white/15 shrink-0 mt-0.5 object-cover" alt="" />
              <div className="flex-1">
                <motion.button
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setShowPostModal(true)}
                  className="w-full text-left text-gray-500 text-[15px] py-2 hover:text-gray-400 transition-colors"
                >
                  What's happening?!
                </motion.button>
                <div className="flex items-center justify-between pt-3 border-t border-white/8 mt-1">
                  <div className="flex gap-0.5">
                    {[ImageIcon, Film, BarChart2, Smile].map((Icon, i) => (
                      <motion.button key={i} whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
                        onClick={() => setShowPostModal(true)}
                        className="p-2 hover:bg-purple-500/12 rounded-full transition text-purple-400 hover:text-purple-300">
                        <Icon size={19} />
                      </motion.button>
                    ))}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => setShowPostModal(true)}
                    className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-bold text-sm shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_32px_rgba(168,85,247,0.6)] transition-all"
                  >
                    <PenSquare size={14} /> Post
                  </motion.button>
                </div>
              </div>
            </div>
          </div>

          <div>
            {loadingPosts ? (
              <div className="flex justify-center py-16">
                <Loader2 className="animate-spin h-9 w-9 text-purple-500" />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-20 px-8">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                >
                  <Sparkles size={56} className="mx-auto mb-5 text-purple-500/40" />
                </motion.div>
                <p className="text-lg font-bold text-gray-400 mb-2">No posts yet</p>
                <p className="text-gray-600 text-sm mb-7">Be the first to share something amazing! ÃƒÆ’Ã‚Â¢Ãƒâ€¦Ã¢â‚¬Å“Ãƒâ€šÃ‚Â¨</p>
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setShowPostModal(true)}
                  className="px-7 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-bold shadow-[0_0_24px_rgba(168,85,247,0.4)]"
                >
                  Create first post
                </motion.button>
              </div>
            ) : (
              <>
                {posts.map(post => (
                  <PostCard
                    key={post._id}
                    post={post}
                    currentUserId={user?.id || ''}
                    onLike={handleLike}
                    onShare={handleShare}
                    onUserClick={setSelectedUser}
                    onPostClick={id => router.push(`/post/${id}`)}
                  />
                ))}
                <div className="py-10 text-center text-gray-700 text-sm font-medium">
                  You're all caught up ÃƒÆ’Ã‚Â¢Ãƒâ€¦Ã¢â‚¬Å“ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ
                </div>
              </>
            )}
          </div>
        </main>

        <aside className="hidden xl:block w-[350px] p-5 space-y-4">
          <div className="sticky top-5 space-y-4">
            <div className="bg-white/[0.05] backdrop-blur-xl border border-white/10 rounded-full px-5 py-3 flex items-center gap-3 focus-within:border-purple-500/60 focus-within:shadow-[0_0_22px_rgba(168,85,247,0.2)] transition-all">
              <Search size={16} className="text-gray-600 shrink-0" />
              <input
                className="bg-transparent outline-none text-sm w-full placeholder-gray-600"
                placeholder="Search Mannygram"
                onKeyDown={e => {
                  const v = (e.target as HTMLInputElement).value.trim()
                  if (e.key === 'Enter' && v) router.push(`/search?q=${encodeURIComponent(v)}`)
                }}
              />
            </div>

            <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-[1.5rem] overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <h2 className="text-lg font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Trending
                </h2>
                <motion.button whileTap={{ scale: 0.9 }}
                  onClick={() => loadPosts(true)}
                  className="p-2 hover:bg-white/5 rounded-full transition">
                  <RefreshCw size={14} className={`text-gray-500 ${refreshing ? 'animate-spin' : ''}`} />
                </motion.button>
              </div>
              <div className="divide-y divide-white/5">
                {[
                  { cat: 'Technology', topic: '#MannygramNextGen', posts: '1.2M', color: 'from-purple-500' },
                  { cat: 'Tech & AI',  topic: '#AIRevolution',     posts: '820K', color: 'from-blue-500'   },
                  { cat: 'Design',     topic: '#Glassmorphism',    posts: '450K', color: 'from-pink-500'   },
                  { cat: 'Technology', topic: '#WebDev2025',       posts: '340K', color: 'from-green-500'  },
                ].map((t, i) => (
                  <motion.button key={i} whileHover={{ x: 4 }}
                    onClick={() => router.push(`/search?q=${encodeURIComponent(t.topic)}`)}
                    className="w-full px-5 py-3.5 text-left hover:bg-white/5 transition-colors group relative overflow-hidden"
                  >
                    <div className={`absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-b ${t.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                    <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-0.5">{t.cat}</p>
                    <p className="font-bold text-sm text-white/90 group-hover:text-purple-300 transition-colors">{t.topic}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{t.posts} posts</p>
                  </motion.button>
                ))}
              </div>
              <div className="px-5 py-3.5 border-t border-white/5">
                <button onClick={() => router.push('/explore')} className="text-purple-400 text-sm font-bold hover:text-purple-300 transition-colors">
                  Show more ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-black/75 backdrop-blur-2xl border-t border-white/15 flex items-center justify-around z-50 shadow-[0_-8px_32px_rgba(0,0,0,0.5)]">
        {NAV_ITEMS.slice(0, 5).map(item => (
          <motion.button key={item.label} whileTap={{ scale: 0.82 }}
            onClick={() => {
              if (item.label === 'Profile') router.push(`/profile/${user?.id || ''}`)
              else router.push(item.href)
            }}
            className="relative p-3">
            <item.icon size={24} className="text-gray-500 hover:text-white transition-colors" />
          </motion.button>
        ))}
      </div>

      {/* Mobile FAB */}
      <motion.button
        whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
        onClick={() => setShowPostModal(true)}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full shadow-[0_0_40px_rgba(168,85,247,0.75)] flex items-center justify-center z-40 border border-white/25"
      >
        <Plus size={26} />
      </motion.button>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}