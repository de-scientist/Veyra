# JB Mercantile — Phase 16 Security & Performance Report

**Date:** 2026-12-08  
**Phase:** 16.7 (Security & Performance Review)

---

## 1. Security Audit Summary

| Control | Implementation | Verification |
|---|---|---|
| Environment boundaries | `apps/web/lib/env.ts` reads `NEXT_PUBLIC_*` only; refuses silent `localhost` fallback in production. `apps/api/src/lib/env.ts` rejects dev secrets, `localhost` `APP_URL`/`CORS_ORIGIN`, and incomplete prod M-Pesa config in `NODE_ENV=production`. | Unit tested (`env.test.ts` web + api) |
| CORS & CSRF | `@fastify/cors` strict origin check + `onRequest` `Origin` / `Sec-Fetch-Site` CSRF guard on cookie-authenticated mutations. | Verified (`cors.test.ts`, `security.test.ts`) |
| Security headers | API: `@fastify/helmet` global. Web (`next.config.mjs`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. | Verified |
| Rate limiting | `@fastify/rate-limit` global (`100/min`) + auth (`10/min`) + sensitive (`30/min`) scopes. | Verified (`security.test.ts`) |
| Payment callback auth | `verifyMpesaCallbackAuth()` uses `crypto.timingSafeEqual` on `x-mpesa-callback-secret` / `?token=` and fails closed in production if unset. | Verified (`payments.test.ts`) |
| Logging redaction | Pino redacts auth headers, cookies, M-Pesa callback secret, confirmation tokens, provider signatures, URL tokens, and nested secret fields. | Verified (`logger.test.ts`) |
| Analytics privacy | Consent-gated (`analytics: false` by default), PII-scrubbed (`sanitizePayload()`), no customer contact/order secrets sent. | Verified (`analytics.test.ts`) |
| Public diagnostics | `/health` and `/ready` return `Cache-Control: no-store` and boolean/enum flags only — no credentials, connection strings, or stack traces. | Verified (`health.ts`) |

---

## 2. Performance Review (Local Build & Lab Observations)

| Metric / Aspect | Observed Evidence | Notes |
|---|---|---|
| Next.js shared JS bundle | `First Load JS shared by all: 87.3 kB`; `/` = `115 kB` | Measured from `npm run build` |
| Image optimization | `next.config.mjs` enables `image/avif` and `image/webp`; local fallback imagery under `apps/web/public/` | Verified |
| Third-party scripts | Zero third-party analytics scripts load unless user grants consent AND `NEXT_PUBLIC_ANALYTICS_PROVIDER` is configured | Verified |
| Responsive layout | 0 horizontal overflow across all 10 viewports (`320`–`1440`) on `/` and `/guides/footwear-sizing-and-care` | Verified (`seo-browser-verify.mjs`) |
| Core Web Vitals (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1) | **Not measured in CrUX field data** — site is pending public production verification | Real-user CrUX requires live traffic |
