import React from 'react'
import Image from 'next/image'

/**
 * Image utilities for loading external images safely
 */

/**
 * Proxies an external image URL through our image proxy endpoint
 * This avoids CORS issues with external images
 */
export function getProxiedImageUrl(url: string | undefined): string {
  if (!url) return '/default-avatar.png'

  if (url.startsWith('/') || (typeof window !== 'undefined' && url.startsWith(window.location.origin))) {
    return url
  }

  if (url.startsWith('data:')) {
    return url
  }

  try {
    return `/api/image-proxy?url=${encodeURIComponent(url)}`
  } catch {
    return '/default-avatar.png'
  }
}

/**
 * Image loader component wrapper with fallback
 */
export function ImageWithFallback({
  src,
  alt,
  className,
  fallback = '/default-avatar.png',
  ...props
}: {
  src?: string
  alt: string
  className?: string
  fallback?: string
  [key: string]: any
}) {
  const [error, setError] = React.useState(false)

  const imageUrl = error ? fallback : getProxiedImageUrl(src)

  return (
    <Image
      src={imageUrl}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      unoptimized
      fill={props.fill ?? true}
      {...props}
    />
  )
}
