import type { Article, Person, WebSite, Organization, BreadcrumbList } from 'schema-dts'

export function generateWebsiteSchema(): WebSite {
  return {
    '@type': 'WebSite',
    '@id': 'https://mannygram.com/#website',
    url: 'https://mannygram.com',
    name: 'MannyGram',
    description: 'The most powerful social media platform. Connect, share, and discover.',
    publisher: {
      '@type': 'Organization',
      '@id': 'https://mannygram.com/#organization',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://mannygram.com/search?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function generateOrganizationSchema(): Organization {
  return {
    '@type': 'Organization',
    '@id': 'https://mannygram.com/#organization',
    name: 'MannyGram',
    url: 'https://mannygram.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://mannygram.com/logo.svg',
      width: 512,
      height: 512,
    },
    sameAs: [
      'https://twitter.com/mannygram',
      'https://instagram.com/mannygram',
      'https://facebook.com/mannygram',
    ],
  }
}

export function generateArticleSchema(post: {
  id: string
  content: string
  createdAt: Date
  author: {
    name: string
    username: string
    image?: string | null
  }
  media?: Array<{ url: string }>
}): Article {
  return {
    '@type': 'Article',
    headline: post.content.substring(0, 110),
    description: post.content.substring(0, 160),
    image: post.media?.[0]?.url || 'https://mannygram.com/og-image.jpg',
    datePublished: post.createdAt.toISOString(),
    dateModified: post.createdAt.toISOString(),
    author: {
      '@type': 'Person',
      name: post.author.name,
      url: `https://mannygram.com/@${post.author.username}`,
      image: post.author.image || undefined,
    },
    publisher: {
      '@type': 'Organization',
      name: 'MannyGram',
      logo: {
        '@type': 'ImageObject',
        url: 'https://mannygram.com/logo.svg',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://mannygram.com/post/${post.id}`,
    },
  }
}

export function generatePersonSchema(user: {
  name: string
  username: string
  bio?: string | null
  image?: string | null
  website?: string | null
}): Person {
  return {
    '@type': 'Person',
    name: user.name,
    alternateName: `@${user.username}`,
    description: user.bio || undefined,
    image: user.image || undefined,
    url: `https://mannygram.com/@${user.username}`,
    ...(user.website && {
      sameAs: [user.website],
    }),
  }
}

export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function jsonLdScript(data: any) {
  return {
    __html: JSON.stringify({
      '@context': 'https://schema.org',
      ...data,
    }),
  }
}