import { describe, expect, it } from 'vitest';

import {
  BRAND_NAME,
  CANONICAL_DOMAIN,
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  canonicalUrl,
} from './seo';
import type { Product } from './catalog';

const SAMPLE_PRODUCT: Product = {
  id: 'prod-1',
  slug: 'classic-black-hoodie',
  name: 'Classic Black Hoodie',
  shortDescription: 'Brushed cotton hoodie for everyday comfort.',
  description: 'The Classic Black Hoodie pairs brushed cotton with an everyday silhouette.',
  department: 'fashion',
  category: 'men',
  categoryName: 'Men',
  brand: 'JB Mercantile',
  featured: true,
  newArrival: false,
  status: 'ACTIVE',
  price: 2500,
  images: ['https://res.cloudinary.com/demo/image/upload/hoodie.jpg'],
  variants: [
    { id: 'v1', sku: 'HOD-BLK-M', name: 'Black / M', price: 2500, attributes: { Color: 'Black', Size: 'M' }, inStock: true, availableQuantity: 10 },
    { id: 'v2', sku: 'HOD-BLK-L', name: 'Black / L', price: 2700, attributes: { Color: 'Black', Size: 'L' }, inStock: false, availableQuantity: 0 },
  ],
  createdAt: '2026-08-28T09:00:00+03:00',
};

describe('SEO & Structured Data helpers', () => {
  it('uses https://jbmercantile.co.ke as canonical fallback when NEXT_PUBLIC_APP_URL is unset', () => {
    const prev = process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.NEXT_PUBLIC_APP_URL;
    try {
      expect(canonicalUrl('/')).toBe(`${CANONICAL_DOMAIN}/`);
      expect(canonicalUrl('/shop')).toBe(`${CANONICAL_DOMAIN}/shop`);
      expect(canonicalUrl('products/test')).toBe(`${CANONICAL_DOMAIN}/products/test`);
    } finally {
      if (prev !== undefined) process.env.NEXT_PUBLIC_APP_URL = prev;
    }
  });

  it('builds indexable metadata with canonical URL, OG, and Twitter cards', () => {
    const meta = buildPageMetadata({
      title: 'Shop All Products',
      description: 'Browse available products.',
      path: '/shop',
    });
    expect(meta.alternates?.canonical).toContain('/shop');
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.openGraph?.siteName).toBe(BRAND_NAME);
    expect(meta.twitter).toBeDefined();
  });

  it('supports noindex for faceted or private routes', () => {
    const faceted = buildPageMetadata({
      title: 'Filtered',
      description: 'Filtered view',
      path: '/shop',
      noIndex: true,
    });
    expect(faceted.robots).toEqual({ index: false, follow: true });

    const privateMeta = buildPageMetadata({
      title: 'Checkout',
      description: 'Checkout',
      path: '/checkout',
      noIndex: true,
      noFollow: true,
    });
    expect(privateMeta.robots).toEqual({ index: false, follow: false });
  });

  it('emits Organization + OnlineStore JSON-LD with verified Kenya/M-Pesa/KES facts only', () => {
    const org = buildOrganizationJsonLd();
    expect(org['@type']).toEqual(['Organization', 'OnlineStore']);
    expect(org.name).toBe('JB Mercantile');
    expect(org.currenciesAccepted).toBe('KES');
    expect(org.paymentAccepted).toBe('M-Pesa');
    expect(org.telephone).toBe('+254751627215');
    expect(org.email).toBe('infor@jbmercantile.co.ke');
  });

  it('emits Product JSON-LD with KES AggregateOffer and omits AggregateRating when no reviews exist', () => {
    const schema = buildProductJsonLd(SAMPLE_PRODUCT, { categoryName: 'Men', departmentName: 'Fashion' });
    expect(schema['@type']).toBe('Product');
    expect(schema.sku).toBe('HOD-BLK-M');
    expect(schema.aggregateRating).toBeUndefined();
    const offers = schema.offers as Record<string, unknown>;
    expect(offers['@type']).toBe('AggregateOffer');
    expect(offers.priceCurrency).toBe('KES');
    expect(offers.lowPrice).toBe(2500);
    expect(offers.highPrice).toBe(2700);
    expect(offers.availability).toBe('https://schema.org/InStock');
  });

  it('emits single Offer and genuine AggregateRating only when real review data exists', () => {
    const singleVariant: Product = {
      ...SAMPLE_PRODUCT,
      variants: [SAMPLE_PRODUCT.variants[1]], // out of stock
      rating: { average: 4.5, count: 3 },
    };
    const schema = buildProductJsonLd(singleVariant);
    const offers = schema.offers as Record<string, unknown>;
    expect(offers['@type']).toBe('Offer');
    expect(offers.price).toBe(2700);
    expect(offers.availability).toBe('https://schema.org/OutOfStock');
    expect(schema.aggregateRating).toEqual({
      '@type': 'AggregateRating',
      ratingValue: 4.5,
      reviewCount: 3,
    });
  });

  it('builds BreadcrumbList, CollectionPage, and FAQPage JSON-LD cleanly', () => {
    const bc = buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
    ]);
    expect(bc.itemListElement).toHaveLength(2);
    expect(bc.itemListElement[0].position).toBe(1);

    const col = buildCollectionPageJsonLd({
      name: 'Men',
      description: 'Men essentials',
      path: '/categories/men',
      products: [{ slug: 'classic-black-hoodie', name: 'Classic Black Hoodie' }],
    });
    expect(col['@type']).toBe('CollectionPage');
    expect(col.mainEntity?.numberOfItems).toBe(1);

    const faq = buildFaqJsonLd([{ question: 'Do you accept M-Pesa?', answer: 'Yes.' }]);
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toHaveLength(1);
  });
});
