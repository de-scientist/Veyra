import type { MetadataRoute } from 'next';

import { canonicalUrl } from '../lib/seo';
import { getAllPublicProducts, getCategories, getCollections } from '../lib/storefront';

/**
 * Dynamic XML sitemap generated from live catalogue data.
 *
 * Includes only canonical public indexable pages:
 * - Static storefront, discovery, guide, and policy routes (no fake lastmod).
 * - Active categories and collections.
 * - Published backend products only (`source !== 'fallback'`) so unpurchasable
 *   local preview items are never submitted as live inventory.
 */
export const dynamic = 'force-dynamic';

const STATIC_PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '/', changeFrequency: 'daily', priority: 1.0 },
  { path: '/shop', changeFrequency: 'daily', priority: 0.9 },
  { path: '/categories', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/guides', changeFrequency: 'weekly', priority: 0.75 },
  { path: '/guides/footwear-sizing-and-care', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/guides/fashion-fit-and-care', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/guides/shopping-with-mpesa-in-kenya', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.65 },
  { path: '/shipping-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/returns-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms-and-conditions', changeFrequency: 'monthly', priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, collections, products] = await Promise.all([
    getCategories().catch(() => []),
    getCollections().catch(() => []),
    getAllPublicProducts().catch(() => []),
  ]);

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map((route) => ({
    url: canonicalUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const seen = new Set(entries.map((e) => e.url));

  for (const category of categories) {
    const url = canonicalUrl(`/categories/${category.slug}`);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      changeFrequency: 'daily',
      priority: 0.8,
    });
  }

  for (const collection of collections) {
    const url = canonicalUrl(`/collections/${collection.slug}`);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      changeFrequency: 'weekly',
      priority: 0.75,
    });
  }

  // Only include live backend-published products in the sitemap.
  // Fallback preview items (`source === 'fallback'`) are excluded.
  for (const product of products) {
    if (product.source === 'fallback') continue;
    const url = canonicalUrl(`/products/${product.slug}`);
    if (seen.has(url)) continue;
    seen.add(url);
    const updated = product.createdAt ? new Date(product.createdAt) : null;
    entries.push({
      url,
      ...(updated && !Number.isNaN(updated.getTime()) ? { lastModified: updated } : {}),
      changeFrequency: 'daily',
      priority: 0.85,
    });
  }

  return entries;
}
