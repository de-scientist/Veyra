# JB Mercantile — SEO, GEO & AEO Baseline Audit

**Date:** 2026-12-08
**Git Baseline:** `main` at `c1d2f2a` (`test(web): verify responsive navbar and hero experience`)
**Canonical Domain:** `https://jbmercantile.co.ke`
**Primary Market:** Kenya (KES / M-Pesa)

---

## 1. Executive Summary

JB Mercantile enters this growth phase with a solid Phase 15 technical foundation in `apps/web`: centralized metadata helpers (`apps/web/lib/seo.ts`), canonical URL generation, dynamic `robots.ts` and `sitemap.ts`, `llms.txt`, `noindex` directives on private/transactional/faceted routes, and JSON-LD helpers.

However, a line-by-line audit of the current codebase reveals several **P0–P3 gaps** across sitemap inventory integrity, AI crawler policy granularity, structured data `@id` entity graph consistency, ineligible `FAQPage` rich-result targeting on retail pages, thin category/editorial content, and unconfigured external search integrations (Google Search Console, Bing Webmaster Tools, Google Business Profile eligibility).

---

## 2. Classification Legend

- **Implemented:** Present in the repository at baseline.
- **Verified:** Confirmed by code inspection or automated test execution.
- **Recommended:** Planned improvement for this initiative or future phases.
- **Pending external configuration:** Requires hosting, DNS, or third-party account access.
- **Blocked:** Cannot be completed without external credentials/business infrastructure.
- **Requires business-owner confirmation:** Policy, address, social profile, or operational decision needed from the owner.

---

## 3. Existing Strengths (Baseline — Implemented & Verified)

| Area | Implementation | Status |
|---|---|---|
| Canonical domain | `CANONICAL_DOMAIN = 'https://jbmercantile.co.ke'` in `apps/web/lib/seo.ts`; `metadataBase` in `apps/web/app/layout.tsx` | Implemented & Verified |
| Metadata helper | `buildPageMetadata()` generates `title`, `description`, `alternates.canonical`, `robots`, `openGraph`, and `twitter` cards | Implemented & Verified |
| Private route noindex | `/admin`, `/account`, `/cart`, `/checkout`, `/login`, `/register`, `/wishlist`, `/returns`, `/order-confirmation`, `/search` all emit `robots: { index: false, ... }` | Implemented & Verified |
| Faceted listing noindex | `/shop`, `/categories/[slug]`, and `/collections/[slug]` set `noIndex: true` when facet/filter query parameters are active | Implemented & Verified |
| Contact consistency | `apps/web/lib/business-contact.ts` centralizes `infor@jbmercantile.co.ke`, `+254 751 627215`, `+254 729 934671`, `+254 741 298268` | Implemented & Verified |
| Fallback integrity | `apps/web/lib/fallback-catalogue.ts` marks preview items `source: 'fallback'` and `inStock: false`; `buildProductJsonLd` emits `OutOfStock` (never fabricated `InStock`) | Implemented & Verified |
| Discovery & policy pages | `/about`, `/contact`, `/faq`, `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions`, `/categories` exist and are indexable | Implemented & Verified |
| AI discovery file | `apps/web/public/llms.txt` exists with verified departments, contact details, and public URLs | Implemented & Verified |

---

## 4. Baseline Audit Findings (P0–P3)

### P0 — Critical Technical & Indexing Risks

1. **Sitemap includes fallback preview products when backend is empty/unreachable (`apps/web/app/sitemap.ts`)**
   - **Finding:** `getAllPublicProducts()` in `apps/web/lib/storefront.ts` returns `FALLBACK_PRODUCTS` (65 local preview items with `inStock: false`) when the backend is unavailable or unpopulated. `sitemap.ts` iterates over those items and emits them as indexable `<url>` entries.
   - **Risk:** Search engines are instructed to crawl and index 65 non-purchasable preview URLs as live catalogue pages.
   - **Fix:** Only emit product URLs in `sitemap.ts` when `source === 'backend'` (published backend inventory). Keep static routes and active departments/categories cleanly separated.

