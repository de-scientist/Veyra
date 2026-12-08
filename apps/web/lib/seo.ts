import type { Metadata } from 'next';

import {
  JB_CONTACT_ALL_PHONES,
  JB_CONTACT_EMAIL,
  JB_CONTACT_PHONE_BARE,
  JB_CONTACT_PHONE_DISPLAY,
} from './business-contact';
import { CANONICAL_APP_URL, resolveAppBaseUrl } from './env';
import { productInStock, type Product } from './catalog';

/**
 * Centralized SEO, GEO & AEO metadata + structured-data helpers for JB Mercantile.
 *
 * Canonical domain defaults to `https://jbmercantile.co.ke` when
 * `NEXT_PUBLIC_APP_URL` is unset. Only verified business facts are published:
 * brand name, departments, KES currency, M-Pesa checkout, and the confirmed
 * business phone numbers and email from `lib/business-contact.ts`.
 */

export const CANONICAL_DOMAIN = CANONICAL_APP_URL;

export function getSiteUrl(): string {
  return resolveAppBaseUrl(process.env.NEXT_PUBLIC_APP_URL);
}

/**
 * Build Google Search Console and Bing Webmaster Tools verification metadata
 * strictly from explicit `NEXT_PUBLIC_*` environment variables.
 * Never emits placeholder tokens or unrelated environment values.
 */
export function buildSiteVerificationMetadata(
  env: Record<string, string | undefined> = process.env,
): Metadata['verification'] | undefined {
  const google = env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;
  const bing = env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined;
  if (!google && !bing) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { 'msvalidate.01': bing } } : {}),
  };
}

export const SITE_URL = getSiteUrl();

export const BRAND_NAME = 'JB Mercantile';
export const BRAND_DESCRIPTOR = 'Fashion • Footwear • Kitchen & Home';
export const BRAND_DEFAULT_DESCRIPTION =
  'Shop fashion, footwear, kitchenware and everyday home essentials at JB Mercantile. Discover available products, explore our collections and shop conveniently online in Kenya with M-Pesa checkout.';
export const BRAND_OG_IMAGE = '/jb-logo.png';

export function canonicalUrl(path: string): string {
  const base = getSiteUrl();
  if (!path || path === '/') return `${base}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function toAbsoluteAssetUrl(assetPath: string | null | undefined): string {
  if (!assetPath || !assetPath.trim()) return canonicalUrl(BRAND_OG_IMAGE);
  const trimmed = assetPath.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return canonicalUrl(trimmed);
}

export function organizationId(): string {
  return `${getSiteUrl()}/#organization`;
}

export function websiteId(): string {
  return `${getSiteUrl()}/#website`;
}

export function webpageId(path: string): string {
  return `${canonicalUrl(path)}#webpage`;
}

