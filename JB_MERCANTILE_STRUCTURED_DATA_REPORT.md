# JB Mercantile — Structured Data & Entity Graph Report

**Module:** `apps/web/lib/seo.ts`
**Serializer:** `apps/web/lib/json-ld.ts` (`toJsonLd`)

---

## 1. Entity Graph Architecture (`@id` Linking)

- **Implemented & Verified:**
  - `https://jbmercantile.co.ke/#organization` (`Organization` + `OnlineStore`)
  - `https://jbmercantile.co.ke/#website` (`WebSite`, `publisher: { '@id': .../#organization }`)
  - `https://jbmercantile.co.ke/<path>#webpage` (`WebPage` / `AboutPage` / `ContactPage` / `CollectionPage`, `isPartOf: { '@id': .../#website }`, `about`/`mainEntity: { '@id': .../#organization }`)
  - `https://jbmercantile.co.ke/products/<slug>#product` (`Product`, `mainEntityOfPage: { '@id': ...#webpage }`, `offers.seller: { '@id': .../#organization }`)
  - `https://jbmercantile.co.ke/guides/<slug>#article` (`Article`, `author` & `publisher` linked to `#organization`, `mainEntityOfPage` linked to `#webpage`)

---

## 2. Schema Types Implemented & Verified

| Schema Type | Where Emitted | Verified Data Rules | Status |
|---|---|---|---|
| `Organization`, `OnlineStore` | `app/layout.tsx` (global) | `JB Mercantile`, `KES`, `M-Pesa`, `Kenya`, all 3 verified phones (`+254751627215`, `+254729934671`, `+254741298268`), `infor@jbmercantile.co.ke` | Implemented & Verified |
| `WebSite` | `app/layout.tsx` (global) | `inLanguage: 'en-KE'`, `SearchAction` targeting `/search?q={search_term_string}` | Implemented & Verified |
| `WebPage` | `/`, `/faq`, `/products/[slug]`, `/guides`, `/guides/[slug]` | Links `isPartOf` to `#website` and `about` to `#organization` | Implemented & Verified |
| `AboutPage`, `ContactPage` | `/about`, `/contact` | Links `mainEntity` to `#organization` without duplicating `Organization` | Implemented & Verified |
| `BreadcrumbList` | `/shop`, `/categories`, `/categories/[slug]`, `/collections/[slug]`, `/products/[slug]`, `/guides`, `/guides/[slug]`, `/about`, `/contact`, `/faq`, policy pages | Matches visible breadcrumb navigation | Implemented & Verified |
| `CollectionPage` + `ItemList` | `/shop`, `/categories/[slug]`, `/collections/[slug]` | Emits `ItemList` only when products exist on the page | Implemented & Verified |
| `Product` + `Offer`/`AggregateOffer` | `/products/[slug]` | `KES` currency, `NewCondition`, normalized absolute image URLs, `InStock` only when backend variant stock > 0, `OutOfStock` for fallback/unavailable items, `AggregateRating` omitted unless real backend reviews exist | Implemented & Verified |
| `Article` | `/guides/[slug]` | `headline`, `description`, `datePublished`, `dateModified`, `author`/`publisher` = `#organization` (no invented human author credentials) | Implemented & Verified |

---

## 3. Intentionally Excluded / Gated Schema

- **`FAQPage` on `/faq`:** Removed from `/faq` output (`app/faq/page.tsx`) because Google restricts FAQ rich results to authoritative government and health websites—not ordinary retail stores. `buildFaqJsonLd` remains available in `lib/seo.ts` for unit-test compatibility, while `/faq` uses clean semantic `<dl>`/`<dt>`/`<dd>` HTML + `WebPage` + `BreadcrumbList`.
- **`LocalBusiness` / `PostalAddress`:** Not emitted. `Requires business-owner confirmation` — JB Mercantile has no verified physical retail address in the repository.
- **`sameAs` social links:** Not emitted until official social media URLs are supplied and verified by the business owner.

---

## 4. External Validation Status

- **Pending external configuration:** Google Rich Results Test and Schema.org Validator require public deployment (`https://jbmercantile.co.ke`) or tunnel access to validate live URLs externally. Local structural assertions are verified in `apps/web/lib/seo.test.ts`.
