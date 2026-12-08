# JB Mercantile — Analytics Architecture

**Date:** 2026-12-08  
**Phase:** 16.3 (Privacy-Conscious Analytics)  
**Currency:** `KES`

---

## 1. Provider Evaluation & Recommendation

No storefront analytics provider was installed at baseline. Because activating a third-party analytics account requires business-owner approval, Phase 16 implements a **provider-agnostic, consent-gated abstraction** (`apps/web/lib/analytics.ts` + `apps/web/components/AnalyticsProvider.tsx`) supporting `none`, `plausible`, and `ga4`.

| Criterion | Plausible Analytics (Recommended) | Google Analytics 4 (GA4) | Self-Hosted Umami |
|---|---|---|---|
| Privacy & Cookies | Cookieless by default; no cross-site tracking | Uses `_ga` cookies by default (requires consent) | Cookieless by default |
| Consent Requirement | Low-friction; still gated behind JB ConsentBanner | Strictly requires opt-in consent before loading `gtag.js` | Low-friction; gated behind ConsentBanner |
| Ecommerce Events | Custom events + revenue props (`KES`) | Native ecommerce funnel (`view_item` -> `purchase`) | Custom events |
| Kenya Suitability | Lightweight script (~1 KB), fast on mobile networks | Global CDN, slightly heavier script | Depends on hosting region |
| Cost | Paid SaaS (starts ~\$9/mo) or self-hosted | Free | Free (requires hosting) |
| Data Ownership | EU-hosted, no ad-tech sharing | Google LLC | Full ownership |

**Recommendation:** **Plausible** for low-bandwidth Kenyan mobile shoppers and privacy simplicity, OR **GA4** if the owner prefers a zero-cost dashboard with native ecommerce funnel reports and Google Ads/Search Console linking. Both are already supported in `AnalyticsProvider.tsx` via `NEXT_PUBLIC_ANALYTICS_PROVIDER`.

---

## 2. Implemented Architecture

- **`apps/web/lib/consent.ts`:** Manages `jb:privacy-consent` in `localStorage`. Defaults `analytics: false` (opt-in only, never preselected).
- **`apps/web/components/ConsentBanner.tsx`:** Accessible consent banner + `PrivacyPreferencesButton` in Footer.
- **`apps/web/components/AnalyticsProvider.tsx`:** Mounted in `RootLayout`; loads third-party script **only** when `NEXT_PUBLIC_ANALYTICS_PROVIDER` is configured AND `hasAnalyticsConsent()` is `true`.
- **`apps/web/lib/analytics.ts`:**
  - Centralized event constants (`ANALYTICS_EVENTS`).
  - Typed helpers: `trackPageView`, `trackViewItem`, `trackViewItemList`, `trackSelectItem`, `trackAddToCart`, `trackRemoveFromCart`, `trackViewCart`, `trackBeginCheckout`, `trackAddPaymentInfo`, `trackPaymentInitiated`, `trackPaymentFailed`, `trackPurchase`, `trackSearch`, `trackContact`.
  - **PII Scrubbing:** `sanitizePayload()` strips `email`, `phone`, `customerEmail`, `customerPhone`, `customerName`, `address`, `token`, `confirmationToken`, `secret`, `password`, `pin`, `cookie`, `authorization`, `receipt`, and redacts email/Kenyan phone patterns in search queries.
  - **Fail-safe:** Errors in provider adapters are caught and never block cart, checkout, or M-Pesa confirmation.