2. **Sitemap uses dynamic `new Date()` for `lastModified` on static routes (`apps/web/app/sitemap.ts`)**
   - **Finding:** `STATIC_PUBLIC_ROUTES` sets `lastModified: now` on every request (`force-dynamic`).
   - **Risk:** Search engines disregard `lastmod` signals when timestamps change on every crawl without actual content changes.
   - **Fix:** Omit `lastModified` on static routes unless a verified content update date is tracked, and use genuine `product.createdAt` / `updatedAt` for backend products.

3. **No crawler distinction in `apps/web/app/robots.ts`**
   - **Finding:** `robots.ts` only defines `userAgent: '*'`. It does not distinguish between standard search crawlers (`Googlebot`, `Bingbot`), AI search/retrieval crawlers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`), and AI model-training crawlers (`GPTBot`, `Google-Extended`, `CCBot`, `Bytespider`).
   - **Risk:** No intentional policy for AI search visibility vs. bulk training scraping.
   - **Fix:** Add explicit user-agent rules separating search indexing, AI search retrieval (allowed on public pages), and AI training crawlers (documented policy), while keeping private/transactional paths disallowed for all bots.

4. **Fragmented JSON-LD Entity Graph (`apps/web/lib/seo.ts`)**
   - **Finding:** `buildOrganizationJsonLd()`, `buildWebsiteJsonLd()`, `buildAboutPageJsonLd()`, `buildContactPageJsonLd()`, `buildProductJsonLd()`, and `buildCollectionPageJsonLd()` lack stable `@id` identifiers (`#organization`, `#website`, `#webpage`) and duplicate inline `Organization` objects on `/about`, `/contact`, and `/products/[slug]`. `Organization` also omits the two verified secondary phone numbers (`+254 729 934671`, `+254 741 298268`).
   - **Risk:** Search engines and LLMs see disconnected entity declarations instead of one unified knowledge graph.
   - **Fix:** Establish canonical `@id` anchors (`${base}/#organization`, `${base}/#website`, `${url}#webpage`), reference `@id` across `WebSite.publisher`, `WebPage.isPartOf`, `WebPage.about`, and `Product.seller`, and include all verified contact points.

### P1 — High-Impact On-Page, AEO & Structured Data Improvements

5. **`FAQPage` JSON-LD on retail `/faq` page (`apps/web/app/faq/page.tsx`)**
   - **Finding:** `/faq` emits `FAQPage` JSON-LD. Under current Google guidelines, FAQ rich results are restricted to well-known authoritative government and health websites—not ordinary retail sites.
   - **Fix:** Use `WebPage` + `BreadcrumbList` JSON-LD on `/faq` with clean semantic HTML (`<dl>` / heading-based Q&A) for AEO and AI extraction without pursuing ineligible FAQ rich results.

6. **Thin category & collection pages (`apps/web/app/categories/[slug]/page.tsx`, `apps/web/app/collections/[slug]/page.tsx`)**
   - **Finding:** Category pages render only a 1-sentence `category.description` above the product grid, with minimal internal cross-linking to related categories, buying guides, or policies.
   - **Fix:** Add structured buyer context, department navigation, and links to relevant buying/care guides without fabricating inventory.

7. **Absence of dedicated AEO / Topical Authority guides**
   - **Finding:** Beyond `/faq`, `/about`, and policy pages, there are no structured educational buying or care guides for Kenyan shoppers (e.g., footwear sizing & care, clothing care & fit, shopping online in Kenya with M-Pesa).
   - **Fix:** Create a clean `/guides` hub with 3–4 concise, factually accurate, answer-first guides using `Article` + `WebPage` + `BreadcrumbList` JSON-LD and internal links to categories and `/shop`.

