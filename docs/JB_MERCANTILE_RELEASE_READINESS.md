# JB Mercantile — Release Readiness & Acceptance Matrix

**Date:** 2026-11-15  
**Release Decision:** **NOT ACCEPTED** (All local backend, database, security, and automated test gates PASS; blocked on external hosting/DNS/Daraja verification, `@veyra/web` build outside Windows sandbox, browser E2E, and business-owner launch decisions.)

---

## 1. Release Acceptance Matrix

| Gate | Required Evidence | Status |
|---|---|---|
| Repository integrity | `git status`, clean branch `main`, reviewed diffs | **PASS** |
| API TypeScript | `npm run typecheck` (`tsc --noEmit`) | **PASS** |
| Web TypeScript | `npm run typecheck` (`tsc --noEmit`) | **PASS** |
| ESLint | `npm run lint` (0 errors) | **PASS** |
| API production build | `npm run build --workspace @veyra/api` | **PASS** |
| Web production build | `npm run build --workspace @veyra/web` | **BLOCKED** (Windows sandbox `EPERM` on `mkdir .next/`) |
| Prisma generation | `prisma generate` | **PASS** |
| PostgreSQL migrations | `prisma migrate deploy` + `status` on isolated `veyra_migration_verify` | **PASS** |
| Database tests | Live PG 18 execution | **PASS** |
| Full test suite | `npm test` — 76/76 files, 745/745 tests | **PASS** |
| M-Pesa callback security | `payments.test.ts` + `logger.ts` redaction | **PASS** |
| Payment lifecycle | Sandbox/mocked Daraja tests (`payments.test.ts` 21/21); live Daraja **BLOCKED** | **BLOCKED** (live Daraja credentials) |
| Refund integrity | Concurrent `FOR UPDATE` + `Order.paymentStatus` sync (`return-restock.test.ts` 3/3) | **PASS** |
| Checkout integrity | Idempotency & `Serializable` transaction (`commerce.test.ts` 16/16) | **PASS** |
| Inventory integrity | Atomic reservation & concurrency (`commerce.test.ts`, `reservations.test.ts`) | **PASS** |
| Authentication & Authorization | `auth*.test.ts`, `rbac*.test.ts`, `security.test.ts`, `cors.test.ts` | **PASS** |
| Frontend UX & Accessibility | Code/token/unit tests pass; live browser/Playwright E2E **NOT RUN** | **NOT RUN** |
| Deployment / DNS / TLS / Backup | Vercel, Render, Cloudflare, PG restore test | **BLOCKED** (external infra access) |
| Business readiness | `LAUNCH-GATE.md` & `BUSINESS-DECISIONS.md` | **BLOCKED** (owner decisions) |
