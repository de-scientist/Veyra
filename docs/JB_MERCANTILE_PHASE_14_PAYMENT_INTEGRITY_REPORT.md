# JB Mercantile — Phase 14 Payment Integrity Report

**Date:** 2026-11-15  
**Scope:** M-Pesa Daraja integration (`apps/api/src/lib/payments/`), Checkout (`apps/api/src/lib/checkout.ts`), Refunds (`apps/api/src/lib/returns.ts`)

---

## 1. M-Pesa Daraja Lifecycle Verification

- **OAuth & STK Push (`apps/api/src/lib/payments/mpesa.ts`):**
  - Token cached with 60s safety margin; 15s `AbortController` timeout on Daraja calls.
  - `formatMpesaTimestamp` formats `YYYYMMDDHHmmss` in East Africa Time (UTC+3), verified by unit test (`provider.test.ts`).
  - Strict positive integer KES validation (`Number.isInteger(input.amount) && input.amount > 0`) — never silently rounds fractional totals.
  - Production mode enforces HTTPS `MPESA_CALLBACK_URL`, `MPESA_ENVIRONMENT=production`, and `MPESA_CALLBACK_SECRET`.
- **Callback & Query Choke Point (`apps/api/src/lib/payments/service.ts`):**
  - `applyProviderResult` enforces atomic row claims (`updateMany` on `PENDING` / `{ not: 'PAID' }`), rejects amount mismatches (`RECONCILIATION_REQUIRED`), never downgrades `PAID` to `FAILED`, and converts `ACTIVE` inventory reservations to `CONVERTED` (`OUT` movement).
  - STK Query (`POST /payments/:paymentId/query`) leaves `UNKNOWN` provider states untouched (`PENDING`).
- **Reconciliation (`GET /admin/payments/reconciliation`, `POST /admin/payments/reconciliation/run`):**
  - Identifies stale `PENDING` M-Pesa payments, `RECONCILIATION_REQUIRED` failures, `Payment`/`Order` status desyncs, and `PAID` orders with `ACTIVE` reservations; optionally probes Daraja STK Query for stale `PENDING` attempts.
  - Verified by `payments.test.ts` (21/21 passed).

---

## 2. Refund Concurrency & Order Sync (`apps/api/src/lib/returns.ts`)

- `completeManualRefund` locks the parent `Payment` row (`SELECT "id" FROM "Payment" WHERE "id" = ... FOR UPDATE`), aggregates `SUCCEEDED` refunds, atomically claims the `Refund` row, creates `RefundTransaction`, updates both `Payment.status` and `Order.paymentStatus` (`PARTIALLY_REFUNDED` / `REFUNDED`), and writes an `AuditLog` (`AuditAction.PAYMENT_UPDATED`).
- Verified by concurrent refund test in `apps/api/src/lib/return-restock.test.ts` (3/3 passed).

---

## 3. External Payment Dependency

- **Live Safaricom Daraja Production Verification:** **BLOCKED** — live `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, and public HTTPS callback reachability are not available in this local environment. All payment tests used mocked Daraja HTTP transport.
