/**
 * MANNYGRAM CORE UTILITIES & CONFIGURATION
 * ----------------------------------------
 * Includes: Pusher Server, Prisma Singleton, UI Helpers, 
 * Social Formatting, and Validation logic.
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { PrismaClient } from '@prisma/client';
// import Pusher from 'pusher' // Uncomment for production

// --- 1. REAL-TIME ENGINE (PUSHER) ---

/*
export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
})
*/

// Mock engine for development
export const pusherServer = {
  trigger: async () => console.log('⚡ MannyGram: Pusher not configured yet'),
}

// --- 2. DATABASE ENGINE (PRISMA SINGLETON) ---

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Human-readable Prisma error handler
 */
export function handlePrismaError(error: any): string {
  const errorMap: Record<string, string> = {
    P2002: 'This unique identifier is already taken.',
    P2025: 'The requested record vanished into the void.',
    P2003: 'Relationship conflict detected.',
  };
  return errorMap[error.code] || 'Something went wrong with the neural link (Database).';
}

// --- 3. UI, STYLING & MANNYGRAM THEME ---

/**
 * Merges Tailwind classes intelligently
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generate a random MannyGram signature gradient
 */
export function getRandomColor(): string {
  const colors = [
    'from-purple-600 to-blue-500', // Signature Manny
    'from-pink-500 to-orange-400', // Sunset
    'from-green-400 to-cyan-500', // Matrix
    'from-yellow-400 to-red-500', // Heat
    'from-indigo-500 to-purple-800',// Deep Space
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

export function absoluteUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${path}`;
}

// --- 4. CONTENT FORMATTING ---

/**
 * High-performance Relative Time formatter (MannyGram Style)
 */
export function formatRelativeTime(date: Date | string | number): string {
  const d = new Date(date);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d`;
  
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Formats counts (Likes/Followers) using compact notation (e.g. 1.2M)
 */
export function formatCount(num: number): string {
  return Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num);
}

/**
 * Extracts hashtags and @mentions from content
 */
export function extractTags(text: string) {
  const hashtags = text.match(/#(\w+)/g)?.map(t => t.slice(1)) || [];
  const mentions = text.match(/@(\w+)/g)?.map(m => m.slice(1)) || [];
  return { hashtags, mentions };
}

// --- 5. CORE SYSTEM UTILITIES ---

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function generateId(): string {
  return crypto.randomUUID();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_]{3,30}$/.test(username);
}

export function truncate(str: string, length: number): string {
  return str.length <= length ? str : str.slice(0, length) + '...';
}

/**
 * Prevents rapid-fire function execution
 */
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number) {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}