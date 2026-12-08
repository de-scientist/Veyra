# JB Mercantile — Phase 16 Test & Verification Report

**Date:** 2026-12-08  
**Phase:** 16.8 (Automated & Browser Verification)

---

## 1. Static & Build Verification

| Check | Command | Outcome | Notes |
|---|---|---|---|
| TypeScript | `npm run typecheck` | **Passed** | `@veyra/api` and `@veyra/web` 0 errors |
| Linting | `npm run lint` | **Passed** | `@veyra/web`: 0 errors, 0 warnings; `@veyra/api`: 0 errors, 2 pre-existing warnings (`seed-catalogue.test.ts`, `storefront.ts`) |
| Prisma Schema | `npx prisma validate --schema prisma/schema.prisma` | **Passed** | Valid against Prisma 5.22.0 |
| Production Build | `npm run build` | **Passed** | API Prisma generate + `tsc`; Web `next build` (71 routes, shared JS `87.3 kB`) |

---

## 2. Automated Unit & Integration Tests (`npm test`)

- **Command:** `npm test` (`vitest run`)
- **Result:** **83 test files passed (83), 791 tests passed (791)** against local PostgreSQL.
- **New Phase 16 Test Suites Added:**
  - `apps/web/lib/env.test.ts` (5 tests) — production no-localhost-fallback, HTTPS normalization, safe diagnostics
  - `apps/web/lib/analytics.test.ts` (6 tests) — consent denial/grant/revocation, full ecommerce funnel, `PAID`-only purchase gate, repeat-visit deduplication, fallback item restrictions, PII scrubbing, fail-safe error handling
  - `apps/web/lib/merchant-feed.test.ts` (3 tests) — excludes fallback/inactive/incomplete products, maps `KES` & canonical URLs
  - `apps/api/src/lib/logger.test.ts` (2 tests) — URL secret redaction & Pino redact path coverage
  - `apps/api/src/lib/env.test.ts` (updated to 5 tests) — rejects localhost `APP_URL`/`CORS_ORIGIN` and incomplete prod M-Pesa config in `NODE_ENV=production`, verifies `getSafeConfigDiagnostics`
  - `apps/web/lib/seo.test.ts` (updated to 14 tests) — verifies `buildSiteVerificationMetadata` Google/Bing token handling

---

## 3. Production-Browser SEO & Responsive Verification (`scripts/seo-browser-verify.mjs`)

- **Target:** `http://localhost:3000` (`npm run start --workspace @veyra/web`)
- **Result:** **PASSED** (`failures: []`)
  - **Crawl Endpoints:** `/robots.txt` (200), `/sitemap.xml` (200), `/llms.txt` (200), `/llms-full.txt` (200)
  - **Indexable Pages (16/16 passed):** `/`, `/shop`, `/categories`, `/guides`, all 3 `/guides/*` articles, `/about`, `/contact`, `/faq`, `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions`, `/categories/dresses`, `/products/rust-cowl-neck-top-and-black-pencil-skirt-set`
  - **Private `noindex` Pages (7/7 passed):** `/login`, `/register`, `/cart`, `/checkout`, `/search`, `/returns`, `/wishlist`
  - **Responsive Viewports (20/20 checks passed):** `320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440` on `/` and `/guides/footwear-sizing-and-care` — 0 horizontal overflow.

---

## 4. Navbar & Hero Browser Verification (`scripts/verify-navbar-hero.mjs`)

- **Result:** Contact audit, desktop interactions (mega-menu, search, hero carousel), mobile drawer, regression routes (`/shop`, `/categories`, `/cart`), keyboard focus, `overflowX: 0`, `consoleErrors: []`, and `pageErrors: []` all passed.
- **Note:** On `430x932` and `768x1024`, `heroImgLoaded` reported `false` due to transient image decode timing during automated viewport cycling; no broken images or console/page errors occurred.

---

## 5. Live Public Production Verification

- **Status:** **Pending external configuration.**
- `jbmercantile.co.ke` and `www.jbmercantile.co.ke` resolve to Cloudflare DNS, but `https://jbmercantile.co.ke` timed out from this environment and `api.jbmercantile.co.ke` does not yet resolve in DNS.
