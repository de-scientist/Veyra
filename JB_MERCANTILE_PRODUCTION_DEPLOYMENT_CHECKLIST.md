# JB Mercantile — Production Deployment Checklist

**Date:** 2026-12-08  
**Phase:** 16.1 (Production Deployment Readiness)  
**Canonical Storefront:** `https://jbmercantile.co.ke`  
**Intended API Hostname:** `https://api.jbmercantile.co.ke`

---

## 1. Deployment Architecture & Current Status

| Layer | Intended Provider | Current Observed Status |
|---|---|---|
| DNS & Edge | Cloudflare | `jbmercantile.co.ke` and `www.jbmercantile.co.ke` resolve to Cloudflare A/AAAA records; `api.jbmercantile.co.ke` does not resolve yet. |
| Frontend | Vercel (`apps/web`) | Pending external configuration / verification (`https://jbmercantile.co.ke` timed out from current environment). |
| Backend API | Render (`apps/api`) | Pending external configuration (`api.jbmercantile.co.ke` unresolved). |
| Database | Render PostgreSQL | Pending external configuration. |

---

## 2. Frontend (`apps/web`) Prerequisites

- **Build command:** `npm run build --workspace @veyra/web` (from repo root) or `npm run build`
- **Start command:** `npm run start --workspace @veyra/web`
- **Required Public Environment Variables:**
  - `NEXT_PUBLIC_APP_URL=https://jbmercantile.co.ke`
  - `NEXT_PUBLIC_API_URL=https://api.jbmercantile.co.ke` (no trailing slash; production code refuses silent `localhost` fallback)
- **Optional Public Environment Variables:**
  - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (GSC HTML tag token)
  - `NEXT_PUBLIC_BING_SITE_VERIFICATION` (Bing `msvalidate.01` token)
  - `NEXT_PUBLIC_ANALYTICS_PROVIDER` (`none` | `plausible` | `ga4`)
  - `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- **Security rule:** Never prefix API keys, database URLs, or M-Pesa secrets with `NEXT_PUBLIC_`.

---

## 3. Backend API (`apps/api`) Prerequisites

- **Build command:** `npm run build --workspace @veyra/api` (`prisma generate --schema ../../prisma/schema.prisma && tsc -p tsconfig.json`)
- **Start command:** `npm run start --workspace @veyra/api` (`node dist/server.js`)
- **Required Environment Variables (`NODE_ENV=production`):**
  - `NODE_ENV=production`
  - `DATABASE_URL` (managed PostgreSQL SSL connection string)
  - `APP_URL=https://jbmercantile.co.ke` (validated non-localhost)
  - `CORS_ORIGIN=https://jbmercantile.co.ke` (exact origin, validated non-localhost)
  - `AUTH_SECRET` (>= 32 random chars; dev default rejected)
  - `SESSION_SECRET` (>= 32 random chars; dev default rejected)
  - `MPESA_ENVIRONMENT=production` (when live payments are enabled; requires `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `https://` `MPESA_CALLBACK_URL`, and `MPESA_CALLBACK_SECRET`)
- **Optional:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `CLOUDINARY_*`, `EMAIL_*`, `RETURN_WINDOW_DAYS`.

---

## 4. Database Prerequisites

1. Confirm target database is an empty managed PostgreSQL instance.
2. Validate schema & generate client:
   ```sh
   npx prisma validate --schema prisma/schema.prisma
   npm run db:generate
   ```
3. Apply forward-only baseline migration (never `migrate reset` or `migrate dev`):
   ```sh
   npm run db:migrate:deploy
   ```
4. Seed production-safe baseline (roles, permissions, shipping zones, admin bootstrap only — no fake customers/orders):
   ```sh
   npx tsx prisma/seed.ts
   ```

---

## 5. Domain, TLS & Canonical Redirects

- `https://jbmercantile.co.ke` is the canonical origin.
- `http://jbmercantile.co.ke`, `http://www.jbmercantile.co.ke`, and `https://www.jbmercantile.co.ke` must 301/308 redirect to `https://jbmercantile.co.ke`.
- `https://api.jbmercantile.co.ke` must have valid TLS (Cloudflare Full Strict) and point to the Render API service.

---

## 6. Health Probes & Post-Deploy Smoke Checks

- **Liveness:** `GET https://api.jbmercantile.co.ke/api/v1/health` -> `200 { ok: true }` (`Cache-Control: no-store`)
- **Readiness:** `GET https://api.jbmercantile.co.ke/api/v1/ready` -> `200 { ready: true, checks: { database: "ok" } }` (`503` if DB unreachable)
- **Public SEO:** Verify HTTP 200 on `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`
- **Storefront:** Verify `/`, `/shop`, `/categories`, `/guides`, `/contact`, `/privacy-policy`, `/shipping-policy`, `/returns-policy`

---

## 7. Rollback Considerations

- **Frontend / API:** Redeploy previous Vercel deployment / Render release artifact.
- **Database:** Migrations are forward-only; restore from pre-deploy PostgreSQL snapshot before retreating schema.
- **Environment:** Revert env vars in platform dashboard and re-verify `/api/v1/ready`.
