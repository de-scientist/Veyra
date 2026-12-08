import type { MetadataRoute } from 'next';

import { canonicalUrl, getSiteUrl } from '../lib/seo';

const PUBLIC_ALLOW_PATHS = [
  '/',
  '/shop',
  '/categories',
  '/categories/',
  '/collections/',
  '/products/',
  '/guides',
  '/guides/',
  '/about',
  '/contact',
  '/faq',
  '/shipping-policy',
  '/returns-policy',
  '/privacy-policy',
  '/terms-and-conditions',
  '/llms.txt',
  '/llms-full.txt',
];

const PRIVATE_DISALLOW_PATHS = [
  '/admin/',
  '/account/',
  '/checkout/',
  '/cart/',
  '/wishlist/',
  '/order-confirmation/',
  '/returns',
  '/login',
  '/register',
  '/search',
  '/api/',
];

/**
 * Tiered crawler access policy:
 * 1. Search indexing crawlers (Googlebot, Bingbot, Applebot): full public access.
 * 2. AI search & retrieval crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot,
 *    Claude-SearchBot): full public access so JB Mercantile can be accurately
 *    discovered and cited in answer engines.
 * 3. Bulk/unattributed scraping bots (CCBot, Bytespider): disallowed.
 * 4. Private, authenticated, transactional, and internal API routes: disallowed
 *    for all crawlers (enforced by backend auth + noindex, not robots.txt alone).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ['Googlebot', 'Bingbot', 'Applebot'],
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
      {
        userAgent: ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot'],
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
      {
        userAgent: ['CCBot', 'Bytespider'],
        disallow: ['/'],
      },
      {
        userAgent: '*',
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
    ],
    sitemap: canonicalUrl('/sitemap.xml'),
    host: getSiteUrl(),
  };
}
