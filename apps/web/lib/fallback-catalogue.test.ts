import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { departments, isFallbackProduct } from './catalog';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_COLLECTIONS,
  FALLBACK_PRODUCTS,
  FALLBACK_SOURCE_ID,
  discoverFallbackProducts,
  getFallbackProductBySlug,
  getFallbackSuggestions,
} from './fallback-catalogue';
import {
  DEPARTMENT_IMAGES,
  EXCLUDED_REFERENCE_ASSETS,
  encodePublicImagePath,
  isTrustedProductImageUrl,
  sanitizeProductImages,
} from './fallback-images';
import { HERO_SLIDES } from './hero-slides';
import { cardBadge, quickAddVariant } from './product-card';

const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

describe('JB Mercantile local fallback catalogue integrity', () => {
  it('contains 65 distinct products (42 fashion + 23 footwear) with unique IDs and slugs', () => {
    expect(FALLBACK_PRODUCTS.length).toBe(65);
    const fashion = FALLBACK_PRODUCTS.filter((p) => p.department === 'fashion');
    const footwear = FALLBACK_PRODUCTS.filter((p) => p.department === 'footwear');
    expect(fashion.length).toBe(42);
    expect(footwear.length).toBe(23);

    const ids = new Set(FALLBACK_PRODUCTS.map((p) => p.id));
    const slugs = new Set(FALLBACK_PRODUCTS.map((p) => p.slug));
    expect(ids.size).toBe(FALLBACK_PRODUCTS.length);
    expect(slugs.size).toBe(FALLBACK_PRODUCTS.length);
  });

  it('maps every fallback product image to a genuine file on disk in apps/web/public', () => {
    const referencedFiles = new Set<string>();
    for (const product of FALLBACK_PRODUCTS) {
      expect(product.images.length).toBeGreaterThanOrEqual(1);
      expect(product.imageAlts?.length).toBe(product.images.length);
      for (let i = 0; i < product.images.length; i += 1) {
        const encodedUrl = product.images[i];
        expect(isTrustedProductImageUrl(encodedUrl)).toBe(true);
        expect(encodedUrl.includes(' ')).toBe(false);
        const decodedRel = decodeURIComponent(encodedUrl).replace(/^\//, '');
        const absPath = path.join(PUBLIC_DIR, decodedRel);
        expect(fs.existsSync(absPath), `Missing image on disk: ${absPath}`).toBe(true);
        referencedFiles.add(decodedRel);
        expect((product.imageAlts?.[i] ?? '').trim().length).toBeGreaterThan(10);
      }
    }
    // 66 product photos referenced (43 clothing + 23 shoes); 1 size chart excluded.
    expect(referencedFiles.size).toBe(66);
    for (const excluded of EXCLUDED_REFERENCE_ASSETS) {
      const excludedRel = `${excluded.folder}/${excluded.filename}`;
      expect(referencedFiles.has(excludedRel)).toBe(false);
      expect(fs.existsSync(path.join(PUBLIC_DIR, excludedRel))).toBe(true);
    }
  });

  it('groups multi-angle photographs of the periwinkle halter jumpsuit into one 2-image gallery', () => {
    const jumpsuit = getFallbackProductBySlug('periwinkle-blue-halter-cutout-wide-leg-jumpsuit');
    expect(jumpsuit).not.toBeNull();
    expect(jumpsuit?.images.length).toBe(2);
    expect(jumpsuit?.imageAlts?.length).toBe(2);
  });

  it('contains zero stock/Unsplash URLs in fallback products, departments, or hero slides', () => {
    const allUrls = [
      ...FALLBACK_PRODUCTS.flatMap((p) => p.images),
      ...departments.map((d) => d.image),
      ...HERO_SLIDES.map((s) => s.image),
      ...Object.values(DEPARTMENT_IMAGES),
    ];
    for (const url of allUrls) {
      expect(url.toLowerCase()).not.toContain('unsplash');
      expect(url.toLowerCase()).not.toContain('picsum');
      expect(url.toLowerCase()).not.toContain('pexels');
      expect(isTrustedProductImageUrl(url)).toBe(true);
      const decodedRel = decodeURIComponent(url).replace(/^\//, '');
      expect(fs.existsSync(path.join(PUBLIC_DIR, decodedRel)), `Missing asset: ${decodedRel}`).toBe(true);
    }
  });

  it('assigns individually researched Kenyan-market prices with distinct product-type tiers and no fabricated discounts or ratings', () => {
    const fashionPrices = new Set(FALLBACK_PRODUCTS.filter((p) => p.department === 'fashion').map((p) => p.price));
    const footwearPrices = new Set(FALLBACK_PRODUCTS.filter((p) => p.department === 'footwear').map((p) => p.price));

    // Must not assign one generic clothing price or one generic shoe price.
    expect(fashionPrices.size).toBeGreaterThan(15);
    expect(footwearPrices.size).toBeGreaterThan(15);

    for (const product of FALLBACK_PRODUCTS) {
      expect(product.price).toBeGreaterThanOrEqual(1500);
      expect(product.price).toBeLessThanOrEqual(6500);
      expect(Number.isInteger(product.price)).toBe(true);
      expect(product.compareAtPrice).toBeUndefined();
      expect(product.rating).toBeUndefined();
      expect(product.productType?.length).toBeGreaterThan(3);
      expect(product.priceResearch).toBeDefined();
      expect(product.priceResearch?.sources.length).toBeGreaterThan(0);
      expect(product.priceResearch?.benchmarkRangeKes).toContain('KSh');
      expect(product.priceResearch?.researchDate).toBe('2026-12-03');
    }

    // Specific footwear types must reflect their distinct market tiers (e.g. corduroy skate < column-heel runners).
    const avgSkate =
      FALLBACK_PRODUCTS.filter((p) => p.category === 'skate-sneakers').reduce((s, p) => s + p.price, 0) / 5;
    const avgRunning =
      FALLBACK_PRODUCTS.filter((p) => p.category === 'running-sneakers').reduce((s, p) => s + p.price, 0) / 3;
    expect(avgRunning).toBeGreaterThan(avgSkate + 1500);
  });

  it('enforces fallback inventory integrity so fallback items can never quick-add or fake live stock', () => {
    for (const product of FALLBACK_PRODUCTS) {
      expect(isFallbackProduct(product)).toBe(true);
      expect(product.fallbackSourceId).toBe(FALLBACK_SOURCE_ID);
      expect(product.variants.every((v) => v.inStock === false)).toBe(true);
      expect(quickAddVariant(product)).toBeNull();
      const badge = cardBadge(product);
      expect(badge === null || badge === 'new').toBe(true);
    }
  });

  it('supports discovery filtering, sorting, pagination, categories, collections, and search suggestions', () => {
    const all = discoverFallbackProducts({}, { pageSize: 24 });
    expect(all.total).toBe(65);
    expect(all.items.length).toBe(24);
    expect(all.totalPages).toBe(3);
    expect(all.facets.length).toBeGreaterThan(0);

    const sneakers = discoverFallbackProducts({ department: 'footwear', sort: 'price-asc' }, { pageSize: 50 });
    expect(sneakers.total).toBe(23);
    expect(sneakers.items[0].price).toBeLessThanOrEqual(sneakers.items[sneakers.items.length - 1].price);

    const corduroy = discoverFallbackProducts({ q: 'corduroy' });
    expect(corduroy.total).toBe(5);

    const capped = discoverFallbackProducts({ department: 'fashion' }, { maxPrice: 2200, pageSize: 50 });
    expect(capped.items.every((p) => p.price <= 2200)).toBe(true);

    expect(FALLBACK_CATEGORIES.length).toBeGreaterThanOrEqual(10);
    expect(FALLBACK_COLLECTIONS.length).toBeGreaterThanOrEqual(3);

    const suggestions = getFallbackSuggestions('jumpsuit');
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.some((s) => s.type === 'product')).toBe(true);
  });

  it('validates and sanitizes product image URLs safely', () => {
    expect(encodePublicImagePath('JB Shoes', 'WhatsApp Image 2026-09-24 at 14.43.00 (2).jpeg')).toBe(
      '/JB%20Shoes/WhatsApp%20Image%202026-09-24%20at%2014.43.00%20(2).jpeg',
    );
    expect(isTrustedProductImageUrl('/JB%20Clothing/test.jpeg')).toBe(true);
    expect(isTrustedProductImageUrl('https://res.cloudinary.com/demo/image/upload/sample.jpg')).toBe(true);
    expect(isTrustedProductImageUrl('https://evil.example.com/phish.jpg')).toBe(false);
    expect(isTrustedProductImageUrl('javascript:alert(1)')).toBe(false);
    expect(isTrustedProductImageUrl('//evil.example.com/a.jpg')).toBe(false);
    expect(isTrustedProductImageUrl('/../etc/passwd')).toBe(false);

    const sanitized = sanitizeProductImages(
      ['https://evil.example.com/x.jpg', 'https://res.cloudinary.com/demo/image/upload/a.jpg'],
      ['bad', 'good alt'],
    );
    expect(sanitized.images).toEqual(['https://res.cloudinary.com/demo/image/upload/a.jpg']);
    expect(sanitized.imageAlts).toEqual(['good alt']);
  });
});
