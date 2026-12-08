# JB Mercantile — Search Console, Bing Webmaster & Analytics Setup

**Canonical Domain:** `https://jbmercantile.co.ke`
**Status:** `Pending external configuration` (requires production hosting, domain DNS access, and business-owner accounts)

---

## 1. Google Search Console Setup

1. **Verification Hook (Implemented in Code):**
   - `apps/web/app/layout.tsx` supports `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`. When set in production environment variables, Next.js emits `<meta name="google-site-verification" content="..." />`.
   - Alternatively (recommended for full-domain coverage), verify via **DNS TXT record** on `jbmercantile.co.ke` in Google Search Console.
2. **Post-Verification Actions (Pending Hosting):**
   - Submit sitemap: `https://jbmercantile.co.ke/sitemap.xml`
   - Run **URL Inspection** on `/`, `/shop`, `/categories`, `/guides`, `/faq`, and sample `/products/<slug>` pages.
   - Monitor **Page Indexing**, **Core Web Vitals (CrUX field data)**, **Merchant Listings / Product Snippets**, and **Search Performance** (queries, CTR, impressions in Kenya).

---

## 2. Bing Webmaster Tools & IndexNow

1. **Verification Hook (Implemented in Code):**
   - `apps/web/app/layout.tsx` supports `NEXT_PUBLIC_BING_SITE_VERIFICATION`, emitting `<meta name="msvalidate.01" content="..." />`.
   - Alternatively, import directly from verified Google Search Console.
2. **Post-Verification Actions (Pending Hosting):**
   - Submit sitemap: `https://jbmercantile.co.ke/sitemap.xml`
   - **IndexNow (Recommended):** Once deployed, generate an IndexNow key, host `<key>.txt` in `apps/web/public/`, and ping Bing/IndexNow when backend products are published or updated. (Note: IndexNow notifies crawlers of changes; it does not guarantee indexing.)

---

## 3. Analytics & Conversion Measurement

- **Current Codebase State:**
  - `apps/api` provides internal staff analytics endpoints (`/admin/analytics/*` for sales, products, customers, inventory, payments, fulfillment, delivery, returns).
  - No third-party web analytics script (GA4 / Plausible) is installed in `apps/web/app/layout.tsx` (`Pending external configuration`).
- **Recommended Measurement Plan (Once Owner Selects Analytics Provider):**
  - Track organic landing pages (`/` vs `/shop` vs `/categories/*` vs `/products/*` vs `/guides/*`).
  - Track e-commerce funnel events: `view_item`, `add_to_cart`, `begin_checkout`, `purchase` (only on verified M-Pesa `PAID` confirmation), and `contact_click` (`tel:` / `mailto:`).
  - Respect user privacy and cookie consent requirements; never expose PII or payment secrets in analytics payloads.
