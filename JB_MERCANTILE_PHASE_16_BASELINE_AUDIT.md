# JB Mercantile — Phase 16 Baseline Audit

**Date:** 2026-12-08  
**Phase:** 16.0 (Baseline Audit)  
**Canonical Domain:** `https://jbmercantile.co.ke`  
**Repository:** `C:\Users\gitau\Documents\Veyra`  
**Baseline Commit:** `2015351` (`test(seo): add technical SEO and structured data verification`)

---

## 1. Git & Repository Baseline

| Check | Observed Value | Status |
|---|---|---|
| Branch | `main` | Implemented and verified |
| Local HEAD | `2015351` | Implemented and verified |
| Remote (`origin`) | `https://github.com/de-scientist/Veyra.git` | Implemented and verified |
| Remote Sync | Up to date with `origin/main` | Implemented and verified |
| Working Tree | Clean (`nothing to commit, working tree clean`) | Implemented and verified |
| Recent Phase 15/16 Commits | `2015351`, `2d3deda`, `ae6f1cf`, `dfd0a89`, `e8b6245`, `6a27aee` | Implemented and verified |

No user-owned uncommitted changes exist in the working tree.

---

## 2. Existing Architecture

- **Monorepo:** npm workspaces (`apps/*`, `packages/*`).
- **Frontend (`apps/web`):** Next.js 14.2.15 (App Router), React 18, TypeScript, CSS design tokens in `globals.css`.
- **Backend API (`apps/api`):** Fastify 4.25, TypeScript, Zod, Pino logger, `@fastify/{cookie,cors,helmet,rate-limit}`.
- **Database (`prisma/`):** PostgreSQL via `@prisma/client` 5.22.0 with consolidated forward-only baseline migration `prisma/migrations/20261013000000_baseline/migration.sql`.
- **Shared Packages:** `packages/{config,types,validation}`.
- **Deployment Manifests:** No `vercel.json`, `render.yaml`, or Dockerfile production deployment manifests exist in-repo (`docker-compose.yml` is local dev).

---

## 3. Hosting, DNS & TLS Status

| Item | Observed Evidence | Classification |
|---|---|---|
| `jbmercantile.co.ke` DNS | Resolves to Cloudflare A (`104.21.90.193`, `172.67.160.56`) and AAAA (`2606:4700:3034::6815:5ac1`, `2606:4700:3034::ac43:a038`) | Implemented and verified (DNS) |
| `www.jbmercantile.co.ke` DNS | Resolves to the same Cloudflare A/AAAA IPs | Implemented and verified (DNS) |
| `api.jbmercantile.co.ke` DNS | Did not resolve (`Resolve-DnsName` returned no records) | Requires external configuration |
| `https://jbmercantile.co.ke` HTTPS | `curl.exe -vI --max-time 8` timed out (`Connection timed out after 8014 milliseconds`) from this environment | Blocked by infrastructure / Not externally verified |
| Frontend Hosting (Vercel) | Not verifiable from local repo or timed-out public probe | Requires external configuration |
| API & DB Hosting (Render) | Not verifiable (`api.jbmercantile.co.ke` unresolved) | Requires external configuration |

---

## 4. Production Configuration & Health Checks

