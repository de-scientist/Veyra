# JB Mercantile — Product Catalogue Implementation

**Date:** 2026-12-03  
**Baseline Preserved:** Phase 15 commit `434b982` (`main`)  
**Scope:** Backend-first product catalogue retrieval, local fallback catalogue (`jb-local-fallback-catalogue-v1`), genuine local image integration, individual Kenyan-market pricing, and fallback inventory integrity.

---

## 1. Architecture Overview

JB Mercantile continues to operate on its existing monorepo architecture (`apps/web` Next.js 14 App Router, `apps/api` Fastify `/api/v1`, PostgreSQL + Prisma). No competing backend, CMS, or second database was introduced.

- **Single source of truth for live commerce:** PostgreSQL via `apps/api` (`/api/v1/catalog/*`, `/api/v1/cart/*`, `/api/v1/checkout`, `/api/v1/payments/*`).
- **Centralized API base:** `process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'` in [`apps/web/lib/storefront.ts`](apps/web/lib/storefront.ts) and [`apps/web/lib/storefront-client.ts`](apps/web/lib/storefront-client.ts).
- **Local fallback catalogue:** [`apps/web/lib/fallback-catalogue.ts`](apps/web/lib/fallback-catalogue.ts) (`FALLBACK_SOURCE_ID = 'jb-local-fallback-catalogue-v1'`) containing 65 distinct products mapped to 66 genuine supplied photographs (42 Fashion + 23 Footwear).
- **Local image manifest & URL safety:** [`apps/web/lib/fallback-images.ts`](apps/web/lib/fallback-images.ts).

---

## 2. Backend-First Product Retrieval (States A, B, C, D)

Implemented in [`apps/web/lib/storefront.ts`](apps/web/lib/storefront.ts) (server components / ISR with `revalidate: 60`) and mirrored for navigation/search suggestions in [`apps/web/lib/storefront-client.ts`](apps/web/lib/storefront-client.ts):

### State A — Backend returns valid products
- Every product row is validated at runtime (`isValidApiProduct`, `isValidApiVariant`) before adaptation.
- Valid backend products are returned with `source: 'backend'`.
- Backend IDs, slugs, prices, descriptions, categories, variants, ratings, and inventory levels are preserved verbatim.
- Fallback prices are **never** applied to backend products.
- Fallback products are **never** silently mixed into a populated backend catalogue response. When a user runs a search/filter that legitimately matches 0 products in a populated backend store (`isBackendCataloguePopulated() === true`), the storefront honestly returns 0 matches.

### State B — Backend returns an empty catalogue
- When an unfiltered catalogue request returns `0` products (or `isBackendCataloguePopulated()` confirms the live store has `0` active products), `discoverProducts`, `getCategories`, `getCollections`, `getProductBySlug`, and `getSearchSuggestions` automatically serve the complete local fallback catalogue.

### State C — Backend request fails or is unavailable
- All server requests enforce a `5,000 ms` `AbortController` timeout (`4,000 ms` on client navigation/suggestions) so unreachable backends never stall page rendering.
- A `15,000 ms` in-process failure cooldown (`BACKEND_COOLDOWN_MS`) prevents uncontrolled retry storms when a page issues multiple parallel calls (e.g., Home page fetching collections, featured, new arrivals, and department picks).
- Technical failures are logged safely via `console.warn` without exposing raw server errors or stack traces to customers.

### State D — Backend returns malformed or unusable data
- Strict runtime guards (`isValidDiscoveryResponse`, `isValidApiProduct`, `isValidCategoryNode`, `isValidCollectionRow`) reject malformed JSON, missing `{ data }` envelopes, non-array `products`, negative/NaN prices, or missing required fields.
- If a backend response yields zero usable products after validation, the retrieval layer falls back cleanly without crashing the storefront.

---

## 3. Image Resolution & Security

