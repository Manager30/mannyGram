import { Metadata } from 'next';

/**
 * SEO Metadata Utilities
 * Provides functions to generate optimized metadata for different pages
 */

const APP_NAME = 'MannyGram';
const APP_DESCRIPTION = 'A powerful, durable social media platform connecting people through stories, posts, and real-time interactions.';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://mannygram.com';
const APP_DOMAIN = new URL(APP_URL).hostname;

interface MetadataProps {
  title?: string;
  description?: string;
  image?: string;
  noIndex?: boolean;
  type?: 'website' | 'article' | 'profile';
  publishedTime?: string;
  author?: string;
}

/**
 * Generate base metadata for the application
 */
export function generateBaseMetadata(): Metadata {
  return {
    title: {
      default: APP_NAME,
      template: `%s | ${APP_NAME}`,
    },
    description: APP_DESCRIPTION,
    applicationName: APP_NAME,
    authors: [{ name: APP_NAME }],
    generator: 'Next.js',
    keywords: [
      'social media',
      'photo sharing',
      'video sharing',
      'stories',
      'reels',
      'messaging',
      'social network',
    ],
    referrer: 'origin-when-cross-origin',
    creator: APP_NAME,
    publisher: APP_NAME,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(APP_URL),
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: APP_URL,
      siteName: APP_NAME,
      title: APP_NAME,
      description: APP_DESCRIPTION,
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: APP_NAME,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@mannygram',
      creator: '@mannygram',
      title: APP_NAME,
      description: APP_DESCRIPTION,
      images: ['/og-image.jpg'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/icon.png', type: 'image/png', sizes: '32x32' },
      ],
      apple: [
        { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
    manifest: '/manifest.json',
  };
}

/**
 * Generate metadata for a specific page
 */
export function generateMetadata({
  title,
  description,
  image,
  noIndex = false,
  type = 'website',
  publishedTime,
  author,
}: MetadataProps = {}): Metadata {
  const pageTitle = title ? `${title} | ${APP_NAME}` : APP_NAME;
  const pageDescription = description || APP_DESCRIPTION;
  const pageImage = image || '/og-image.jpg';

  return {
    title: pageTitle,
    description: pageDescription,
    openGraph: {
      type,
      title: pageTitle,
      description: pageDescription,
      images: [
        {
          url: pageImage,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && author ? { authors: [author] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [pageImage],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

/**
 * Generate metadata for user profile pages
 */
export function generateProfileMetadata(
  username: string,
  name: string,
  bio?: string,
  avatar?: string
): Metadata {
  return generateMetadata({
    title: `${name} (@${username})`,
    description: bio || `Follow @${username} on ${APP_NAME}`,
    image: avatar,
    type: 'profile',
  });
}

/**
 * Generate metadata for post pages
 */
export function generatePostMetadata(
  content: string,
  authorName: string,
  authorUsername: string,
  image?: string,
  publishedTime?: string
): Metadata {
  const truncatedContent = content.length > 160 
    ? content.substring(0, 157) + '...' 
    : content;

  return generateMetadata({
    title: `${authorName} on ${APP_NAME}`,
    description: truncatedContent,
    image,
    type: 'article',
    publishedTime,
    author: authorUsername,
  });
}

/**
 * Generate JSON-LD structured data for SEO
 */
export function generateJSONLD(data: any): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    ...data,
  });
}

/**
 * Generate organization JSON-LD
 */
export function generateOrganizationJSONLD() {
  return generateJSONLD({
    '@type': 'Organization',
    name: APP_NAME,
    url: APP_URL,
    logo: `${APP_URL}/logo.png`,
    sameAs: [
      'https://twitter.com/mannygram',
      'https://facebook.com/mannygram',
      'https://instagram.com/mannygram',
    ],
  });
}

/**
 * Generate person JSON-LD for profile pages
 */
export function generatePersonJSONLD(
  name: string,
  username: string,
  image?: string,
  bio?: string
) {
  return generateJSONLD({
    '@type': 'Person',
    name,
    alternateName: `@${username}`,
    url: `${APP_URL}/${username}`,
    image,
    description: bio,
  });
}

/**
 * Generate article JSON-LD for post pages
 */
export function generateArticleJSONLD(
  headline: string,
  authorName: string,
  publishedTime: string,
  image?: string
) {
  return generateJSONLD({
    '@type': 'SocialMediaPosting',
    headline,
    author: {
      '@type': 'Person',
      name: authorName,
    },
    datePublished: publishedTime,
    ...(image ? { image } : {}),
  });
}