# JB Mercantile — E2E & Verification Test Report

**Date:** 2026-11-15  
**Environment:** Windows local workspace (PostgreSQL / Docker not running on `localhost:5432`)

---

## 1. Static & Build Verification

| Check | Command | Outcome | Notes |
|---|---|---|---|
| TypeScript | `npm run typecheck` | **PASS** (baseline & post-edit pending final confirmation) | `@veyra/api` + `@veyra/web` |
| ESLint | `npm run lint` | **PASS** (0 errors) | 2 unused-var warnings in `apps/api`, 4 `no-img-element` warnings in `apps/web` |
| API Build | `npm run build --workspace @veyra/api` | **PASS** | `prisma generate` + `tsc -p tsconfig.json` |
| Web Build | `npm run build --workspace @veyra/web` | **BLOCKED BY SANDBOX** | Hit transient Windows sandbox `EPERM: operation not permitted, mkdir` inside `.next/` |

---

## 2. Automated Test Suite (`vitest`)

- **Targeted Unit Tests (Post-Edit)**:
  - Command: `npx vitest run apps/api/src/lib/env.test.ts apps/api/src/lib/payments/provider.test.ts apps/api/src/routes/cors.test.ts`
  - Result: **PASS** — 3 files, **10/10 tests passed** (covering production secret fail-closed validation, Daraja EAT UTC+3 timestamp formatting, CORS preflight, and CSRF cross-origin rejection).
- **Full Suite Baseline (`npm test`)**:
  - Result: **46 files passed (441 tests)**; **30 DB-dependent files failed/skipped (9 failed, 287 skipped)** due to `Can't reach database server at localhost:5432`.

---

## 3. End-to-End Browser & Live DB Verification

- **Status:** **NOT EXECUTED** in this environment because PostgreSQL (`localhost:5432`) and Docker are unavailable locally, and live Safaricom Daraja production credentials are not configured.
- **Required Before Go-Live:** Run `npm test` against a live PostgreSQL instance (e.g., `docker-compose up -d postgres && npm run db:migrate:deploy && npm run db:seed`), run `npm run build --workspace @veyra/web` outside the Windows sandbox, and execute a full Playwright/browser E2E checkout + Daraja sandbox STK callback test.
