# JB Mercantile — Technical SEO Report

**Canonical Domain:** `https://jbmercantile.co.ke`
**Framework:** Next.js 14 App Router (`apps/web`)

---

## 1. Canonical URL & Domain Architecture

- **Implemented:** `CANONICAL_DOMAIN = 'https://jbmercantile.co.ke'` in `apps/web/lib/seo.ts`; `getSiteUrl()` falls back to `CANONICAL_DOMAIN` when `NEXT_PUBLIC_APP_URL` is unset. `metadataBase` in `apps/web/app/layout.tsx` uses `getSiteUrl()`.
- **Implemented:** `canonicalUrl(path)` and `toAbsoluteAssetUrl(assetPath)` normalize all relative page and image paths to HTTPS canonical URLs.
- **Pending external configuration:** DNS records, HTTPS certificate provisioning, HTTP→HTTPS redirect, and `www`→apex canonical redirect depend on production hosting and domain DNS configuration.

## 2. Robots.txt & Crawler Access (`apps/web/app/robots.ts`)

- **Implemented & Verified:**
  - **Search indexing crawlers** (`Googlebot`, `Bingbot`, `Applebot`): allowed on `/`, `/shop`, `/categories`, `/collections/`, `/products/`, `/guides`, `/about`, `/contact`, `/faq`, policy pages, `/llms.txt`, `/llms-full.txt`.
  - **AI search/retrieval crawlers** (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`): allowed on the same public discovery surfaces.
  - **Bulk/unattributed scraping crawlers** (`CCBot`, `Bytespider`): disallowed (`/`).
  - **Private/transactional/API routes** (`/admin/`, `/account/`, `/checkout/`, `/cart/`, `/wishlist/`, `/order-confirmation/`, `/returns`, `/login`, `/register`, `/search`, `/api/`): disallowed for all crawlers. Note: `robots.txt` is a crawl directive only; access control is enforced by backend auth and `noindex, nofollow`.

## 3. XML Sitemap (`apps/web/app/sitemap.ts`)

- **Implemented & Verified:**
  - Static public routes (`/`, `/shop`, `/categories`, `/guides`, `/guides/*`, `/about`, `/contact`, `/faq`, `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions`) are included without fake `lastModified` timestamps.
  - Categories and collections are included from `lib/storefront.ts`.
  - Product URLs are emitted **only for live backend-published products (`product.source !== 'fallback'`)** using genuine `createdAt` timestamps. Fallback preview items (`source === 'fallback'`) are excluded so unpurchasable preview items are never submitted as live inventory.

## 4. Indexability & Faceted/Pagination Handling

- **Implemented & Verified:**
  - Public storefront, category, collection, product, guide, and policy pages emit `index: true, follow: true`.
  - Private/transactional routes (`/admin`, `/account`, `/cart`, `/checkout`, `/login`, `/register`, `/wishlist`, `/returns`, `/order-confirmation`) emit `index: false, follow: false`.
  - Internal `/search` emits `index: false, follow: true` so search result URLs stay out of the index while crawlers can follow product links.
  - Faceted `/shop`, `/categories/[slug]`, and `/collections/[slug]` emit `index: false, follow: true` when filter/facet query parameters are active.

## 5. Performance & Core Web Vitals

- **Implemented:**
  - `apps/web/next.config.mjs` enables `images.formats: ['image/avif', 'image/webp']` alongside Cloudinary remote pattern support.
  - `HeroCarousel` loads slide 0 with `priority` (`eager={true}`), and `ProductGrid` uses `eagerCount={2}` on the homepage for above-the-fold LCP.
- **Recommended / Pending external configuration:**
  - Real-world CrUX / Search Console field data (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1) cannot be measured until production hosting and live traffic are active. Local Lighthouse/CDP checks measure laboratory performance only.
