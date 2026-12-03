# JB Mercantile — Phase 15 GEO & AEO Report

**Date:** 2026-12-03  
**Canonical Entity:** JB Mercantile (`https://jbmercantile.co.ke`)  
**Market:** Kenya | **Currency:** KES | **Payments:** M-Pesa

---

## 1. Generative Engine Optimization (GEO) Implementation

1. **Consistent Brand Entity:**
   - Unified `JB Mercantile` name, descriptor (`Fashion • Footwear • Kitchen & Home`), canonical URL (`https://jbmercantile.co.ke`), Kenya market scope, KES currency, M-Pesa payment method, and verified phone (`+254 741 298268`) across `Organization+OnlineStore` JSON-LD, root metadata, footer, `/about`, `/contact`, `/faq`, and `/llms.txt`.
   - Zero fabricated addresses, emails, social handles, reviews, or unverified delivery guarantees.
2. **Crawlable Public Information & Policy Architecture:**
   - Added `/categories` (live department + subcategory directory), `/about`, `/contact`, `/faq`, `/shipping-policy`, `/returns-policy`, `/privacy-policy`, and `/terms-and-conditions`.
   - Linked every new public page in `Footer.tsx` and mobile drawer (`Header.tsx`) so zero public pages are orphaned.
3. **AI Discovery Aid (`apps/web/public/llms.txt`):**
   - Verified HTTP 200 (`text/plain; charset=UTF-8`, 1,870 bytes).
   - Lists only verified public URLs, departments, KES/M-Pesa checkout facts, and `+254 741 298268`. Exposes zero internal APIs or private routes.

---

## 2. Answer Engine Optimization (AEO) Implementation

1. **Structured Customer Q&A (`/faq`):**
   - Grouped into Shopping & Products, M-Pesa Payments, Delivery & Pickup, and Returns, Refunds & Support.
   - All answers are directly visible in semantic `<dl><dt><h3>...</h3></dt><dd>...</dd></dl>` markup (not hidden inside JS-only accordions) and paired with validated `FAQPage` JSON-LD.
2. **Factual Discipline:**
   - Delivery fees are documented honestly as zone-based and calculated at checkout.
   - M-Pesa payments are documented honestly as verified via backend confirmation before orders are marked paid.
   - Items requiring owner policy confirmation (specific return window days, physical address, business email, exact delivery SLAs) are documented in `BUSINESS-DECISIONS.md` rather than invented.

---

## 3. GEO / AEO Extraction Verification

Verified via headless Chrome DOM inspection on 12/12 public routes:
- Every page renders clean semantic HTML (`<main>`, single `<h1>`, logical `<h2>`/`<h3>` hierarchy) without requiring JS interaction to read core product, pricing, stock, or policy content.
- `Product` structured data reflects live backend prices in `KES` and real inventory `InStock` / `OutOfStock` state.
