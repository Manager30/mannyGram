# Component Updates Required - Image Proxy Integration

## Critical Updates for External Image Display

### 1. 🎯 News/Sports API Components

**Files to Update:**
- `src/components/feed/TrendingPanel.tsx` - Shows external news images
- `src/components/feed/PostCard.tsx` - May show external media URLs
- `src/app/(main)/sports/page.tsx` - Sports images from external APIs

**Pattern to Apply:**

```tsx
// BEFORE (current - causes CORS errors)
{articles.map(article => (
  <div key={article.id}>
    <img src={article.image} alt={article.title} />
  </div>
))}

// AFTER (with proxy)
import { getProxiedImageUrl } from '@/lib/image-utils'

{articles.map(article => (
  <div key={article.id}>
    <img src={getProxiedImageUrl(article.image)} alt={article.title} />
  </div>
))}
```

---

### 2. 👤 User Profile Components

**Files to Update:**
- `src/components/account/AccountSwitcher.tsx` - User avatars
- `src/app/(main)/profile/page.tsx` - Profile pictures
- Any component showing user avatars from external URLs

**Pattern to Apply:**

```tsx
// BEFORE
<img src={user.avatar} className="w-10 h-10 rounded-full" />

// AFTER
import { getProxiedImageUrl } from '@/lib/image-utils'

<img 
  src={getProxiedImageUrl(user.avatar)} 
  className="w-10 h-10 rounded-full"
  onError={(e) => e.currentTarget.src = '/default-avatar.png'}
/>
```

---

### 3. 🎬 Video Thumbnails

**Files to Update:**
- `src/components/feed/PostCard.tsx` - Post preview images
- `src/components/shared/VideoPlayer.tsx` - Video thumbnails
- `src/app/(main)/reels/page.tsx` - Reel thumbnails

**Pattern to Apply:**

```tsx
// BEFORE
<img src={post.thumbnail} alt="preview" />

// AFTER
import { getProxiedImageUrl } from '@/lib/image-utils'

<img 
  src={getProxiedImageUrl(post.thumbnail)} 
  alt="preview"
/>
```

---

## API Fetch Updates

### 4. 🌐 Add Retry Logic to API Calls

**Files to Update:**
- `src/app/(main)/explore/page.tsx` - Trending fetch
- `src/app/(main)/discover/page.tsx` - Discovery fetch
- Any API call that might timeout

**Pattern to Apply:**

```tsx
// BEFORE (no retry)
const [feed, setFeed] = useState([])

useEffect(() => {
  fetch('/api/posts/trending')
    .then(r => r.json())
    .then(data => setFeed(data))
    .catch(err => console.error(err))
}, [])

// AFTER (with retry)
import { fetchWithRetry, detectNetworkErrorType } from '@/lib/network-utils'

const [feed, setFeed] = useState([])

useEffect(() => {
  fetchWithRetry('/api/posts/trending', { 
    timeout: 10000,
    maxRetries: 3 
  })
    .then(r => r.json())
    .then(data => setFeed(data))
    .catch(err => {
      const errorType = detectNetworkErrorType(err)
      console.error(`Failed to fetch trending: ${errorType}`, err)
      setFeed([])
    })
}, [])
```

---

## Error Boundary Updates

### 5. 🛡️ Add Error Boundaries to Feed Sections

**Files to Update:**
- `src/app/(main)/home/page.tsx` - Wrap feed
- `src/app/(main)/explore/page.tsx` - Wrap explore
- `src/app/(main)/discover/page.tsx` - Wrap discover

**Pattern to Apply:**

```tsx
// BEFORE
export default function HomePage() {
  return (
    <div className="home-feed">
      <PostFeed />
      <TrendingPanel />
    </div>
  )
}

// AFTER
import { APIErrorBoundary } from '@/components/ErrorBoundary'

export default function HomePage() {
  return (
    <APIErrorBoundary componentName="HomePage">
      <div className="home-feed">
        <PostFeed />
        <TrendingPanel />
      </div>
    </APIErrorBoundary>
  )
}
```

