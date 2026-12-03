# JB Mercantile — Phase 15 UI/UX Audit

**Date:** 2026-12-03  
**Scope:** Storefront mobile-first design, navigation, product discovery, PDP gallery, cart, checkout, authentication, and policy/help surfaces.

---

## 1. Audit Summary & Remediations

| ID | Severity | Surface | Finding | Remediation | Status |
|---|---|---|---|---|---|
| UX-1 | **P2** | `ProductGallery.tsx` | PDP image gallery had keyboard navigation but lacked touchscreen swipe gestures, visible prev/next touch controls, image counter, and per-image `imageAlts` | Added touch swipe (`onTouchStart`/`onTouchEnd`), 44×44px prev/next buttons, live slide counter (`1 / N`), and `imageAlts` support | **FIXED** |
| UX-2 | **P2** | `globals.css` | No explicit `overflow-x: clip` guard or mobile browser safe-area insets (`env(safe-area-inset-*)`); narrow 320px–430px header spacing and tab list needed tightening | Added `overflow-x: clip`, safe-area insets on header/footer, narrow-mobile `@media (max-width: 480px)` header/tab hardening, and responsive info/FAQ/directory layouts using `--jb-*` tokens | **FIXED** |
| UX-3 | **P2** | `Header.tsx` & `Footer.tsx` | Mobile drawer and footer lacked links to category directory, FAQ, contact, about, and store policy pages | Added `/categories`, `/faq`, `/contact` to mobile drawer and full company/policy/service navigation in `Footer.tsx` | **FIXED** |
| UX-4 | **P2** | `cart/page.tsx`, `checkout/page.tsx`, `wishlist/page.tsx` | Breadcrumbs used raw `<a href="/">` instead of Next.js `<Link>` and lacked semantic `<ol>` list markup on checkout/wishlist | Converted to semantic `<nav aria-label="Breadcrumb"><ol>` with Next.js `<Link>` | **FIXED** |
| UX-5 | **P2** | `CartPageClient.tsx`, `WishlistPageClient.tsx`, `account/page.tsx`, `account/orders/[orderNumber]/page.tsx` | Used unoptimized raw `<img>` elements (4 `@next/next/no-img-element` warnings) | Replaced all 4 with `<ProductImage>` (`next/image` + responsive `sizes` + branded fallback) | **FIXED** |

---

## 2. Brand & Design System Compliance

- Royal Blue (`#004AAD`) and White brand identity preserved via `--jb-*` tokens in `apps/web/app/globals.css` (Light + Dark mode compatible).
- `JBLogo`, `JBIcon`, `JBConfirmDialog`, and `useModalFocus` conventions preserved throughout.
- Zero fabricated discounts, fake stock counters, or invented promotional banners.
