# JB Mercantile — Phase 14 Security Verification

**Date:** 2026-11-15  
**Scope:** `apps/api`, `apps/web`, `.env.example`

---

## 1. Verified Security Controls

| Control | Implementation | Verification Evidence | Status |
|---|---|---|---|
| **Production Secret Fail-Closed** | `parseEnv` `superRefine` in `apps/api/src/lib/env.ts` rejects default `DEV_AUTH_SECRET` / `DEV_SESSION_SECRET` when `NODE_ENV === 'production'` | `apps/api/src/lib/env.test.ts` (3/3 passed) | **PASS** |
| **M-Pesa Callback Auth** | `verifyMpesaCallbackAuth` in `apps/api/src/routes/payments.ts` (`x-mpesa-callback-secret` / `?token=` via `crypto.timingSafeEqual`; fails closed in `production`) | `payments.test.ts` tests missing token, unequal-length token, wrong same-length token (`401`), and valid token (`200`) | **PASS** |
| **Log Secret Redaction** | `redactUrlSecrets` + Pino `redact` in `apps/api/src/lib/logger.ts` | Verified `url: "/api/v1/payments/mpesa/initiate?token=[REDACTED]"` in test logs | **PASS** |
| **CSRF Protection** | `onRequest` hook in `apps/api/src/app.ts` checks `Origin` (`isAllowedOrigin`) and `Sec-Fetch-Site === 'cross-site'` for cookie-authenticated mutations | `apps/api/src/routes/cors.test.ts` (4/4 passed) | **PASS** |
| **RBAC & IDOR Fencing** | `requireAuth`, `requireOperationsAccess`, `requireFinancialAccess`, `requirePermission` (`apps/api/src/middleware/auth.ts`) + order/payment ownership checks | `rbac*.test.ts`, `security.test.ts`, `admin-customers-authz.test.ts` all passed in full `npm test` | **PASS** |
| **Frontend Secret Hygiene** | Only `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL` are public; `.env` is gitignored; `.env.example` has placeholders only | Verified `.env.example` and `apps/web` | **PASS** |
