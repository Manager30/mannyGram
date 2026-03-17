import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Providers } from '@/components/providers/Providers'
import PushNotificationBanner from '@/components/PushNotificationBanner'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://manny-gram.vercel.app'
const APP_NAME = 'MannyGram'
const APP_DESCRIPTION = 'Share photos, videos and stories instantly. Connect with friends, discover moments, and express yourself on MannyGram — the social platform built for real connections.'

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),

  title: {
    default: 'MannyGram — Share Your World',
    template: '%s | MannyGram',
  },
  description: APP_DESCRIPTION,
  keywords: [
    'MannyGram', 'social media', 'photo sharing', 'video sharing', 'stories',
    'instagram alternative', 'share photos', 'social network', 'connect with friends',
    'reels', 'moments', 'social app', 'photo app', 'story sharing', 'real connections',
    'mannygram app', 'photo social network', 'short videos', 'viral content'
  ],
  authors: [{ name: 'MannyGram', url: APP_URL }],
  creator: 'MannyGram',
  publisher: 'MannyGram',
  category: 'Social Media',
  classification: 'Social Networking',

  // ── Open Graph (Facebook, WhatsApp, LinkedIn) ──
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: APP_URL,
    siteName: APP_NAME,
    title: 'MannyGram — Share Your World',
    description: APP_DESCRIPTION,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'MannyGram — Share Your World',
        type: 'image/png',
      },
      {
        url: '/og-image-square.png',
        width: 1200,
        height: 1200,
        alt: 'MannyGram',
        type: 'image/png',
      },
    ],
  },

  // ── Twitter / X Card ──
  twitter: {
    card: 'summary_large_image',
    site: '@mannygram',
    creator: '@mannygram',
    title: 'MannyGram — Share Your World',
    description: APP_DESCRIPTION,
    images: ['/og-image.png'],
  },

  // ── Robots / Crawlers ──
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // ── Icons ──
  icons: {
    icon: [
      { url: '/icon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/icon-32x32.png',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: '#000000' },
    ],
  },

  // ── PWA manifest ──
  manifest: '/manifest.json',

  // ── Verification (add your codes when you have them) ──
  verification: {
    google: 'googlec34c32718b19ca38',
    // yandex: '',
    // yahoo: '',
    // bing: process.env.BING_SITE_VERIFICATION || '',
  },

  // ── Alternate / canonical ──
  alternates: {
    canonical: APP_URL,
    languages: {
      'en-US': APP_URL,
    },
  },

  // ── App links ──
  appLinks: {
    web: {
      url: APP_URL,
      should_fallback: true,
    },
  },

  // ── Other ──
  referrer: 'origin-when-cross-origin',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
    { media: '(prefers-color-scheme: light)', color: '#000000' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* PWA iOS */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="MannyGram" />
        {/* MS Tiles */}
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="msapplication-TileImage" content="/icon-144x144.png" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        {/* Extra crawlers */}
        <meta name="rating" content="general" />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="3 days" />
        <meta name="distribution" content="global" />
        <meta name="coverage" content="worldwide" />
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'MannyGram',
              url: process.env.NEXT_PUBLIC_APP_URL || 'https://manny-gram.vercel.app',
              description: 'Share photos, videos and stories instantly. Connect with friends and discover moments on MannyGram.',
              applicationCategory: 'SocialNetworkingApplication',
              operatingSystem: 'Web, iOS, Android',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              featureList: ['Photo sharing', 'Video stories', 'Real-time notifications', 'Messaging', 'Social feed'],
              screenshot: '/og-image.png',
              author: { '@type': 'Organization', name: 'MannyGram' },
            }),
          }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
        <PushNotificationBanner />
      </body>
    </html>
  )
}