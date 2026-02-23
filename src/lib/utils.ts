/**
 * API BASE URL UTILITY
 * 
 * This ensures all API calls work on both:
 * - Development (localhost)
 * - Production (Vercel deployed URL)
 * - Mobile devices
 */

/**
 * Get the base URL for API calls
 * Works in both client and server components
 */
export function getBaseUrl(): string {
  // Browser (client-side)
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  
  // Server-side
  // Vercel
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  
  // Netlify
  if (process.env.NETLIFY) {
    return process.env.URL || 'http://localhost:3000'
  }
  
  // Custom production URL
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL
  }
  
  // Development fallback
  return 'http://localhost:3000'
}

/**
 * Build an absolute URL for API calls
 * Usage: apiUrl('/api/stories')
 */
export function apiUrl(path: string): string {
  // Remove leading slash if present to avoid double slashes
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  
  // If we're in the browser and the path is relative, just return it
  // Next.js will handle it correctly
  if (typeof window !== 'undefined') {
    return cleanPath
  }
  
  // For server-side, return absolute URL
  return `${getBaseUrl()}${cleanPath}`
}

/**
 * Fetch wrapper that automatically uses the correct base URL
 */
export async function apiFetch(path: string, options?: RequestInit) {
  const url = typeof window !== 'undefined' ? path : apiUrl(path)
  
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
}

export default getBaseUrl