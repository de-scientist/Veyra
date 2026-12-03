# JB Mercantile — Phase 15 Performance & Core Web Vitals Report

**Date:** 2026-12-03  
**Environment:** Local production builds (`next start` on `localhost:3100`, Fastify `dist/server.js` on `localhost:3001`, PostgreSQL 18 on `localhost:5432`) measured in real Headless Chrome via Performance APIs.  
**Disclaimer:** These are lab measurements on local hardware, not real-user field data (CrUX). Real-user Core Web Vitals must be monitored after deployment to Vercel + Cloudflare + Render.

---

## 1. Bundle & Image Optimizations Applied

- **First Load JS shared by all routes:** `87.3 kB` (Next.js 14 production build).
- **Responsive `sizes` attribute:** Added responsive `sizes` to `ProductImage.tsx` (`(max-width: 900px) 100vw, 50vw` for detail images; `(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw` for cards).
- **Eliminated all 4 raw `<img>` elements:** Replaced `<img>` with `next/image` (`<ProductImage>`) in `CartPageClient.tsx`, `WishlistPageClient.tsx`, `account/page.tsx`, and `account/orders/[orderNumber]/page.tsx` -> **0 `@next/next/no-img-element` warnings** in `next lint`.
- **Priority / Lazy Loading:** Main hero slide 0 and primary PDP gallery image load eagerly (`priority`); below-the-fold product cards and thumbnails load lazily.

---

## 2. Measured Lab Metrics (Mobile & Desktop)

Targets: LCP ≤ 2,500 ms, CLS ≤ 0.10, INP ≤ 200 ms.

### Mobile (`390 × 844`, 2x DPR)

| Route | TTFB (ms) | FCP (ms) | LCP (ms) | DCL (ms) | Load (ms) | CLS |
|---|---|---|---|---|---|---|
| `/` | 10 | 188 | 188 | 92 | 147 | 0.0000 |
| `/shop` | 91 | 236 | 236 | 216 | 261 | 0.0000 |
| `/categories` | 14 | 192 | 192 | 101 | 163 | 0.0000 |
| `/faq` | 9 | 192 | 192 | 71 | 161 | 0.0000 |
| `/products/jikoni-electric-kettle` | 62 | 224 | 224 | 132 | 199 | 0.0000 |

### Desktop (`1440 × 900`, 1x DPR)

| Route | TTFB (ms) | FCP (ms) | LCP (ms) | DCL (ms) | Load (ms) | CLS |
|---|---|---|---|---|---|---|
| `/` | 19 | 256 | 256 | 110 | 175 | 0.0000 |
| `/shop` | 86 | 316 | 316 | 276 | 330 | 0.0000 |
| `/categories` | 16 | 260 | 260 | 101 | 168 | 0.0000 |
| `/faq` | 10 | 200 | 200 | 80 | 150 | 0.0000 |
| `/products/jikoni-electric-kettle` | 72 | 300 | 300 | 244 | 246 | 0.0000 |

**Note:** External PageSpeed Insights against `https://jbmercantile.co.ke` is **BLOCKED** until DNS and Vercel hosting are live.
