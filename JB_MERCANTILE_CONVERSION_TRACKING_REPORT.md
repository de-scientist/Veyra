# JB Mercantile — Conversion Tracking Report

**Date:** 2026-12-08  
**Phase:** 16.4 (Ecommerce Conversion Intelligence)  
**Currency:** `KES`

---

## 1. Instrumented Ecommerce Funnel

| Stage | Event Name | Source Component | Catalogue / Integrity Rule |
|---|---|---|---|
| Product view | `view_item` | `ProductActions.tsx` | `source: 'fallback'` marks `is_preview: true` and omits price |
| Add to cart | `add_to_cart` | `ProductActions.tsx` | Backend products only; blocked for fallback items |
| Cart view | `view_cart` | `CartPageClient.tsx` | Backend cart items + authoritative KES subtotal |
| Remove from cart | `remove_from_cart` | `CartPageClient.tsx` | Backend cart item removed |
| Checkout start | `begin_checkout` | `CheckoutPageClient.tsx` | Authenticated backend cart only |
| Payment choice | `add_payment_info` | `CheckoutPageClient.tsx` | `mpesa_stk` or `mpesa_manual` |
| Payment initiated | `payment_initiated` | `OrderConfirmationClient.tsx` | Fires on STK Push start or non-replayed manual claim submit |
| Payment failed | `payment_failed` | `OrderConfirmationClient.tsx` | Fires when backend reports `payment.status === 'FAILED'` |
| Verified purchase | `purchase` | `OrderConfirmationClient.tsx` | **Only** when backend `order.paymentStatus === 'PAID'` or `payment.status === 'PAID'` |

---

## 2. Purchase Integrity & Deduplication Controls

1. **Server-Authoritative Gate:** `trackPurchase()` rejects `UNPAID`, `PENDING`, `FAILED`, `REFUNDED`, and `PARTIALLY_REFUNDED` states. Opening `/order-confirmation/[orderNumber]` or clicking "Pay with M-Pesa" never triggers `purchase`.
2. **Idempotency / Deduplication:** Recorded `orderNumber`s are tracked in `sessionTrackedPurchases` and `sessionStorage` (`jb:tracked-purchases`). Browser refreshes, polling ticks, and repeat visits never double-count.
3. **Authoritative Totals:** `value`, `shipping`, and `discount` come from the persisted backend `Order` record (`order.grandTotal`, `order.shippingTotal`, `order.discountTotal`).
4. **Fallback Preview Protection:** Fallback items (`source === 'fallback'`) cannot fire `add_to_cart`, `begin_checkout`, or `purchase`.
5. **Fail-Safe Execution:** Adapter exceptions are caught; analytics never blocks checkout or payment confirmation.

---

## 3. Automated Verification

Covered by `apps/web/lib/analytics.test.ts` (mocked adapter + storage):
- Consent denial & consent revocation
- Full funnel events (`view_item` -> `payment_failed`)
- Non-`PAID` status rejection (`UNPAID`, `PENDING`, `FAILED`, `REFUNDED`, `PARTIALLY_REFUNDED`)
- Verified `PAID` purchase and repeat-load deduplication
- Fallback preview item restrictions
- PII stripping & search query redaction
- Provider error resilience
