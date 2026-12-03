# JB Mercantile — Phase 15 Browser E2E Test Report

**Date:** 2026-12-03  
**Runner:** Local Headless Chrome via CDP (`scripts/phase15-browser-verify.mjs`) against live production builds (`next start` on `:3100`, Fastify API on `:3001`, PostgreSQL 18 on `:5432`).  
**Note on Playwright:** `npm install -D @playwright/test` timed out due to restricted/offline registry access in this environment; real Chrome CDP automation was used instead to verify live rendered DOM and browser interactions without skipping browser E2E.

---

## 1. Customer Journeys & Automated Checks

| Journey / Check | Verification Scope | Method | Result |
|---|---|---|---|
| **Journey A — Public Storefront & Cart** | Open `/products/jikoni-electric-kettle`, click "Add to cart", navigate to `/cart`, confirm `Shopping cart` heading & 1 item, click "Remove", confirm 0 items | Real Headless Chrome (390×844) | **PASS** |
| **Journey B — Auth Guard & Registration UI** | Guest visit to `/checkout` redirects cleanly to `/login?redirect=%2Fcheckout`; `/register` renders email + password form | Real Headless Chrome (390×844) | **PASS** |
| **Journey C — Checkout & Concurrency** | Checkout preview, order creation, idempotency, inventory reservation, `Serializable` transaction rollback | Vitest DB-backed `commerce.test.ts` (live PG 18) | **PASS** |
| **Journey D — M-Pesa Daraja Lifecycle** | Integer-KES validation, callback secret auth (`timingSafeEqual`), duplicate/replay callbacks, reconciliation report & runner, log redaction | Vitest `payments.test.ts` (mocked Daraja HTTP); Live Daraja sandbox/prod **BLOCKED** (no live credentials) | **PASS (mocked) / BLOCKED (live)** |
| **Journey E — Admin & Refund Workflows** | RBAC fencing, concurrent `FOR UPDATE` refund serialization, `Order.paymentStatus` sync, audit logging | Vitest `return-restock.test.ts`, `rbac*.test.ts`, `security.test.ts` (Phase 14 baseline + Phase 15 regression) | **PASS** |
| **Phase 15L — SEO / GEO / AEO / Responsive / A11y** | 3 crawl endpoints + 12 indexable SEO routes + 7 noindex routes + 72 responsive viewport checks + 12 a11y checks | Real Headless Chrome (`scripts/phase15-browser-verify.mjs`) | **PASS (0 failures)** |

---

## 2. Rate-Limiter Verification Bonus Finding

During the first browser run (which executed 100+ rapid page loads in <3 minutes), the API's production rate limiter (`RATE_LIMIT_MAX=100/min`) accurately returned HTTP `429 Rate limit exceeded` and protected backend endpoints. Re-running with `RATE_LIMIT_MAX=1000` in the E2E harness allowed Journey A and all 106 browser checks to finish with `EXIT=0`.
