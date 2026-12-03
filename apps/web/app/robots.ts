import type { MetadataRoute } from 'next';

import { canonicalUrl, getSiteUrl } from '../lib/seo';

/**
 * Public catalogue, information, and policy surfaces are crawlable.
 * Private, authenticated, transactional, and internal API routes are disallowed.
 * Note: robots.txt is a crawl directive only — access control is enforced by backend auth.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/shop',
          '/categories',
          '/categories/',
          '/collections/',
          '/products/',
          '/about',
          '/contact',
          '/faq',
          '/shipping-policy',
          '/returns-policy',
          '/privacy-policy',
          '/terms-and-conditions',
          '/llms.txt',
        ],
        disallow: [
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
        ],
      },
    ],
    sitemap: canonicalUrl('/sitemap.xml'),
    host: getSiteUrl(),
  };
}
