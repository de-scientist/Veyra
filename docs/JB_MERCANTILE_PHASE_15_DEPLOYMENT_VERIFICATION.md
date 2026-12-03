# JB Mercantile — Phase 15 Deployment, Domain & DNS Verification

**Date:** 2026-12-03  
**Canonical Domain:** `https://jbmercantile.co.ke`  
**Target Stack:** Vercel (`apps/web`) + Render (`apps/api`) + Render PostgreSQL + Cloudflare DNS

---

## 1. Live DNS Probe Results (2026-12-03)

Executed read-only DNS lookups (`nslookup`) from this workspace:

| Host | Type | Expected Target | Observed Target | Status |
|---|---|---|---|---|
| `jbmercantile.co.ke` | A / CNAME | Vercel apex target (from Vercel dashboard) | `Server failed` (no live resolution) | **BLOCKED — NOT CONFIGURED / UNREACHABLE** |
| `www.jbmercantile.co.ke` | CNAME | Vercel `www` target -> 308 redirect to `https://jbmercantile.co.ke` | `Server failed` (no live resolution) | **BLOCKED — NOT CONFIGURED / UNREACHABLE** |
| `api.jbmercantile.co.ke` | CNAME | Render custom-domain target (from Render dashboard) | `Server failed` (no live resolution) | **BLOCKED — NOT CONFIGURED / UNREACHABLE** |
| `jbmercantile.co.ke` | NS | Cloudflare assigned nameservers | `Server failed` | **BLOCKED — NOT CONFIGURED / UNREACHABLE** |

No production DNS changes were made (owner authorization required).

---

## 2. Hosting, Database & Health Endpoint Verification

| Component | Local / Code Verification | External Production Status |
|---|---|---|
| **Vercel Frontend (`apps/web`)** | `npm run build --workspace @veyra/web` **PASS** (67/67 routes, 0 errors, 0 ESLint warnings, 87.3 kB shared First Load JS); `next start` verified live on `:3100` | **BLOCKED** — Vercel dashboard, commercial Pro plan suitability, production env vars (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL=https://jbmercantile.co.ke`), and TLS cert require owner verification |
| **Render Backend (`apps/api`)** | `npm run build --workspace @veyra/api` **PASS**; `node dist/server.js` verified live on `:3001` | **BLOCKED** — Render service, build/start commands, production secrets (`AUTH_SECRET`, `SESSION_SECRET`, `MPESA_*`), and custom API hostname require owner verification |
| **Render PostgreSQL** | Live PG 18 migrations & schema verified in Phase 14 (`veyra_migration_verify`); `/api/v1/ready` verified `200 OK` against live PG 18 | **BLOCKED** — Production paid tier (non-expiring), automated daily backups, and restore drill require owner verification |
| **Health & Readiness Endpoints** | `GET /api/v1/health` (`200 OK`, liveness) and `GET /api/v1/ready` (`200 OK`, `SELECT 1` DB check, generic `503` fail-closed without leaking credentials) verified live | Ready for Render health checks once deployed |
| **Daraja M-Pesa** | Code & security controls verified (`payments.test.ts`); production mode fails closed without HTTPS callback + `MPESA_CALLBACK_SECRET` | **BLOCKED** — Live Safaricom credentials and public HTTPS callback reachability unverified |
