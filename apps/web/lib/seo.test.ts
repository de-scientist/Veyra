import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import robots from '../app/robots';
import sitemap from '../app/sitemap';
import { JB_CONTACT_ALL_PHONES } from './business-contact';
import { BUYING_GUIDES, getGuideBySlug } from './guides';
import {
  BRAND_NAME,
  CANONICAL_DOMAIN,
  buildAboutPageJsonLd,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildContactPageJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  buildSiteVerificationMetadata,
  buildWebPageJsonLd,
  buildWebsiteJsonLd,
  canonicalUrl,
  organizationId,
  toAbsoluteAssetUrl,
  websiteId,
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
      expect(toAbsoluteAssetUrl('/JB%20Shoes/sample.jpeg')).toBe(`${CANONICAL_DOMAIN}/JB%20Shoes/sample.jpeg`);
      expect(toAbsoluteAssetUrl('https://res.cloudinary.com/demo/a.jpg')).toBe('https://res.cloudinary.com/demo/a.jpg');
    } finally {
      if (prev !== undefined) process.env.NEXT_PUBLIC_APP_URL = prev;
    }
  });

  it('builds indexable metadata with canonical URL, absolute OG image, and Twitter cards', () => {
    const meta = buildPageMetadata({
      title: 'Shop All Products',
      description: 'Browse available products.',
      path: '/shop',
      image: '/JB%20Clothing/shirt.jpeg',
    });
    expect(meta.alternates?.canonical).toContain('/shop');
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.openGraph?.siteName).toBe(BRAND_NAME);
    const ogImages = meta.openGraph?.images as Array<{ url: string }>;
    expect(ogImages[0]?.url).toMatch(/^https?:\/\//);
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

  it('emits unified Organization + OnlineStore + WebSite JSON-LD with verified Kenya/M-Pesa/KES facts', () => {
    const org = buildOrganizationJsonLd();
    const site = buildWebsiteJsonLd();
    expect(org['@type']).toEqual(['Organization', 'OnlineStore']);
    expect(org['@id']).toBe(organizationId());
    expect(org.name).toBe('JB Mercantile');
    expect(org.currenciesAccepted).toBe('KES');
    expect(org.paymentAccepted).toBe('M-Pesa');
    expect(org.telephone).toBe('+254751627215');
    expect(org.email).toBe('infor@jbmercantile.co.ke');
    expect(org.contactPoint).toHaveLength(JB_CONTACT_ALL_PHONES.length);

    expect(site['@id']).toBe(websiteId());
    expect(site.publisher).toEqual({ '@id': organizationId() });
  });

  it('links WebPage, AboutPage, ContactPage, and Article JSON-LD to the Organization and WebSite @ids', () => {
    const webPage = buildWebPageJsonLd({ name: 'FAQ', description: 'FAQ', path: '/faq' });
    expect(webPage.isPartOf).toEqual({ '@id': websiteId() });
    expect(webPage.about).toEqual({ '@id': organizationId() });

    const about = buildAboutPageJsonLd();
    expect(about.mainEntity).toEqual({ '@id': organizationId() });
    expect(about.isPartOf).toEqual({ '@id': websiteId() });

    const contact = buildContactPageJsonLd();
    expect(contact.mainEntity).toEqual({ '@id': organizationId() });

    const article = buildArticleJsonLd({
      title: 'Footwear Guide',
      description: 'Shoe sizing and care',
      path: '/guides/footwear-sizing-and-care',
      datePublished: '2026-12-08',
    });
    expect(article['@type']).toBe('Article');
    expect(article.author).toEqual({ '@id': organizationId() });
    expect(article.publisher).toEqual({ '@id': organizationId() });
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
    expect(offers.seller).toEqual({ '@id': organizationId() });
  });

  it('emits OutOfStock and normalized image URLs for fallback preview products', () => {
    const fallbackProduct: Product = {
      ...SAMPLE_PRODUCT,
      source: 'fallback',
      images: ['/JB%20Clothing/sample.jpeg'],
      variants: [{ ...SAMPLE_PRODUCT.variants[0], inStock: false }],
    };
    const schema = buildProductJsonLd(fallbackProduct);
    expect((schema.images as undefined) ?? schema.image).toEqual([canonicalUrl('/JB%20Clothing/sample.jpeg')]);
    const offers = schema.offers as Record<string, unknown>;
    expect(offers.availability).toBe('https://schema.org/OutOfStock');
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

describe('Technical SEO: robots.ts, sitemap.ts, guides & llms files', () => {
  it('robots() separates search, AI retrieval, and bulk scraper crawlers while protecting private paths', () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(config.sitemap).toContain('/sitemap.xml');

    const aiSearchRule = rules.find((r) => Array.isArray(r.userAgent) && r.userAgent.includes('OAI-SearchBot'));
    expect(aiSearchRule).toBeDefined();
    expect(aiSearchRule?.allow).toContain('/llms.txt');
    expect(aiSearchRule?.allow).toContain('/guides');
    expect(aiSearchRule?.disallow).toContain('/checkout/');

    const scraperRule = rules.find((r) => Array.isArray(r.userAgent) && r.userAgent.includes('CCBot'));
    expect(scraperRule?.disallow).toEqual(['/']);
  });

  it('sitemap() includes static public + guide routes without fake lastModified dates on static pages', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain(canonicalUrl('/'));
    expect(urls).toContain(canonicalUrl('/shop'));
    expect(urls).toContain(canonicalUrl('/guides'));
    for (const guide of BUYING_GUIDES) {
      expect(urls).toContain(canonicalUrl(`/guides/${guide.slug}`));
    }
    const homeEntry = entries.find((e) => e.url === canonicalUrl('/'));
    expect(homeEntry?.lastModified).toBeUndefined();
    expect(urls.every((u) => !u.includes('/admin') && !u.includes('/checkout'))).toBe(true);
  });

  it('guides registry has unique slugs and valid lookup', () => {
    const slugs = BUYING_GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const guide of BUYING_GUIDES) {
      expect(getGuideBySlug(guide.slug)?.title).toBe(guide.title);
      expect(guide.directAnswer.length).toBeGreaterThan(40);
      expect(guide.sections.length).toBeGreaterThan(0);
    }
  });

  it('llms.txt and llms-full.txt publish verified JB Mercantile facts with no placeholder domains', () => {
    const publicDir = path.resolve(__dirname, '../public');
    for (const file of ['llms.txt', 'llms-full.txt']) {
      const content = fs.readFileSync(path.join(publicDir, file), 'utf8');
      expect(content).toContain('https://jbmercantile.co.ke');
      expect(content).toContain('infor@jbmercantile.co.ke');
      expect(content).toContain('+254 751 627215');
      expect(content).not.toContain('veyra.example.com');
      expect(content).not.toContain('localhost');
    }
  });

  it('buildSiteVerificationMetadata emits Google and Bing tokens only when explicitly set', () => {
    expect(buildSiteVerificationMetadata({})).toBeUndefined();
    expect(buildSiteVerificationMetadata({ NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: '   ' })).toBeUndefined();
    const both = buildSiteVerificationMetadata({
      NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: ' google-token-123 ',
      NEXT_PUBLIC_BING_SITE_VERIFICATION: 'bing-token-456',
      AUTH_SECRET: 'must-never-leak',
    });
    expect(both).toEqual({
      google: 'google-token-123',
      other: { 'msvalidate.01': 'bing-token-456' },
    });
    expect(JSON.stringify(both)).not.toContain('must-never-leak');
  });
});
