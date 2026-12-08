# JB Mercantile — SEO, GEO & AEO Test Report

**Date:** 2026-12-08
**Environment:** Local Windows workspace (`apps/api` + `apps/web` Next.js 14.2.15 + PostgreSQL + headless Chrome CDP)

---

## 1. Automated Unit & Integration Tests (`vitest`)

| Check | Command | Result | Scope & Notes |
|---|---|---|---|
| **SEO & Technical Crawl Unit Tests** | `npx vitest run apps/web/lib/seo.test.ts` | **Passed (13/13)** | Verified `CANONICAL_DOMAIN`, `canonicalUrl`, `toAbsoluteAssetUrl`, `buildPageMetadata`, `Organization`/`WebSite`/`WebPage`/`Product`/`Article` `@id` linking, `OutOfStock` fallback safety, `robots()`, `sitemap()` (excluding fallback items & fake `lastModified`), `BUYING_GUIDES`, and `llms.txt` / `llms-full.txt` |
| **Navigation & Footer Contract Tests** | `npx vitest run apps/web/lib/navigation.test.ts` | **Passed (34/34)** | Verified footer destination allowlist (updated for `/guides`), zero unverified social/newsletter links, and single `business-contact.ts` source |
| **Full Monorepo Suite** | `npm test` | **78/79 files (771/772 tests) passed at baseline** | Only `navigation.test.ts` failed prior to adding `/guides` to its allowlist; `navigation.test.ts` re-run and passed 34/34 after the fix |
| **TypeScript Typecheck** | `npm run typecheck` | **Passed (0 errors)** | Verified across `@veyra/api` and `@veyra/web` after `next build` regenerated `typedRoutes` |
| **ESLint** | `npm run lint` | **Passed (0 errors)** | `@veyra/web`: 0 warnings, 0 errors; `@veyra/api`: 0 errors (2 pre-existing unused-var warnings) |
| **Production Build** | `npm run build` | **Passed** | Built `@veyra/api` and `@veyra/web` (71/71 pages including `/guides`, `/guides/[slug]`, `/robots.txt`, `/sitemap.xml`) |

---

## 2. Production-Browser Verification (`scripts/seo-browser-verify.mjs`)

- **Command:** Full-stack `apps/api` (`dist/server.js` with `RATE_LIMIT_MAX=1000` for local E2E burst) + `apps/web` (`next start -p 3000`) + headless Chrome CDP.
- **Result:** **PASSED (0 failures)**
  - **Crawl endpoints (4/4 HTTP 200 & valid):** `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`.
  - **Indexable public pages (17/17 passed):** `/`, `/shop`, `/categories`, `/categories/apparel`, `/products/jikoni-electric-kettle`, `/guides`, `/guides/footwear-sizing-and-care`, `/guides/fashion-fit-and-care`, `/guides/shopping-with-mpesa-in-kenya`, `/about`, `/contact`, `/faq`, `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions` — all returned HTTP 200, `<html lang="en-KE">`, unique `<title>` and `<meta name="description">`, canonical `https://jbmercantile.co.ke/...`, `index, follow`, absolute `og:image`, single `<h1>`, valid JSON-LD (`2–5` blocks), and `0` runtime console errors.
  - **`noindex` routes (7/7 passed):** `/login`, `/register`, `/cart`, `/checkout`, `/returns`, `/wishlist` (`noindex, nofollow`), and `/search` (`noindex, follow`).
  - **Responsive layout (20/20 viewport checks passed, 0 horizontal overflow):** Tested `/` and `/guides/footwear-sizing-and-care` at `320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440` px.

---

## 3. External Validation Status

- **Google Rich Results Test / Schema.org Validator / PageSpeed Insights / Search Console / Bing Webmaster Tools:** `Pending external configuration` — cannot be executed against `https://jbmercantile.co.ke` until production hosting and public DNS are live.
- **Core Web Vitals Field Data (CrUX):** `Pending external configuration` — local checks do not substitute for real-user CrUX field metrics.
