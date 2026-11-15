# JB Mercantile — Release Readiness & Defect Register

**Date:** 2026-11-15  
**Overall Status:** **NOT READY FOR PUBLIC LAUNCH** (Code security & integrity defects resolved; blocked on external infrastructure, live DB E2E run, and business/legal gates).

---

## 1. Prioritized Defect Register

| ID | Severity | Issue | Status | Notes |
|---|---|---|---|---|
| 1 | P0 | Unauthenticated M-Pesa callback endpoint | **Resolved** | `MPESA_CALLBACK_SECRET` + `timingSafeEqual` check in `apps/api/src/routes/payments.ts` |
| 2 | P0 | Hardcoded `AUTH_SECRET`/`SESSION_SECRET` fallbacks in prod | **Resolved** | `superRefine` fail-closed check in `apps/api/src/lib/env.ts` (unit tested) |
| 3 | P0 | M-Pesa Daraja timestamp used server local TZ instead of EAT | **Resolved** | `formatMpesaTimestamp` UTC+3 in `apps/api/src/lib/payments/mpesa.ts` (unit tested) |
| 4 | P1 | Refund completion race condition & `Order.paymentStatus` desync | **Resolved** | Atomic `updateMany` claim + `order.update` in `apps/api/src/lib/returns.ts` |
| 5 | P1 | CSRF exposure on cookie-authenticated mutating routes | **Resolved** | `onRequest` `Origin`/`Sec-Fetch-Site` check in `apps/api/src/app.ts` (unit tested) |
| 6 | P1 | M-Pesa STK Push rejected fractional KES amounts | **Resolved** | Rounded positive KES amount in `apps/api/src/lib/payments/mpesa.ts` |
| 7 | P1 | Concurrent checkout `P2002` idempotency race could 500 | **Resolved** | Bounded wait + `409 CHECKOUT_CONFLICT` in `apps/api/src/lib/checkout.ts` |
| 8 | P1 | Missing `NEXT_PUBLIC_APP_URL` & stale Vite/Veyra env vars | **Resolved** | Updated `.env.example` |
| 9 | P2 | Admin inventory low-stock/out-of-stock pagination bug | **Resolved** | Fixed in `apps/api/src/routes/catalogue.ts` |
| 10 | P2 | No auth redirect guard on `/account/*` | **Resolved** | Added `status === 'guest'` redirect in `apps/web/components/AccountNav.tsx` |
| 11 | P2 | Metadata `title.template` double-suffixing | **Resolved** | Fixed 14 child routes in `apps/web/app/` |
| 12 | P2 | `getCookieOptions()` `sameSite: 'none'` with `secure: false` in dev | **Resolved** | Environment-aware cookie & `clearCookie` options in `apps/api/src/routes/auth.ts` |
| 13 | P2 | Exchange returns single-item only & no completion endpoint | **Unresolved** | Multi-item exchange & fulfillment workflow deferred |
| 14 | P2 | Stale inventory reservations only released manually | **Unresolved** | Scheduled/contention sweep not yet automated |
| 15 | P3 | Primary Royal Blue token variance (`#1d4ed8` vs `#004aad`) | **Resolved** | Aligned in `apps/web/app/globals.css` |
| 16 | P3 | Broken `aria-labelledby` on HomePage | **Resolved** | Fixed in `apps/web/app/page.tsx` |
| 17 | — | Full DB-backed test suite & browser E2E verification | **Blocked by external configuration** | PostgreSQL/Docker not running locally |
| 18 | — | Hosting, DNS/TLS, backups, monitoring, live M-Pesa, legal pages | **Requires business-owner decision / Blocked** | See `LAUNCH-GATE.md` and `BUSINESS-DECISIONS.md` |

---

## 2. Recommended Next Phase

1. Provision PostgreSQL locally (or in staging) and run `npm run db:migrate:deploy`, `npm run db:seed`, and `npm test` to verify all 76 test files pass.
2. Run `npm run build --workspace @veyra/web` outside the Windows sandbox.
3. Complete `LAUNCH-GATE.md` and `BUSINESS-DECISIONS.md` items (domain DNS, Render/Vercel env vars, Safaricom production Daraja credentials, shipping rates, legal policy pages).