- **Genuine local assets:** Every fallback product references genuine supplied photographs under `apps/web/public/JB Clothing/` and `apps/web/public/JB Shoes/`.
- **Segment-safe URL encoding:** `encodePublicImagePath(folder, filename)` encodes spaces and special characters segment-by-segment (e.g., `/JB%20Shoes/WhatsApp%20Image%202026-09-24%20at%2014.43.00%20(2).jpeg`) while preserving original filenames on disk.
- **Trusted URL allowlist:** `isTrustedProductImageUrl()` and `sanitizeProductImages()` only permit relative local `/` paths (excluding `//` and `..`) and `https://res.cloudinary.com` backend media URLs. Untrusted remote hosts and `javascript:` URLs are rejected.
- **Stock photography removed:** All three legacy Unsplash URLs in [`apps/web/lib/catalog.ts`](apps/web/lib/catalog.ts) and the `images.unsplash.com` remotePattern in [`apps/web/next.config.mjs`](apps/web/next.config.mjs) were removed. Fashion and Footwear departments use genuine supplied photographs; Kitchen & Home uses a clean JB Mercantile branded SVG visual (`/jb-kitchen-home-brand.svg`) since no Kitchen & Home product photographs were supplied.

---

## 4. Individual Kenyan-Market Pricing

- All 65 fallback products have individually researched selling prices in Kenyan Shillings (KES / KSh) stored centrally in `FALLBACK_SEEDS` inside [`apps/web/lib/fallback-catalogue.ts`](apps/web/lib/fallback-catalogue.ts).
- Prices differentiate across specific product types (e.g., corduroy skate sneakers KSh 2,650–3,050; gum-sole terrace sneakers KSh 3,250–3,600; retro jogger sneakers KSh 3,950–4,250; chunky lifestyle trainers KSh 4,350–4,750; column-heel running sneakers KSh 4,850–5,100; bodycon mini dresses KSh 1,750–2,500; office/printed midi dresses KSh 2,150–2,950; jumpsuits KSh 2,750–3,600; coordinated two-piece skirt sets KSh 3,150–3,850).
- Zero fabricated discounts (`compareAtPrice` omitted), zero fabricated customer ratings, and zero unverified brand/fabric/warranty claims.
- Every entry carries structured `priceResearch` metadata (`benchmarkRangeKes`, `sources`, `researchDate`, `confidence`).

---

## 5. Fallback Inventory Integrity & Purchase Restrictions

Fallback products are visual catalogue previews, **not** confirmed physical inventory:

- Every fallback product carries `source: 'fallback'`, `fallbackSourceId: 'jb-local-fallback-catalogue-v1'`, and `inStock: false` on its preview variant.
- `quickAddVariant(product)` in [`apps/web/lib/product-card.ts`](apps/web/lib/product-card.ts) always returns `null` for fallback products.
- `cardBadge(product)` never shows misleading `"Out of stock"` or `"Sale"` badges on fallback items.
- [`apps/web/components/ProductCardActions.tsx`](apps/web/components/ProductCardActions.tsx) and [`apps/web/components/ProductActions.tsx`](apps/web/components/ProductActions.tsx) never call `addToCart()` or route to `/checkout` for fallback items. Instead, they open [`apps/web/components/FallbackEnquiryDialog.tsx`](apps/web/components/FallbackEnquiryDialog.tsx) (using the shared `useModalFocus` primitive), offering direct WhatsApp enquiry, direct phone call (`+254 741 298268` from `lib/business-contact.ts`), and one-click product reference copy.
- When real backend inventory is published in PostgreSQL, `source === 'backend'` activates automatically and restores the full live `Add to Cart` / `Buy Now` / M-Pesa checkout flow without code changes.

---

## 6. Transitioning to Live Backend Inventory

No frontend code changes are required to switch from the local fallback catalogue to backend-managed products:

1. Publish active products with variants, stock, and Cloudinary/local images in `apps/api` (PostgreSQL).
2. Ensure `NEXT_PUBLIC_API_URL` points to the live API.
3. On the next ISR revalidation window (60 seconds), `storefront.ts` detects `State A` and switches seamlessly to backend-managed products, live prices, real inventory counts, and full cart/checkout/M-Pesa flows.
