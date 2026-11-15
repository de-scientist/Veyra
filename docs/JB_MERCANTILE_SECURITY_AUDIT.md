# JB Mercantile — Security Audit

**Date:** 2026-11-15  
**Scope:** `apps/api`, `apps/web`, `.env.example`

---

## 1. Security Controls Verified

- **Session Authentication (`apps/api/src/middleware/auth.ts`)**: Opaque session tokens (`veyra_session` httpOnly cookie) hashed via `SHA256(AUTH_SECRET:token)` in PostgreSQL `Session`. Inactive/suspended/deleted users fail immediately (`assertUserActive`).
- **RBAC (`apps/api/src/lib/permissions.ts`)**: Per-request `RolePermission` resolution; administrative routes enforce `requireOperationsAccess` / `requireFinancialAccess` and `requirePermission(...)`.
- **Rate Limiting & Headers (`apps/api/src/app.ts`, `apps/web/next.config.mjs`)**: `@fastify/helmet`, `@fastify/rate-limit` (stricter limits on auth and sensitive endpoints), `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`.
- **Payment Integrity**: Order totals are calculated server-side from authoritative PostgreSQL product/variant/shipping records; M-Pesa STK initiation never marks orders `PAID`.

---

## 2. Vulnerabilities Remediated in This Audit

| ID | Severity | Finding | Remediation & File |
|---|---|---|---|
| SEC-1 | **P0** | Unauthenticated `POST /api/v1/payments/mpesa/callback` allowed forged `ResultCode: 0` callbacks | Added `verifyMpesaCallbackAuth` (`x-mpesa-callback-secret` / `?token=` via `crypto.timingSafeEqual` against `MPESA_CALLBACK_SECRET`, failing closed in `production`) in `apps/api/src/routes/payments.ts` and `apps/api/src/lib/payments/mpesa.ts`. |
| SEC-2 | **P0** | Hardcoded `AUTH_SECRET` / `SESSION_SECRET` dev fallbacks active in `NODE_ENV=production` | Added `superRefine` in `apps/api/src/lib/env.ts` rejecting dev fallback secrets when `NODE_ENV === 'production'`. |
| SEC-3 | **P1** | Cookie-authenticated mutating endpoints lacked CSRF `Origin`/`Sec-Fetch-Site` validation | Added `onRequest` CSRF origin check for cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` routes in `apps/api/src/app.ts` (webhook paths exempt). |
| SEC-4 | **P2** | `getCookieOptions()` used `sameSite: 'none'` with `secure: false` in dev; `clearCookie` omitted attributes | Scoped `sameSite: 'lax', secure: false` in dev/test and `sameSite: 'none', secure: true` in production; matched `clearCookie` attributes in `apps/api/src/routes/auth.ts`. |
| SEC-5 | **P1** | `.env.example` contained stale `VITE_GOOGLE_CLIENT_ID` and duplicate `GOOGLE_CLIENT_ID` | Cleaned `.env.example`, added `NEXT_PUBLIC_APP_URL` and `MPESA_CALLBACK_SECRET`. |

---

## 3. Remaining Security Considerations

- **Strict CSP**: `apps/web/next.config.mjs` defers a strict `Content-Security-Policy` header; recommended once production CDN/analytics origins are finalized.
- **Password Reset / Email Verification**: `FORMALLY DEFERRED` per `BUSINESS-DECISIONS.md` until a verified email vendor with SPF/DKIM/DMARC is provisioned.
- **Daraja Callback IP Allowlist**: Optional defense-in-depth alongside `MPESA_CALLBACK_SECRET` once Safaricom production callback egress IPs are confirmed.
