'use client';

/**
 * Browser-side storefront reads with automatic local fallback.
 * Server pages use `lib/storefront.ts`; interactive client components
 * (header navigation, search suggestions) use these lightweight fetchers
 * against the same public `/catalog/*` API and fall back cleanly to the local
 * fallback catalogue when the backend is unavailable or returns empty.
 */

import { resolveApiBaseUrl } from './env';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_COLLECTIONS,
  getFallbackSuggestions,
} from './fallback-catalogue';

export type NavCategory = { slug: string; name: string; parentSlug: string | null; pillar: string };

type CategoryNode = {
  slug: string;
  name: string;
  parentId: string | null;
  children: CategoryNode[];
};

function flatten(nodes: CategoryNode[], pillar: string, parentSlug: string | null, out: NavCategory[]): NavCategory[] {
  for (const node of nodes) {
    out.push({ slug: node.slug, name: node.name, parentSlug, pillar });
    flatten(node.children, pillar, node.slug, out);
  }
  return out;
}

async function get<T>(path: string): Promise<T | null> {
  const apiBaseUrl = resolveApiBaseUrl();
  if (!apiBaseUrl) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${apiBaseUrl}/api/v1${path}`, {
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: T };
    return body?.data ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function fallbackNavCategories(): NavCategory[] {
  return FALLBACK_CATEGORIES.map((category) => ({
    slug: category.slug,
    name: category.name,
    parentSlug: category.parentSlug ?? null,
    pillar: category.department,
  }));
}

/** Flat category list with pillar + parent slugs for navigation grouping. */
export async function getNavCategories(): Promise<NavCategory[]> {
  const tree = await get<CategoryNode[]>('/catalog/categories');
  if (!tree || tree.length === 0) return fallbackNavCategories();
  const out: NavCategory[] = [];
  for (const pillar of tree) {
    out.push({ slug: pillar.slug, name: pillar.name, parentSlug: null, pillar: pillar.slug });
    flatten(pillar.children, pillar.slug, pillar.slug, out);
  }
  return out.length > 0 ? out : fallbackNavCategories();
}

export type NavCollection = { slug: string; name: string };

/** Live collections for navigation (names + slugs only; no secrets). */
export async function getNavCollections(): Promise<NavCollection[]> {
  const rows = await get<Array<{ slug: string; name: string }>>('/catalog/collections');
  if (!rows || rows.length === 0) {
    return FALLBACK_COLLECTIONS.map((col) => ({ slug: col.slug, name: col.name }));
  }
  return rows.map((row) => ({ slug: row.slug, name: row.name }));
}

export type Suggestion = { type: 'product' | 'category' | 'collection'; label: string; href: string };

export async function getSuggestions(query: string): Promise<Suggestion[]> {
  if (query.trim().length < 2) return [];
  const remote = await get<Suggestion[]>(`/catalog/suggest?q=${encodeURIComponent(query.trim())}`);
  if (remote && remote.length > 0) return remote;
  return getFallbackSuggestions(query);
}
