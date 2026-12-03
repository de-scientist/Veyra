# JB Mercantile — Phase 15 SEO Audit & Implementation Report

**Date:** 2026-12-03  
**Canonical Domain:** `https://jbmercantile.co.ke`  
**Scope:** `apps/web/lib/seo.ts`, `apps/web/app/layout.tsx`, `apps/web/app/robots.ts`, `apps/web/app/sitemap.ts`, public storefront routes, and rendered HTML verification.

---

## 1. Technical SEO Audit Findings & Remediations

| ID | Severity | Affected File | Observed Issue | Fix Implemented | Verification | Status |
|---|---|---|---|---|---|---|
| SEO-1 | **P1** | `layout.tsx`, `page.tsx`, `sitemap.ts`, `shop/page.tsx`, `products/[slug]/page.tsx`, `categories/[slug]/page.tsx`, `collections/[slug]/page.tsx` | Hardcoded fallback domain `https://jb.example.com` duplicated across 7 files | Created centralized `apps/web/lib/seo.ts` with canonical default `https://jbmercantile.co.ke` | `seo.test.ts` (7/7) + live rendered `<link rel="canonical">` on 12/12 routes | **FIXED** |
| SEO-2 | **P1** | `apps/web/app/layout.tsx` | `alternates: { canonical: '/' }` on root layout caused child routes without explicit canonicals to inherit `/` | Removed root-level `alternates.canonical`; each indexable route sets its own canonical via `buildPageMetadata` | Live DOM check on 12/12 public routes | **FIXED** |
| SEO-3 | **P1** | `apps/web/app/sitemap.ts` | Prerendered statically (`○`), capped at 48 products, and erroneously included `/login`, `/register`, and `/search` | Set `export const dynamic = 'force-dynamic'`; added paginated `getAllPublicProducts()` in `lib/storefront.ts`; excluded all private/auth/search routes; included `/categories`, `/about`, `/contact`, `/faq`, and policy pages | `GET /sitemap.xml` -> HTTP 200, valid XML, 43 canonical URLs, 0 private routes | **FIXED** |
| SEO-4 | **P1** | `apps/web/app/robots.ts` | Missing `sitemap` and `host` directives; `/login`, `/register`, `/returns`, `/search` not disallowed | Added `sitemap: https://jbmercantile.co.ke/sitemap.xml`, `host`, explicit public allows (including `/llms.txt`), and private disallows | `GET /robots.txt` -> HTTP 200, includes `Sitemap:` and `/admin/` disallow | **FIXED** |
| SEO-5 | **P2** | `shop/page.tsx`, `categories/[slug]/page.tsx`, `collections/[slug]/page.tsx` | Faceted filter combinations could be indexed as duplicate content; missing `BreadcrumbList` and `CollectionPage` JSON-LD | Emitted `robots: { index: false, follow: true }` when facet filters are active; added `BreadcrumbList` and `CollectionPage` JSON-LD | Live DOM check on `/shop`, `/categories/kitchen-appliances` | **FIXED** |
| SEO-6 | **P2** | `products/[slug]/page.tsx` | Title appended `| JB Mercantile` manually (duplicating root template); Product JSON-LD lacked `sku`, `url`, `Offer` vs `AggregateOffer` distinction, and conditional `AggregateRating` | Migrated to `buildPageMetadata` + `buildProductJsonLd` (KES currency, live `InStock`/`OutOfStock`, genuine-only `AggregateRating`) | `seo.test.ts` + live DOM on `/products/jikoni-electric-kettle` | **FIXED** |

---

## 2. Route Classification & Live Verification Matrix

### Public Indexable Routes (12/12 PASS in Headless Chrome)

| Route | HTTP | Canonical URL | JSON-LD Types | Indexable |
|---|---|---|---|---|
| `/` | 200 | `https://jbmercantile.co.ke` | `Organization+OnlineStore`, `WebSite` | Yes |
| `/shop` | 200 | `https://jbmercantile.co.ke/shop` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList`, `CollectionPage` | Yes |
| `/categories` | 200 | `https://jbmercantile.co.ke/categories` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList` | Yes |
| `/categories/[slug]` | 200 | `https://jbmercantile.co.ke/categories/kitchen-appliances` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList`, `CollectionPage` | Yes |
| `/products/[slug]` | 200 | `https://jbmercantile.co.ke/products/jikoni-electric-kettle` | `Organization+OnlineStore`, `WebSite`, `Product`, `BreadcrumbList` | Yes |
| `/about` | 200 | `https://jbmercantile.co.ke/about` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList`, `AboutPage` | Yes |
| `/contact` | 200 | `https://jbmercantile.co.ke/contact` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList`, `ContactPage` | Yes |
| `/faq` | 200 | `https://jbmercantile.co.ke/faq` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList`, `FAQPage` | Yes |
| `/shipping-policy` | 200 | `https://jbmercantile.co.ke/shipping-policy` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList` | Yes |
| `/returns-policy` | 200 | `https://jbmercantile.co.ke/returns-policy` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList` | Yes |
| `/privacy-policy` | 200 | `https://jbmercantile.co.ke/privacy-policy` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList` | Yes |
| `/terms-and-conditions` | 200 | `https://jbmercantile.co.ke/terms-and-conditions` | `Organization+OnlineStore`, `WebSite`, `BreadcrumbList` | Yes |

### Non-Indexable / Private / Transactional Routes (7/7 PASS)

`/login`, `/register`, `/cart`, `/checkout`, `/search`, `/returns`, `/wishlist` all emit `<meta name="robots" content="noindex, ...">` (verified in live rendered DOM). `/account/*` and `/admin/*` emit `noindex, nofollow` at layout level.

---

## 3. Search Console & Bing Webmaster Readiness

- **Status:** **PENDING OWNER ACTION** (domain `jbmercantile.co.ke` is not yet resolving publicly).
- **Post-DNS Steps Required by Owner:**
  1. Verify `jbmercantile.co.ke` domain property in Google Search Console via Cloudflare DNS TXT record.
  2. Submit `https://jbmercantile.co.ke/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
  3. Run URL Inspection on `/`, `/shop`, `/categories`, and a live product URL to validate rich results (`Product`, `BreadcrumbList`, `FAQPage`).