8. **Product & Category Metadata Optimization (`apps/web/app/products/[slug]/page.tsx`, `categories/[slug]/page.tsx`, `shop/page.tsx`)**
   - **Finding:** Product metadata uses raw `product.name` without Kenya/KES/category context; `og:image` lacks `alt` fallback consistency when images are local relative paths vs. absolute URLs (`canonicalUrl()` normalization needed for relative product image paths).
   - **Fix:** Normalize relative image paths in `buildPageMetadata()` and `buildProductJsonLd()` with `canonicalUrl()`, and craft clean, natural titles and descriptions.

### P2 — Machine Readability, Locale & Performance

9. **HTML `lang` attribute mismatch (`apps/web/app/layout.tsx`)**
   - **Finding:** `<html lang="en">` while `openGraph.locale` is `en_KE` and `WebSite.inLanguage` is `en-KE`.
   - **Fix:** Update `<html lang="en-KE">` for consistent Kenyan English locale signaling.

10. **`llms.txt` & `llms-full.txt` (`apps/web/public/`)**
    - **Finding:** `llms.txt` is present and accurate, but does not reference `/guides` or summarize core customer Q&A concisely for retrieval.
    - **Fix:** Update `llms.txt` and add a concise, accurate `llms-full.txt` summarizing verified store facts, departments, policies, and guides.

11. **Image format optimization (`apps/web/next.config.mjs`)**
    - **Finding:** `images.formats` is not explicitly configured to include `image/avif` alongside `image/webp`.
    - **Fix:** Configure `formats: ['image/avif', 'image/webp']` in `next.config.mjs`.

12. **Homepage internal linking to trust/AEO destinations (`apps/web/app/page.tsx`)**
    - **Finding:** Homepage links to `/shop`, `/categories`, and `/collections/*` in the body, while `/faq`, `/about`, `/guides`, and policies are only in the footer.
    - **Fix:** Add a compact, scannable "Shopping with JB Mercantile in Kenya" section below collections/arrivals linking to `/guides`, `/faq`, `/shipping-policy`, and `/contact` without altering the accepted hero or navbar.

### P3 — External Integrations & Owner Actions

13. **Google Search Console & Bing Webmaster Tools verification**
    - **Status:** `Pending external configuration` — no DNS/domain verification tags configured.
    - **Fix:** Add optional env-driven `verification` metadata (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`) in `layout.tsx` and document exact setup steps in `JB_MERCANTILE_SEARCH_CONSOLE_SETUP.md`.

14. **Google Business Profile (GBP) & Social Profiles**
    - **Status:** `Requires business-owner confirmation` — JB Mercantile currently has no verified physical storefront address or official social media URLs in the repository. Do not invent `LocalBusiness` address schema or `sameAs` links until confirmed.

15. **Analytics & Conversion Measurement**
    - **Status:** `Pending external configuration` — no GA4/Plausible measurement ID is configured in `.env.example` or `layout.tsx`.

---

## 5. Priority Summary Matrix

| Priority | Item | Target Phase |
|---|---|---|
| **P0** | Exclude fallback-only products from `sitemap.ts`; fix `lastmod` | Phase B |
| **P0** | Add crawler-tier policies in `robots.ts` | Phase B |
| **P0** | Unify JSON-LD `@id` entity graph & include all verified phones | Phase D |
| **P1** | Replace `FAQPage` on `/faq` with `WebPage` + `BreadcrumbList` | Phase D / F |
| **P1** | Enrich category & homepage metadata + normalize OG image URLs | Phase C |
| **P1** | Build `/guides` AEO/topical authority hub with `Article` schema | Phase F |
| **P2** | Update `<html lang="en-KE">`, `next.config.mjs` AVIF, `llms.txt` + `llms-full.txt` | Phase B / E / G |
| **P3** | Env-driven Search Console/Bing verification & setup docs | Phase I |
