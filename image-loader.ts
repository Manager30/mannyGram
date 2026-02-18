/**
 * Custom Image Loader for Next.js Image Optimization
 * 
 * This loader can be customized to work with different CDN providers
 * like Cloudinary, AWS CloudFront, or custom CDN solutions
 */

interface ImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

/**
 * Default image loader using Next.js built-in optimization
 */
export function defaultImageLoader({ src, width, quality }: ImageLoaderProps): string {
  const params = new URLSearchParams({
    url: src,
    w: width.toString(),
    q: (quality || 75).toString(),
  });
  
  return `/_next/image?${params.toString()}`;
}

/**
 * AWS CloudFront image loader
 */
export function cloudFrontLoader({ src, width, quality }: ImageLoaderProps): string {
  const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL;
  
  if (!cdnUrl) {
    return defaultImageLoader({ src, width, quality });
  }
  
  // Handle absolute URLs
  if (src.startsWith('http')) {
    return src;
  }
  
  return `${cdnUrl}${src}?w=${width}&q=${quality || 75}`;
}

/**
 * Cloudinary image loader
 */
export function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  
  if (!cloudName) {
    return defaultImageLoader({ src, width, quality });
  }
  
  // Handle absolute URLs
  if (src.startsWith('http')) {
    return src;
  }
  
  const transformations = [
    `w_${width}`,
    `q_${quality || 'auto'}`,
    'f_auto', // Auto format (WebP/AVIF when supported)
    'c_limit', // Limit size, don't upscale
  ].join(',');
  
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transformations}${src}`;
}

/**
 * Get the appropriate image loader based on environment
 */
export function getImageLoader(): typeof defaultImageLoader {
  const cdnProvider = process.env.NEXT_PUBLIC_CDN_PROVIDER;
  
  switch (cdnProvider) {
    case 'cloudfront':
      return cloudFrontLoader;
    case 'cloudinary':
      return cloudinaryLoader;
    default:
      return defaultImageLoader;
  }
}

/**
 * Generate blurhash placeholder
 * This is a placeholder function - implement actual blurhash if needed
 */
export function generateBlurDataURL(width: number = 10, height: number = 10): string {
  // Simple gradient placeholder
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgb(99,102,241);stop-opacity:0.1" />
          <stop offset="100%" style="stop-color:rgb(168,85,247);stop-opacity:0.1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)" />
    </svg>
  `;
  
  const base64 = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}

/**
 * Get optimized image sizes for responsive images
 */
export const IMAGE_SIZES = {
  thumbnail: { width: 150, height: 150 },
  small: { width: 400, height: 400 },
  medium: { width: 800, height: 800 },
  large: { width: 1200, height: 1200 },
  xlarge: { width: 1920, height: 1920 },
};

/**
 * Get device sizes for srcset generation
 */
export const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];

/**
 * Allowed image MIME types
 */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
];

/**
 * Allowed video MIME types
 */
export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

/**
 * Max file sizes (in bytes)
 */
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB