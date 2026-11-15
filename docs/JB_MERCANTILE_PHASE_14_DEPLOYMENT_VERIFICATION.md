# JB Mercantile — Phase 14 Deployment Verification

**Date:** 2026-11-15  
**Target Topology:** Vercel (`jbmercantile.co.ke`, `www.jbmercantile.co.ke`) + Render (`api.jbmercantile.co.ke`) + Render PostgreSQL + Cloudflare DNS

---

## 1. Environment Variable Matrix

| Variable | Required | Target | Sensitive | Local/Code Verified |
|---|---|---|---|---|
| `DATABASE_URL` | Yes | API (Render) | Yes | Yes (schema & migrations verified on PG 18) |
| `AUTH_SECRET` | Yes | API (Render) | Yes | Yes (`env.ts` fails closed in prod) |
| `SESSION_SECRET` | Yes | API (Render) | Yes | Yes (`env.ts` fails closed in prod) |
| `MPESA_CALLBACK_SECRET` | Yes (prod M-Pesa) | API (Render) | Yes | Yes (`mpesa.ts` & `payments.ts` fail closed in prod) |
| `MPESA_CALLBACK_URL` | Yes | API (Render) | Yes (contains `?token=`) | Yes (must be `https://api.jbmercantile.co.ke/api/v1/payments/mpesa/callback?token=<secret>`) |
| `MPESA_CONSUMER_KEY/SECRET/SHORTCODE/PASSKEY` | Yes (live M-Pesa) | API (Render) | Yes | **BLOCKED** (live credentials unavailable) |
| `CORS_ORIGIN` | Yes | API (Render) | No | `https://jbmercantile.co.ke,https://www.jbmercantile.co.ke` |
| `APP_URL` | Yes | API (Render) | No | `https://jbmercantile.co.ke` |
| `NEXT_PUBLIC_API_URL` | Yes | Web (Vercel) | No | `https://api.jbmercantile.co.ke` |
| `NEXT_PUBLIC_APP_URL` | Yes | Web (Vercel) | No | `https://jbmercantile.co.ke` |

---

## 2. External Infrastructure Verification Status

- **Vercel, Render API, Render PostgreSQL, Cloudflare DNS/TLS, and Backup/Restore:** **BLOCKED** — external dashboard credentials, hosting access, and live DNS records are not accessible from this local workspace.
- **Action Required:** Verify Vercel root directory (`apps/web`), Render start command (`npm run start --workspace @veyra/api`), Render PostgreSQL paid/backed-up tier, Cloudflare DNS targets from Vercel/Render dashboards, and live `/health` + `/api/v1/payments/mpesa/callback` reachability before launch.
