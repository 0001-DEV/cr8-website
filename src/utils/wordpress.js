const WP_API_BASE = (import.meta.env.VITE_WP_API_URL || '/wp-json/wp/v2').replace(/\/$/, '')

export const FALLBACK_POSTS = [
  {
    id: 1,
    slug: 'travel-and-tourism-shouldnt-be-that-serious',
    title: "Travel and tourism shouldn't be that serious.",
    excerpt: 'Reimagining travel storytelling with warmth, playfulness, and human connection.',
    contentHtml: '<p>Reimagining travel storytelling with warmth, playfulness, and human connection.</p>',
    date: '19 Jul, 2026',
    readTime: '3 mins read',
    meta: '19 Jul, 2026 • 3 mins read',
    image: '/assets/Natura Ad Campaign_Mobile Wallpaper.webp',
    author: 'Xtreme Cr8tivity',
    categories: ['Branding'],
    isFallback: true,
  },
  {
    id: 2,
    slug: 'unblanding-an-archaic-gym-brand-system',
    title: 'Unblanding an archaic gym brand system.',
    excerpt: 'Breaking away from generic fitness clichés to build an unmistakable visual identity.',
    contentHtml: '<p>Breaking away from generic fitness clichés to build an unmistakable visual identity.</p>',
    date: '07 Jul, 2026',
    readTime: '2 mins read',
    meta: '07 Jul, 2026 • 2 mins read',
    image: '/assets/Asset 1.webp',
    author: 'Xtreme Cr8tivity',
    categories: ['Identity'],
    isFallback: true,
  },
  {
    id: 3,
    slug: 'how-xtreme-cr8tivity-ended-an-era-of-boring-memorabilia',
    title: 'How Xtreme Cr8tivity ended an era of boring, unintentional commemorative memorabilia.',
    excerpt: 'Turning milestone awards and corporate memorabilia into sculptural keepsakes.',
    contentHtml: '<p>Turning milestone awards and corporate memorabilia into sculptural keepsakes.</p>',
    date: '08 Jun, 2026',
    readTime: '3 mins read',
    meta: '08 Jun, 2026 • 3 mins read',
    image: '/assets/NIGERIAN_BREWERIES_GOLD_AWARD_RENDER_5.webp',
    author: 'Xtreme Cr8tivity',
    categories: ['Design'],
    isFallback: true,
  },
  {
    id: 4,
    slug: 'the-necessity-of-digitalization-and-not-just-aesthetics',
    title: 'The necessity of digitalization and not just aesthetics.',
    excerpt: 'Why modern brands need cohesive digital systems, not just surface-level polish.',
    contentHtml: '<p>Why modern brands need cohesive digital systems, not just surface-level polish.</p>',
    date: '21 May, 2026',
    readTime: '5 mins read',
    meta: '21 May, 2026 • 5 mins read',
    image: '/assets/RENDER 21.webp',
    author: 'Xtreme Cr8tivity',
    categories: ['Strategy'],
    isFallback: true,
  },
]

function decodeHtml(html = '') {
  if (!html) return ''
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = html
    return textarea.value
  }
  return html
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
}

function stripHtml(html = '') {
  return decodeHtml(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim())
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  const day = String(date.getDate()).padStart(2, '0')
  const month = date.toLocaleString('en-US', { month: 'short' })
  const year = date.getFullYear()
  return `${day} ${month}, ${year}`
}

function estimateReadTime(html = '') {
  const text = stripHtml(html)
  const words = text ? text.split(/\s+/).length : 0
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} ${minutes === 1 ? 'min' : 'mins'} read`
}

function extractFirstImageFromHtml(html = '') {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return match ? match[1] : null
}

export function normalizeWpPost(wpPost) {
  const title = stripHtml(wpPost?.title?.rendered || 'Untitled')
  const contentHtml = wpPost?.content?.rendered || ''
  const excerpt = stripHtml(wpPost?.excerpt?.rendered || '')
  const date = formatDate(wpPost?.date)
  const readTime = estimateReadTime(contentHtml || excerpt)
  const meta = date ? `${date} • ${readTime}` : readTime

  const embeddedMedia = wpPost?._embedded?.['wp:featuredmedia']?.[0]
  const featuredImage =
    embeddedMedia?.source_url ||
    embeddedMedia?.media_details?.sizes?.full?.source_url ||
    embeddedMedia?.media_details?.sizes?.large?.source_url ||
    embeddedMedia?.media_details?.sizes?.medium_large?.source_url ||
    extractFirstImageFromHtml(contentHtml) ||
    '/assets/Natura Ad Campaign_Mobile Wallpaper.webp'

  const author = wpPost?._embedded?.author?.[0]?.name || 'Xtreme Cr8tivity'
  const terms = wpPost?._embedded?.['wp:term']?.[0] || []
  const categories = terms
    .filter((term) => term && term.name && term.name.toLowerCase() !== 'uncategorized')
    .map((term) => decodeHtml(term.name))

  return {
    id: wpPost.id,
    slug: wpPost.slug || String(wpPost.id),
    title,
    excerpt,
    contentHtml,
    date,
    readTime,
    meta,
    image: featuredImage,
    author,
    categories,
    isFallback: false,
  }
}

export async function fetchWpPosts({ perPage = 12, page = 1, signal } = {}) {
  const url = `${WP_API_BASE}/posts?_embed&per_page=${perPage}&page=${page}&status=publish`
  const response = await fetch(url, {
    signal,
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`WordPress API returned ${response.status}`)
  }

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('WordPress API did not return JSON')
  }

  const data = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('Unexpected WordPress posts response')
  }

  const totalPages = Number(response.headers.get('X-WP-TotalPages')) || 1
  const totalPosts = Number(response.headers.get('X-WP-Total')) || data.length

  return {
    posts: data.map(normalizeWpPost),
    totalPages,
    totalPosts,
  }
}

export async function fetchWpPostBySlugOrId(slugOrId, { signal } = {}) {
  if (!slugOrId) return null

  const isNumericId = /^\d+$/.test(String(slugOrId))
  const url = isNumericId
    ? `${WP_API_BASE}/posts/${slugOrId}?_embed`
    : `${WP_API_BASE}/posts?slug=${encodeURIComponent(slugOrId)}&_embed`

  const response = await fetch(url, {
    signal,
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`WordPress API returned ${response.status}`)
  }

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('WordPress API did not return JSON')
  }

  const data = await response.json()
  const rawPost = isNumericId ? data : Array.isArray(data) ? data[0] : null
  return rawPost ? normalizeWpPost(rawPost) : null
}