export type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string;
  /** Indexable public pages default to index=true, follow=true. */
  noIndex?: boolean;
  /** For private/auth/transactional pages that should also not be followed. */
  noFollow?: boolean;
  /** Use exact title without appending `| JB Mercantile` (e.g. homepage). */
  absoluteTitle?: boolean;
  openGraphType?: 'website' | 'article';
};

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const url = canonicalUrl(input.path);
  const fullTitle = input.absoluteTitle
    ? input.title
    : `${input.title} | ${BRAND_NAME}`;
  const ogImage = toAbsoluteAssetUrl(input.image);

  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: input.noIndex
      ? { index: false, follow: !input.noFollow }
      : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description: input.description,
      url,
      siteName: BRAND_NAME,
      locale: 'en_KE',
      type: input.openGraphType ?? 'website',
      images: [
        {
          url: ogImage,
          alt: input.imageAlt ?? `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: input.description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd() {
  const base = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'OnlineStore'],
    '@id': organizationId(),
    name: BRAND_NAME,
    slogan: BRAND_DESCRIPTOR,
    description: BRAND_DEFAULT_DESCRIPTION,
    url: base,
    logo: {
      '@type': 'ImageObject',
      url: canonicalUrl(BRAND_OG_IMAGE),
    },
    telephone: JB_CONTACT_PHONE_BARE,
    email: JB_CONTACT_EMAIL,
    areaServed: {
      '@type': 'Country',
      name: 'Kenya',
    },
    currenciesAccepted: 'KES',
    paymentAccepted: 'M-Pesa',
    contactPoint: JB_CONTACT_ALL_PHONES.map((phone) => ({
      '@type': 'ContactPoint',
      telephone: phone.bare,
      email: JB_CONTACT_EMAIL,
      contactType: 'customer service',
      areaServed: 'KE',
      availableLanguage: ['English', 'Swahili'],
    })),
  };
}

export function buildWebsiteJsonLd() {
  const base = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId(),
    name: BRAND_NAME,
    url: base,
    inLanguage: 'en-KE',
    publisher: { '@id': organizationId() },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${base}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
}) {
  const url = canonicalUrl(opts.path);
  return {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'WebPage',
    '@id': webpageId(opts.path),
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: 'en-KE',
    isPartOf: { '@id': websiteId() },
    about: { '@id': organizationId() },
  };
}

export type BreadcrumbItem = { name: string; path: string };

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(
  product: Product,
  opts?: { categoryName?: string | null; departmentName?: string | null },
) {
  const url = canonicalUrl(`/products/${product.slug}`);
  const inStock = productInStock(product);
  const availability = inStock
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';
  const prices = product.variants.map((v) => v.price).filter((p) => Number.isFinite(p) && p > 0);
  const lowPrice = prices.length ? Math.min(...prices) : product.price;
  const highPrice = prices.length ? Math.max(...prices) : product.price;
  const primarySku = product.variants[0]?.sku;
  const images =
    product.images.length > 0
      ? product.images.map((img) => toAbsoluteAssetUrl(img))
      : [canonicalUrl(BRAND_OG_IMAGE)];

  const offers =
    product.variants.length <= 1
      ? {
          '@type': 'Offer',
          url,
          priceCurrency: 'KES',
          price: lowPrice,
          availability,
          itemCondition: 'https://schema.org/NewCondition',
          seller: { '@id': organizationId() },
        }
      : {
          '@type': 'AggregateOffer',
          url,
          priceCurrency: 'KES',
          lowPrice,
          highPrice,
          offerCount: product.variants.length,
          availability,
          itemCondition: 'https://schema.org/NewCondition',
          seller: { '@id': organizationId() },
        };

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description || product.shortDescription,
    url,
    image: images,
    brand: { '@type': 'Brand', name: product.brand || BRAND_NAME },
    category: opts?.categoryName ?? opts?.departmentName ?? undefined,
    mainEntityOfPage: { '@id': webpageId(`/products/${product.slug}`) },
    ...(primarySku ? { sku: primarySku } : {}),
    offers,
  };

  // Only emit AggregateRating when genuine backend review data exists.
  if (
    product.rating &&
    product.rating.count > 0 &&
    typeof product.rating.average === 'number' &&
    product.rating.average > 0
  ) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.rating.average.toFixed(1)),
      reviewCount: product.rating.count,
    };
  }

  return schema;
}

export function buildCollectionPageJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  products: Array<{ slug: string; name: string }>;
}) {
  const url = canonicalUrl(opts.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': webpageId(opts.path),
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: 'en-KE',
    isPartOf: { '@id': websiteId() },
    ...(opts.products.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: opts.products.length,
            itemListElement: opts.products.map((product, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: canonicalUrl(`/products/${product.slug}`),
              name: product.name,
            })),
          },
        }
      : {}),
  };
}

export type FaqItem = { question: string; answer: string };

export function buildFaqJsonLd(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildAboutPageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': webpageId('/about'),
    name: `About ${BRAND_NAME}`,
    description: BRAND_DEFAULT_DESCRIPTION,
    url: canonicalUrl('/about'),
    inLanguage: 'en-KE',
    isPartOf: { '@id': websiteId() },
    mainEntity: { '@id': organizationId() },
  };
}

export function buildContactPageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': webpageId('/contact'),
    name: `Contact ${BRAND_NAME}`,
    description: `Contact ${BRAND_NAME} customer support in Kenya on ${JB_CONTACT_PHONE_DISPLAY}.`,
    url: canonicalUrl('/contact'),
    inLanguage: 'en-KE',
    isPartOf: { '@id': websiteId() },
    mainEntity: { '@id': organizationId() },
  };
}

export function buildArticleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  image?: string | null;
  section?: string;
}) {
  const url = canonicalUrl(opts.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: opts.title,
    description: opts.description,
    url,
    inLanguage: 'en-KE',
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    image: toAbsoluteAssetUrl(opts.image),
    ...(opts.section ? { articleSection: opts.section } : {}),
    author: { '@id': organizationId() },
    publisher: { '@id': organizationId() },
    mainEntityOfPage: { '@id': webpageId(opts.path) },
  };
}
