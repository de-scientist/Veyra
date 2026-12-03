import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FALLBACK_PRODUCTS } from './fallback-catalogue';
import {
  discoverProducts,
  getCategories,
  getCollections,
  getProductBySlug,
  resetStorefrontRuntimeCaches,
} from './storefront';

const VALID_BACKEND_PRODUCT = {
  id: 'be-prod-1',
  slug: 'live-backend-sneaker',
  name: 'Live Backend Leather Sneaker',
  shortDescription: 'Live database product',
  description: 'Managed in PostgreSQL backend.',
  brand: 'JB Mercantile',
  category: { id: 'cat-1', name: 'Sneakers', slug: 'sneakers', parentId: null },
  department: 'footwear',
  featured: true,
  newArrival: false,
  price: 6499,
  compareAtPrice: null,
  images: [{ url: 'https://res.cloudinary.com/demo/image/upload/live-shoe.jpg', altText: 'Live backend sneaker' }],
  variants: [
    {
      id: 'be-var-1',
      sku: 'LIVE-001',
      name: 'EU 42',
      price: 6499,
      compareAtPrice: null,
      attributes: { 'Shoe Size': '42' },
      availableQuantity: 8,
      inStock: true,
    },
  ],
  rating: { average: 4.8, count: 5 },
  createdAt: '2026-11-01T10:00:00Z',
};

function mockJsonResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe('Backend-first storefront product retrieval (States A, B, C, D)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetStorefrontRuntimeCaches();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('State A: prefers valid backend products and backend prices without mixing fallback products', async () => {
    globalThis.fetch = vi.fn().mockImplementation(() =>
      mockJsonResponse({
        data: {
          products: [VALID_BACKEND_PRODUCT],
          pagination: { page: 1, pageSize: 24, total: 1, totalPages: 1 },
          facets: [],
          priceBuckets: [],
        },
      }),
    );

    const result = await discoverProducts({});
    expect(result.source).toBe('backend');
    expect(result.total).toBe(1);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe('be-prod-1');
    expect(result.items[0].price).toBe(6499);
    expect(result.items[0].source).toBe('backend');
    expect(result.items[0].images).toEqual(['https://res.cloudinary.com/demo/image/upload/live-shoe.jpg']);
  });

  it('State A: does not mix fallback products when a search query returns 0 matches on a populated backend', async () => {
    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('q=nonexistent')) {
        return mockJsonResponse({
          data: {
            products: [],
            pagination: { page: 1, pageSize: 24, total: 0, totalPages: 1 },
            facets: [],
            priceBuckets: [],
          },
        });
      }
      // Probe `/catalog/products?pageSize=1` reports populated backend store.
      return mockJsonResponse({
        data: {
          products: [VALID_BACKEND_PRODUCT],
          pagination: { page: 1, pageSize: 1, total: 1, totalPages: 1 },
          facets: [],
          priceBuckets: [],
        },
      });
    });

    const result = await discoverProducts({ q: 'nonexistent' });
    expect(result.source).toBe('backend');
    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it('State B: falls back to the complete local catalogue when the backend returns an empty collection', async () => {
    globalThis.fetch = vi.fn().mockImplementation(() =>
      mockJsonResponse({
        data: {
          products: [],
          pagination: { page: 1, pageSize: 24, total: 0, totalPages: 1 },
          facets: [],
          priceBuckets: [],
        },
      }),
    );

    const result = await discoverProducts({});
    expect(result.source).toBe('fallback');
    expect(result.total).toBe(FALLBACK_PRODUCTS.length);
    expect(result.items.every((p) => p.source === 'fallback')).toBe(true);
  });

  it('State C: falls back cleanly when the backend fails or is unreachable and activates cooldown', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    globalThis.fetch = fetchMock;

    const first = await discoverProducts({});
    expect(first.source).toBe('fallback');
    expect(first.total).toBe(FALLBACK_PRODUCTS.length);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Subsequent call during cooldown skips redundant network call.
    const second = await discoverProducts({ department: 'footwear' });
    expect(second.source).toBe('fallback');
    expect(second.total).toBe(23);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const categories = await getCategories();
    expect(categories.length).toBeGreaterThan(5);
    const collections = await getCollections();
    expect(collections.length).toBeGreaterThan(2);
  });

  it('State D: rejects malformed backend payloads without crashing and serves the fallback catalogue', async () => {
    globalThis.fetch = vi.fn().mockImplementation(() =>
      mockJsonResponse({
        data: {
          products: [{ id: 123, broken: true }],
          pagination: { page: 1, pageSize: 24, total: 1, totalPages: 1 },
        },
      }),
    );

    const result = await discoverProducts({});
    expect(result.source).toBe('fallback');
    expect(result.total).toBe(FALLBACK_PRODUCTS.length);
  });

  it('getProductBySlug prefers backend product, and resolves fallback slug only when backend is unavailable/empty', async () => {
    globalThis.fetch = vi.fn().mockImplementation(() => mockJsonResponse({ data: VALID_BACKEND_PRODUCT }));
    const live = await getProductBySlug('live-backend-sneaker');
    expect(live?.id).toBe('be-prod-1');
    expect(live?.price).toBe(6499);
    expect(live?.source).toBe('backend');

    resetStorefrontRuntimeCaches();
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network down'));
    const fallbackSlug = FALLBACK_PRODUCTS[0].slug;
    const fallback = await getProductBySlug(fallbackSlug);
    expect(fallback?.id).toBe(FALLBACK_PRODUCTS[0].id);
    expect(fallback?.source).toBe('fallback');
  });
});