### Configuration Gaps Found
1. **Frontend API URL fallback (`apps/web`):** Nine files (`lib/storefront.ts`, `lib/storefront-client.ts`, `lib/shopping-api.ts`, `lib/admin-api.ts`, `lib/analytics-api.ts`, `lib/google-auth.ts`, `lib/media-upload.ts`, `components/AuthForms.tsx`, `components/NotificationsQueueClient.tsx`) repeat `process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'`, which silently falls back to `localhost` in production builds if unset.
2. **Backend env validation (`apps/api/src/lib/env.ts`):**
   - `AUTH_SECRET` and `SESSION_SECRET` already fail closed in `NODE_ENV === 'production'` if left at dev defaults.
   - However, `CORS_ORIGIN` and `APP_URL` default to `http://localhost:3000` even when `NODE_ENV === 'production'`.
   - `MPESA_ENVIRONMENT === 'production'` does not validate that `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `MPESA_CALLBACK_URL`, and `MPESA_CALLBACK_SECRET` are configured.
   - There is no safe startup configuration diagnostics helper (reporting present/absent/invalid status without exposing secret values).

### Health Endpoints (`apps/api/src/routes/health.ts`)
- `GET /api/v1/health`: Implemented (cheap liveness check returning `{ ok: true, service, environment, timestamp, uptime }`).
- `GET /api/v1/ready`: Implemented (runs `SELECT 1` on PostgreSQL; returns `503 NOT_READY` without leaking driver details).
- **Enhancement opportunity:** Add explicit dependency-status metadata on readiness (e.g., `checks: { database: 'ok' | 'unavailable' }`, config validation status) without leaking connection strings or secrets, and add `Cache-Control: no-store` on health/readiness responses.

---

## 5. Search Engine Integration Status

| Component | File(s) | Status |
|---|---|---|
| Robots policy | `apps/web/app/robots.ts` | Implemented and verified — tiered rules for search bots (`Googlebot`, `Bingbot`, `Applebot`), AI search bots (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`), disallows `CCBot`/`Bytespider` and all private routes (`/admin/`, `/account/`, `/checkout/`, `/cart/`, `/wishlist/`, `/order-confirmation/`, `/returns`, `/login`, `/register`, `/search`, `/api/`). |
| XML Sitemap | `apps/web/app/sitemap.ts` | Implemented and verified — `force-dynamic`, includes static public routes (without fake `lastModified`), categories, collections, `/guides/*`, and only backend-published products (`product.source !== 'fallback'`). |
| Metadata & JSON-LD | `apps/web/lib/seo.ts`, `apps/web/app/layout.tsx` | Implemented and verified — `CANONICAL_DOMAIN = 'https://jbmercantile.co.ke'`, `Organization`/`OnlineStore` + `WebSite` JSON-LD, absolute asset URLs, KES currency, M-Pesa paymentAccepted. |
| Verification meta tags | `apps/web/app/layout.tsx` | Implemented — reads `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_SITE_VERIFICATION` (`msvalidate.01`); emits nothing when unset (no placeholders). |
| AI Discovery | `apps/web/public/llms.txt`, `llms-full.txt` | Implemented and verified locally; live HTTP verification pending deployment. |

---

## 6. Analytics, Privacy & Consent Status

- **Client-side / Storefront Analytics:** **None implemented.** Repository grep confirmed zero occurrences of `gtag`, `GA4`, `PostHog`, `Plausible`, `Umami`, `Mixpanel`, `Segment`, `dataLayer`, or consent banners in `apps/web`.
- **Internal Admin Analytics:** `apps/api/src/routes/analytics.ts` and `apps/web/app/admin/analytics/*` provide staff-only operational reporting (`analytics.read` permission). This is not customer storefront tracking.
- **Consent Mechanism:** None implemented. Essential cookies are strictly session/cart cookies (`veyra_session`, guest cart cookie).
- **Privacy Policy (`apps/web/app/privacy-policy/page.tsx`):** Discloses account, delivery, and M-Pesa reference collection and HTTP-only session cookies; does not yet disclose storefront analytics or consent choices because none exist yet.

---

## 7. Checkout & Payment Integrity Status

Traced across `CartPageClient.tsx` -> `CheckoutPageClient.tsx` -> `OrderConfirmationClient.tsx` -> `apps/api/src/routes/payments.ts` -> `apps/api/src/lib/payments/{service,manual}.ts`:

1. **Checkout Auth Guard:** `CheckoutPageClient` requires authenticated session (`SessionProvider`) before loading cart/options.
2. **Backend-Authoritative Totals:** `previewCheckout` and `placeCheckout` compute subtotal, shipping, discount, and grand total in `KES` on the backend.
3. **M-Pesa STK Push (`initiateMpesaPayment`):** Requires `Idempotency-Key` header (16–200 chars).
4. **Callback Verification (`verifyMpesaCallbackAuth`):** Enforces `x-mpesa-callback-secret` / `?token=` via `crypto.timingSafeEqual`; fails closed in production if `MPESA_CALLBACK_SECRET` is unset.
5. **State Machine (`service.ts`):** `PAID` is only set by verified M-Pesa callback/query or staff manual verification (`manual.ts`). Duplicate callbacks and late failures cannot downgrade or double-record a `PAID` payment.
6. **Client Polling (`OrderConfirmationClient`):** Polls `GET /payments/:id/status`; never marks an order paid locally.
7. **Gap:** No privacy-conscious ecommerce funnel instrumentation (`view_item`, `add_to_cart`, `view_cart`, `begin_checkout`, `payment_initiated`, `payment_failed`, `purchase`) exists yet, nor is there client-side purchase deduplication keyed to backend-verified `PAID` order state.

---

## 8. Business Trust & Policy Audit

Authoritative contact details in `apps/web/lib/business-contact.ts` are consistent across Footer, Contact, About, FAQ, and Policy pages:
- Email: `infor@jbmercantile.co.ke`
- Primary Phone: `+254 751 627215`
- Secondary Phones: `+254 729 934671`, `+254 741 298268`
- Manual M-Pesa Paybill `400200`, Account `01116716087200`, Pochi `+254 741 298268`.

### Gaps Requiring Business-Owner Confirmation (Do Not Fabricate)
- Specific shipping coverage boundaries, exact zone delivery charges (beyond backend checkout calculation), and delivery timelines (business days).
- Returns eligibility window (days — `RETURN_WINDOW_DAYS` is optional in API env), return condition rules, and refund processing timelines.
- Order cancellation window/conditions.
- Physical storefront / pickup address status (needed for Google Business Profile & Merchant Center).
- Official social media profile URLs.
- Customer support operating hours.

---

## 9. Security & Performance Observations

- **API Security:** `@fastify/helmet`, `@fastify/cors` (strict origin check), `@fastify/rate-limit`, Zod input validation, Pino redaction of `authorization`, `cookie`, `x-mpesa-callback-secret`, `x-confirmation-token`, and URL query secrets.
- **Web Security Headers (`next.config.mjs`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Gap:** `apps/web` error boundary coverage (`error.tsx` / `global-error.tsx`) should be verified/added so unexpected client/server errors render a branded, safe recovery UI without leaking stack traces.

---

## 10. Phase 16 Implementation Scope & Priorities

| Priority | Workstream | Classification |
|---|---|---|
| P0 | Centralize `apps/web` API/App URL config (no silent localhost in prod) + strengthen `apps/api` env validation & safe startup diagnostics | Missing and implementable |
| P0 | Enhance `GET /api/v1/ready` with safe dependency/config status & `no-store` cache headers | Missing and implementable |
| P1 | Search engine integration verification & owner setup guide (GSC + Bing) | Implemented but not externally verified |
| P1 | Privacy-conscious, consent-gated analytics abstraction + consent banner + privacy policy alignment | Missing and implementable |
| P1 | Server-authoritative ecommerce conversion funnel (`view_item` -> `purchase`) with fallback restrictions & deduplication | Missing and implementable |
| P2 | Structured logging audit, frontend error boundaries, operational diagnostics | Missing and implementable |
| P2 | Merchant Center readiness assessment & eligible-only product feed evaluation | Missing and implementable |
| P2 | Security, performance, regression, SEO & browser verification + 12 Phase 16 reports | Missing and implementable |
| External | Live production deployment, DNS `api.jbmercantile.co.ke`, Daraja prod creds, GSC/Bing verification, policy approvals | Requires external configuration / Business-owner confirmation |
