# JB Mercantile — Responsive UX & Browser Verification Report

**Verification Date:** 2026-12-03  
**Build Under Test:** Next.js 14.2.15 production build (`npm run build --workspace @veyra/web`, served on `http://localhost:3010`)  
**Browser Engine:** Google Chrome (headless Chromium via Playwright 1.65.2)  
**Catalogue State Under Test:** Local fallback catalogue active (backend port `3001` intentionally offline to validate States B/C/D end-to-end)

---

## 1. Product-Card & Storefront UI/UX Improvements

- **Brand alignment:** Preserved JB Mercantile's Royal Blue (`#004AAD`, `--jb-primary`) and White (`#FFFFFF`, `--jb-surface`) token system in [`apps/web/app/globals.css`](apps/web/app/globals.css) — zero hard-coded colors added.
- **Mobile-first 2-column grid:** Updated `.product-grid` and `.discovery-layout .product-grid` to render 2 readable, unclipped columns across all mobile viewports (`320px` – `640px`), adapting to 3 columns on tablet (`768px`) and 3–4 columns on desktop (`1024px` – `1440px`).
- **Category-aware image focal framing:** Fashion mannequin photographs use `object-position: center 14%` (keeping shoulders, necklines, and hems centered cleanly in 4:5 frames), while footwear photographs use `object-position: center`.
- **Hydration-safe image visibility:** Removed `visibility: hidden` pre-load hiding in [`apps/web/components/ProductImage.tsx`](apps/web/components/ProductImage.tsx) so SSR-completed images never remain hidden before React hydration attaches `onLoad`.
- **Individual KSh price prominence:** Enlarged and bolded `.product-card__price` with consistent `en-KE` currency formatting and zero fabricated discounts or crossed-out prices.
- **Fallback inventory integrity UX:** Replaced disabled `"Out of stock"` / fake `"Add to cart"` actions on fallback items with `"Check Availability"` on cards and `"Check availability & enquire"` on PDPs, opening [`apps/web/components/FallbackEnquiryDialog.tsx`](apps/web/components/FallbackEnquiryDialog.tsx) (backed by `useModalFocus`, Escape-to-close, focus trapping, WhatsApp enquiry, direct Call `+254 741 298268`, and one-click reference copy).

---

## 2. 10-Viewport Browser Verification Matrix (`/shop`)

Every required viewport width was tested in real headless Chrome against the production Next.js server:

| Viewport (W × H) | `scrollWidth` | `innerWidth` | Horizontal Overflow | Grid Columns | Cards Rendered | Min Action Button Height | Clipped Cards | Result |
|---|---:|---:|---|---:|---:|---:|---:|---|
| **320 × 640** | 320 | 320 | No | 2 | 24 | 44px | 0 | PASS |
| **360 × 800** | 360 | 360 | No | 2 | 24 | 44px | 0 | PASS |
| **375 × 812** | 375 | 375 | No | 2 | 24 | 44px | 0 | PASS |
| **390 × 844** | 390 | 390 | No | 2 | 24 | 44px | 0 | PASS |
| **414 × 896** | 414 | 414 | No | 2 | 24 | 44px | 0 | PASS |
| **430 × 932** | 430 | 430 | No | 2 | 24 | 44px | 0 | PASS |
| **768 × 1024** | 768 | 768 | No | 3 | 24 | 44px | 0 | PASS |
| **1024 × 900** | 1024 | 1024 | No | 3 | 24 | 44px | 0 | PASS |
| **1280 × 900** | 1280 | 1280 | No | 3 | 24 | 44px | 0 | PASS |
| **1440 × 900** | 1440 | 1440 | No | 3 | 24 | 44px | 0 | PASS |

---

## 3. Functional, Image & Accessibility Checks

| Check | Route / Component | Observed Result | Status |
|---|---|---|---|
| Home page layout & images | `/` (1280px) | 3 department cards, 32 product cards, `scrollWidth === 1280`, 0 HTTP ≥ 400 image responses | PASS |
| Image delivery (`next/image`) | `/`, `/shop`, `/categories/dresses`, `/categories/terrace-sneakers` | **0** HTTP 4xx/5xx image responses across all routes; spaces-encoded local URLs (`/JB%20Clothing/...`, `/JB%20Shoes/...`) serve via `/_next/image` with HTTP 200 | PASS |
| Availability enquiry dialog | `/shop` (375px) | Opens `role="dialog" aria-modal="true"`, displays WhatsApp link (`wa.me/254741298268`), `tel:+254741298268`, and Copy reference button; closes cleanly on `Escape` | PASS |
| Multi-angle product gallery | `/products/periwinkle-blue-halter-cutout-wide-leg-jumpsuit` (375px) | Initial counter `1 / 2` → Next button advances to `2 / 2`; 0 broken images; 0 horizontal overflow | PASS |
| Fallback purchase restrictions | `/products/periwinkle-blue-halter-cutout-wide-leg-jumpsuit` | Displays `CATALOGUE PREVIEW` badge and `Check availability & enquire`; **zero** `Add to cart` or `Buy now` buttons rendered | PASS |
| Category navigation | `/categories/dresses`, `/categories/terrace-sneakers` (375px) | 24 dress cards / 4 terrace-sneaker cards rendered, `scrollWidth === 375`, 0 overflow | PASS |
| Accessibility basics | Storefront-wide | Descriptive per-image `alt` text on all 66 product photos, semantic headings (`h1`–`h3`), `44px` minimum touch targets, `useModalFocus` trap + Escape handling, `prefers-reduced-motion` preserved | PASS |

---

## 4. Remaining Limitations & Notes

1. **Live backend-connected production verification:** This browser run intentionally verified the local fallback catalogue (`apps/api` offline on port `3001`). Backend-first precedence (State A) is verified via automated unit tests in [`apps/web/lib/storefront.test.ts`](apps/web/lib/storefront.test.ts), while live end-to-end backend-connected storefront verification requires an active PostgreSQL-backed `apps/api` instance populated with live products.
2. **Off-screen hover/carousel lazy images:** Hidden secondary hover-overlay images (`.product-card__hover`) and inactive hero carousel slides intentionally defer image decoding under `loading="lazy"` until hovered or activated; zero HTTP errors occurred.
3. **Kitchen & Home department photography:** No Kitchen & Home product photographs were supplied in `apps/web/public/`, so that department uses the branded JB Mercantile vector banner (`/jb-kitchen-home-brand.svg`) rather than stock photography.
