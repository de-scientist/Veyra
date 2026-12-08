# JB Mercantile — Content, Authority & Product Distribution Strategy

**Domain:** `https://jbmercantile.co.ke`
**Brand Pillars:** Fashion • Footwear • Kitchen & Home

---

## 1. Editorial & Topical Authority Pillars

- **Implemented (`/guides`):**
  1. `/guides/footwear-sizing-and-care` — Footwear sizing (EU/variant check), style comparison (sneakers, loafers, formal, sandals/slippers), and care.
  2. `/guides/fashion-fit-and-care` — Garment fit selection, fabric & care basics across dresses, tops, shirts, jeans, trousers, and jumpsuits.
  3. `/guides/shopping-with-mpesa-in-kenya` — Step-by-step online ordering in KES, delivery preview, and verified M-Pesa STK Push / Paybill / Pochi checkout.
- **Recommended (Editorial Calendar — Pending Owner Review Before Publication):**
  - **Month 1 (Days 1–30):** Kitchen & Home essentials selection guide (published only once live Kitchen & Home backend inventory is stocked).
  - **Month 2 (Days 31–60):** Smart-casual workwear styling in Kenya; Sneaker cleaning and sole care for rainy seasons.
  - **Month 3 (Days 61–90):** Seasonal wardrobe checklist; Care guide for formal leather/synthetic footwear.
- **Editorial Quality Guardrails:** Every article must answer a real customer question, link to relevant categories/policies, avoid keyword stuffing, and never invent author credentials or unverified claims.

---

## 2. Legitimate Off-Page Authority Strategy

- **Recommended (Pending Execution / Owner Action):**
  - **Kenyan Business Directories:** Submit only to reputable Kenyan business and e-commerce directories that accept online-first retailers (with consistent NAP/contact details: `+254 751 627215`, `infor@jbmercantile.co.ke`, `https://jbmercantile.co.ke`).
  - **Social Profile Consistency:** `Requires business-owner confirmation` — once official Instagram, Facebook, TikTok, or X URLs are provided, link them in `Footer` and `Organization.sameAs` JSON-LD.
  - **Customer Reviews & Testimonials:** Collect genuine post-delivery reviews on the storefront (`Product.rating`) so authentic `AggregateRating` structured data is earned naturally.
  - **Prohibited:** Zero paid backlink schemes, PBNs, automated directory blasts, or fabricated reviews.

---

## 3. Social Metadata & Product Feed Readiness

- **Implemented & Verified:**
  - `buildPageMetadata()` emits unique `og:title`, `og:description`, `og:image` (normalized to absolute `https://` URLs), `og:locale: en_KE`, and `twitter:card: summary_large_image` per product, category, collection, and guide.
- **Google Merchant Center / Bing Shopping Readiness Assessment:**
  - **Status:** `Pending external configuration` & `Requires business-owner confirmation`
  - **Ready in code:** Product titles, descriptions, normalized image URLs, KES pricing, and backend stock status (`InStock`/`OutOfStock`).
  - **Required before feed submission:**
    1. Live production domain (`https://jbmercantile.co.ke`) with populated backend inventory (do **not** submit fallback preview items).
    2. Confirmed shipping rate tables and return window timelines in `/shipping-policy` and `/returns-policy` (Merchant Center requires explicit shipping cost/speed and return-window disclosures).
    3. Verified Google Merchant Center account linked to Search Console.
