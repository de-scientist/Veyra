import type { MetadataRoute } from 'next';

import { canonicalUrl } from '../lib/seo';
import { getAllPublicProducts, getCategories, getCollections } from '../lib/storefront';

/**
 * Dynamic XML sitemap generated from live catalogue data.
 *
 * Includes only canonical public indexable pages (home, shop, category index,
 * business info & policy pages, active categories, collections, and active products).
 * Excludes auth, account, admin, cart, checkout, search, wishlist, and API routes.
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
  { path: '/about', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.65 },
  { path: '/shipping-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/returns-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms-and-conditions', changeFrequency: 'monthly', priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [categories, collections, products] = await Promise.all([
    getCategories().catch(() => []),
    getCollections().catch(() => []),
    getAllPublicProducts().catch(() => []),
  ]);

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map((route) => ({
    url: canonicalUrl(route.path),
    lastModified: now,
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
      lastModified: now,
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
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    });
  }

  for (const product of products) {
    const url = canonicalUrl(`/products/${product.slug}`);
    if (seen.has(url)) continue;
    seen.add(url);
    const updated = product.createdAt ? new Date(product.createdAt) : now;
    entries.push({
      url,
      lastModified: Number.isNaN(updated.getTime()) ? now : updated,
      changeFrequency: 'daily',
      priority: 0.85,
    });
  }

  return entries;
}
