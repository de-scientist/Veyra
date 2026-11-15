# JB Mercantile — Phase 14 Execution Report

**Date:** 2026-11-15  
**Branch:** `main` (starting from commit `436add4`)  
**Stack:** Node.js + TypeScript + Fastify (`apps/api`) + Next.js 14 (`apps/web`) + Prisma ORM + PostgreSQL 18 (`prisma/`)

---

## 1. Executive Summary

Phase 14 independently revalidated all prior remediations against a live local PostgreSQL 18 instance, closed confirmed security and financial-integrity gaps, verified forward-only database migrations on an isolated temporary database, and executed the complete 76-file automated test suite.

- **Full Test Suite (`npm test`):** **76/76 files passed, 745/745 tests passed, 0 failed, 0 skipped** against PostgreSQL 18 (`localhost:5432`).
- **TypeScript (`npm run typecheck`):** **PASS** (0 errors across `@veyra/api` and `@veyra/web`).
- **ESLint (`npm run lint`):** **PASS** (0 errors; 2 unused-var warnings in API, 4 `no-img-element` warnings in web).
- **API Build (`npm run build --workspace @veyra/api`):** **PASS** (`prisma generate` + `tsc`).
- **Isolated DB Migration (`prisma migrate deploy` + `status`):** **PASS** on temporary `veyra_migration_verify` database.
- **Web Build (`npm run build --workspace @veyra/web`):** **BLOCKED** in this Windows sandbox (`EPERM: operation not permitted, mkdir` inside `.next/`).
- **Release Decision:** **NOT ACCEPTED** for immediate public commercial launch due to unverified external production infrastructure (Vercel, Render, Cloudflare DNS, live Daraja credentials, and unverified `@veyra/web` production build outside the Windows sandbox).

---

## 2. Issues Identified & Remediated in Phase 14

| ID | Severity | Issue & Root Cause | Code Fix | Verification |
|---|---|---|---|---|
| P14-1 | **P0** | Secret-bearing M-Pesa callback URL (`?token=...`) and auth headers logged in plain text by Pino | Added `redactUrlSecrets` request URL serializer + header `redact` list in `apps/api/src/lib/logger.ts` | Verified `[REDACTED]` in `payments.test.ts` logs |
| P14-2 | **P0** | Silent KES rounding in `mpesa.ts` (`Math.round`) could mismatch `Payment.amount` (`Decimal(10,2)`) on callback and fail legitimate payments | Restored strict integer-KES validation in `apps/api/src/lib/payments/mpesa.ts` (never silently alters agreed order amount) | `payments.test.ts` (21/21) |
| P14-3 | **P1** | Concurrent partial refunds on the *same* `Payment` could race past `aggregate` balance check under `ReadCommitted` isolation | Added `SELECT "id" FROM "Payment" WHERE "id" = ... FOR UPDATE` row lock + `AuditAction.PAYMENT_UPDATED` log in `apps/api/src/lib/returns.ts` | Concurrent refund serialization test in `return-restock.test.ts` (3/3) |
| P14-4 | **P1** | No admin M-Pesa reconciliation workflow to detect stale `PENDING` payments, `RECONCILIATION_REQUIRED` failures, or `Payment`/`Order` desyncs | Added `getPaymentReconciliationReport`, `runMpesaReconciliation`, and `GET`/`POST /admin/payments/reconciliation*` in `apps/api/src/lib/payments/service.ts` & `routes/payments.ts` | `payments.test.ts` (21/21) |
| P14-5 | **P1** | `placeOrder` interactive `Serializable` transaction hit Prisma's default `5000ms` timeout (`P2028`) under load | Increased `maxWait: 10000, timeout: 15000` in `apps/api/src/lib/checkout.ts` | `payments.test.ts` + `commerce.test.ts` |
| P14-6 | **P2** | `vitest.config.ts` default `5s`/`10s` timeouts and file parallelism saturated local Postgres; `zz-tmp-load.test.ts` had broken import path | Configured `testTimeout: 30000, hookTimeout: 30000, fileParallelism: false` in `vitest.config.ts`; fixed `zz-tmp-load.test.ts` | Full `npm test`: 76/76 files, 745/745 tests passed |

---

## 3. Files Modified / Created

- **Code & Config:** `apps/api/src/lib/logger.ts`, `apps/api/src/lib/payments/mpesa.ts`, `apps/api/src/lib/payments/service.ts`, `apps/api/src/routes/payments.ts`, `apps/api/src/lib/returns.ts`, `apps/api/src/lib/checkout.ts`, `vitest.config.ts`.
- **Tests:** `apps/api/src/lib/payments/payments.test.ts`, `apps/api/src/lib/return-restock.test.ts`, `apps/api/src/lib/zz-tmp-load.test.ts`.
- **Docs:** `docs/JB_MERCANTILE_PHASE_14_EXECUTION_REPORT.md`, `docs/JB_MERCANTILE_PHASE_14_SECURITY_VERIFICATION.md`, `docs/JB_MERCANTILE_PHASE_14_PAYMENT_INTEGRITY_REPORT.md`, `docs/JB_MERCANTILE_PHASE_14_DATABASE_AND_TEST_REPORT.md`, `docs/JB_MERCANTILE_PHASE_14_DEPLOYMENT_VERIFICATION.md`, `docs/JB_MERCANTILE_RELEASE_READINESS.md`.
