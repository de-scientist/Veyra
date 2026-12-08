import { describe, expect, it } from 'vitest';

import type { Product } from './catalog';
import { buildMerchantFeedItems, isMerchantEligibleProduct } from './merchant-feed';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    slug: 'leather-oxford-shoes',
    name: 'Leather Oxford Shoes',
    shortDescription: 'Formal leather shoes in black.',
    description: 'Hand-finished leather oxford shoes for formal occasions.',
    price: 5500,
    images: ['/images/oxford.jpg'],
    variants: [
      {
        id: 'var-1',
        name: 'Size 42',
        sku: 'JBM-FTW-OXF-42',
        price: 5500,
        inStock: true,
        availableQuantity: 5,
        attributes: { size: '42' },
      },
    ],
    productType: 'footwear',
    department: 'footwear',
    brand: 'JB Mercantile',
    featured: false,
    newArrival: false,
    status: 'ACTIVE',
    createdAt: '2026-12-01T00:00:00Z',
    category: 'Formal Shoes',
    source: 'backend',
    ...overrides,
  };
}

describe('Google Merchant Center feed eligibility', () => {
  it('excludes fallback preview products completely', () => {
    const fallback = makeProduct({ id: 'fb-1', source: 'fallback' });
    expect(isMerchantEligibleProduct(fallback)).toBe(false);
    expect(buildMerchantFeedItems([fallback])).toEqual([]);
  });

  it('excludes backend products missing images or valid positive KES price', () => {
    expect(isMerchantEligibleProduct(makeProduct({ images: [] }))).toBe(false);
    expect(isMerchantEligibleProduct(makeProduct({ price: 0 }))).toBe(false);
  });

  it('maps eligible backend products with KES pricing and canonical URLs', () => {
    const items = buildMerchantFeedItems([makeProduct()]);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: 'prod-1',
      title: 'Leather Oxford Shoes',
      link: 'https://jbmercantile.co.ke/products/leather-oxford-shoes',
      image_link: 'https://jbmercantile.co.ke/images/oxford.jpg',
      availability: 'in_stock',
      price: '5500.00 KES',
      condition: 'new',
      brand: 'JB Mercantile',
    });
  });
});
