# JB Mercantile — Google Merchant Center & Business Profile Readiness

**Date:** 2026-12-08  
**Phase:** 16.6 (Business Trust & Merchant Readiness)

---

## 1. Policy Consistency Audit

Audited `shipping-policy`, `returns-policy`, `privacy-policy`, `terms-and-conditions`, `faq`, `contact`, `about`, `Footer`, and `CheckoutPageClient`:
- **Consistent:** All contact numbers (`+254 751 627215`, `+254 729 934671`, `+254 741 298268`) and email (`infor@jbmercantile.co.ke`) come from `apps/web/lib/business-contact.ts`.
- **Consistent:** Currency (`KES`), M-Pesa checkout description, and "cart does not reserve stock" are consistent across FAQ, Terms, and Product/Checkout UI.
- **No fabricated claims:** Shipping rates/timelines and return window days are not invented on policy pages; checkout calculates zone fees on the backend.

---

## 2. Google Merchant Center Field Readiness

| Field / Requirement | Status | Notes |
|---|---|---|
| `id`, `title`, `description` | Available (require validation) | Backend-published products only (`source !== 'fallback'`). |
| `price`, `currency` (`KES`) | Verified and available | Authoritative backend integer/decimal KES prices. |
| `link` | Verified and available | Canonical `https://jbmercantile.co.ke/products/<slug>`. |
| `image_link` | Available (require validation) | Must be public HTTPS URLs (Cloudinary or `jbmercantile.co.ke`). |
| `availability` | Verified and available | Derived from live backend variant stock (`in_stock` / `out_of_stock`). |
| `brand` / GTIN / MPN | Missing / Optional | `JB Mercantile` fallback brand; manufacturer GTIN/brand per SKU requires catalog data. |
| Shipping rates & timelines | Owner-confirmation dependent | Merchant Center requires explicit shipping cost/delivery-time rules. |
| Return & refund window | Owner-confirmation dependent | Merchant Center requires explicit return window (days) and refund timeline. |
| Live public storefront | Blocked by external deployment | Must be publicly reachable over HTTPS before Merchant Center verification. |

### Safe Feed Helper (`apps/web/lib/merchant-feed.ts`)
- Implemented `isMerchantEligibleProduct()` and `buildMerchantFeedItems()` with unit tests in `apps/web/lib/merchant-feed.test.ts`.
- Strictly excludes `source === 'fallback'` preview products and items missing images or positive KES prices.
- No public feed endpoint is exposed or submitted externally without owner authorization.

---

## 3. Google Business Profile Eligibility

- **Status:** **Requires Business-Owner Confirmation.**
- Do **not** create a Google Business Profile or publish `LocalBusiness` schema until the owner confirms whether JB Mercantile operates as an online-only retailer, a service-area business, or a customer-facing physical storefront with verified opening hours and street address.
