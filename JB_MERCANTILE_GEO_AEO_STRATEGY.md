# JB Mercantile — GEO & AEO Strategy

**Primary Market:** Kenya
**Language Locale:** `en-KE`
**Currency & Payment:** KES / M-Pesa

---

## 1. Geographic Optimization (GEO) — Kenya-First Without Fabricated Claims

- **Implemented & Verified:**
  - `<html lang="en-KE">` in `apps/web/app/layout.tsx`, `openGraph.locale: 'en_KE'`, and `inLanguage: 'en-KE'` across JSON-LD entities.
  - Natural Kenyan context across homepage, category pages, product pages, `/guides`, `/about`, `/contact`, and `/shipping-policy` (KES pricing, M-Pesa checkout, pickup/local/courier delivery options configured at checkout).
  - Consistent business identity from `apps/web/lib/business-contact.ts` across header, footer, `/contact`, `/about`, `/faq`, JSON-LD, `llms.txt`, and `llms-full.txt`:
    - Primary phone: `+254 751 627215`
    - Secondary phones: `+254 729 934671`, `+254 741 298268`
    - Email: `infor@jbmercantile.co.ke`
- **No fabricated claims:** Zero invented Nairobi street addresses, branch locations, pickup points, or unverified county-specific delivery promises.

---

## 2. Google Business Profile (GBP) & Kenyan Directories

- **Status:** `Requires business-owner confirmation`
- **Eligibility Assessment:** Under Google Business Profile guidelines, **online-only retailers without a staffed physical storefront or in-person service area are generally not eligible** for a GBP storefront listing. Creating a listing with a residential or virtual/P.O. Box address risks suspension.
- **Owner Action Required:**
  1. Confirm whether JB Mercantile operates a physical retail shop, showroom, or staffed customer pickup counter with signage and fixed hours.
  2. If yes, supply the exact verified street address, opening hours, and storefront photos before creating a GBP or adding `LocalBusiness` JSON-LD.
  3. If online-only, do **not** create a fake GBP listing; focus local discovery on `https://jbmercantile.co.ke`, Kenyan retail directories that accept online businesses, and verified social profiles.

---

## 3. Answer Engine Optimization (AEO)

- **Implemented & Verified:**
  - **Answer-first `/guides` hub (`apps/web/app/guides/`):** Each guide opens with a concise "Quick Answer" box directly answering the core customer question before supporting bulleted steps:
    - `/guides/footwear-sizing-and-care`
    - `/guides/fashion-fit-and-care`
    - `/guides/shopping-with-mpesa-in-kenya`
  - **Structured `/faq` (`apps/web/app/faq/page.tsx`):** Grouped by Shopping & Products, M-Pesa Payments, Delivery & Pickup, and Returns, Refunds & Support using semantic `<dl>` / `<dt>` / `<dd>` markup and direct operational answers grounded in actual backend behavior.
  - **Category buyer guidance (`apps/web/app/categories/[slug]/page.tsx`):** Links each category directly to its relevant buying/care guide, delivery policy, and FAQ.