---

## Priority Order

### 🔴 CRITICAL (Do First - Fixes CORS Errors)
1. **News/Trending Images** - `TrendingPanel.tsx`
2. **External Article Images** - Any feed showing external images
3. **Sports Images** - Sports page external images

### 🟡 HIGH (Do Second - Improves Reliability)
4. **API Retry Logic** - Explore, Discover, Trending pages
5. **User Avatars** - Profile and user components
6. **Error Boundaries** - Main feed pages

### 🟢 MEDIUM (Polish)
7. **Video Thumbnails** - Reel and post previews
8. **Fallback Images** - Broken image handling

---

## Quick Search & Replace

### Find All img src with External URLs

```bash
# In VS Code, use Ctrl+H to open Find & Replace
# Find: src={.*\.(jpg|jpeg|png|webp|gif|svg)
# Replace: src={getProxiedImageUrl($0)}

# But better: Find manually and check each case
```

### Manual Search Strategy

1. Open Find (Ctrl+F)
2. Search: `src={.*broadwayworld\|src={.*politico\|src={.*external`
3. For each result: Wrap with `getProxiedImageUrl()`
4. Add import: `import { getProxiedImageUrl } from '@/lib/image-utils'`

---

## Validation Checklist

After updating each component:

- [ ] Added `import { getProxiedImageUrl } from '@/lib/image-utils'`
- [ ] Wrapped external URLs: `src={getProxiedImageUrl(url)}`
- [ ] Kept internal URLs as-is: `/api/...` or relative paths
- [ ] Added error handling if needed
- [ ] Tested in browser - no CORS errors
- [ ] Checked Network tab - image-proxy requests work

---

## Example Before/After - News Component

### BEFORE (Current - Has CORS Errors)
```tsx
import React from 'react'

export function TrendingPanel({ articles = [] }) {
  return (
    <div className="trending-panel">
      {articles.map(article => (
        <div key={article.id} className="news-card">
          <img src={article.image} alt={article.title} />
          <h3>{article.title}</h3>
          <p>{article.source}</p>
        </div>
      ))}
    </div>
  )
}
```

### AFTER (Fixed - Uses Proxy)
```tsx
import React from 'react'
import { getProxiedImageUrl } from '@/lib/image-utils'

export function TrendingPanel({ articles = [] }) {
  return (
    <div className="trending-panel">
      {articles.map(article => (
        <div key={article.id} className="news-card">
          <img 
            src={getProxiedImageUrl(article.image)} 
            alt={article.title}
            onError={(e) => e.currentTarget.src = '/default-avatar.png'}
          />
          <h3>{article.title}</h3>
          <p>{article.source}</p>
        </div>
      ))}
    </div>
  )
}
```

---

## Testing Each Component

### For Image Loading
```javascript
// Paste in console of any page
console.log('External images using proxy:')
document.querySelectorAll('img[src*="/api/image-proxy"]').forEach(img => {
  console.log('✅', img.src.slice(0, 50) + '...')
})

console.log('Images NOT using proxy (CORS risk):')
document.querySelectorAll('img[src*="http"]').forEach(img => {
  console.log('❌', img.src.slice(0, 50) + '...')
})
```

### For API Retries
```javascript
// Open DevTools Network tab
// Go offline
// Try to load page
// Check Console - should see "Poll retry 1/3" etc

// Results:
// ✅ Good: Retries appear in console
// ❌ Bad: No retries, immediate error
```

---

## Future Improvements (After Fixes)

- [ ] Use React's `withErrorBoundary` HOC on PostCard
- [ ] Add progressive image loading (blur-up effect)
- [ ] Cache images locally with Service Worker
- [ ] Add image optimization (WebP, lazy loading)
- [ ] Monitor image proxy performance metrics
- [ ] Add CDN caching for frequently accessed images

---

**Priority**: Start with News/Trending images today
**Timeline**: All updates should take 30-60 minutes
**Testing**: Verify on live URL: manny-gram.vercel.app

