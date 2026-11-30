import type { MetadataRoute } from 'next'
import { SITE_URL, INDEXABLE } from '@/seo'

// /robots.txt. Until the real domain is set (NEXT_PUBLIC_SITE_URL), crawlers are kept out.
// AI search crawlers (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended) are welcome,
// so the shop can be cited in AI answers.
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/viewer'] },
      { userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'], allow: '/', disallow: ['/admin'] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
