# JB Mercantile — Deployment Guide

**Architecture:** Next.js 14 (`apps/web`, Vercel) + Fastify (`apps/api`, Render) + PostgreSQL (Render)  
**Target Domains:** `https://jbmercantile.co.ke` (`www.jbmercantile.co.ke` -> canonical redirect), `https://api.jbmercantile.co.ke`

---

## 1. Required Environment Variables

### Backend (`apps/api` on Render)
- `NODE_ENV=production`
- `DATABASE_URL` — Render PostgreSQL connection string (SSL enabled)
- `AUTH_SECRET` — strong random 32+ char secret (API now **fails closed** if missing or left as dev default)
- `SESSION_SECRET` — strong random 32+ char secret (API now **fails closed** if missing or left as dev default)
- `APP_URL=https://jbmercantile.co.ke`
- `CORS_ORIGIN=https://jbmercantile.co.ke,https://www.jbmercantile.co.ke`
- `MPESA_ENVIRONMENT=production` (or `sandbox` for staging)
- `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`
- `MPESA_CALLBACK_SECRET` — strong random 16+ char secret
- `MPESA_CALLBACK_URL=https://api.jbmercantile.co.ke/api/v1/payments/mpesa/callback?token=<MPESA_CALLBACK_SECRET>`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (if media uploads are enabled)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI=https://api.jbmercantile.co.ke/api/v1/auth/google/callback` (if Google sign-in is enabled)

### Frontend (`apps/web` on Vercel)
- `NEXT_PUBLIC_API_URL=https://api.jbmercantile.co.ke`
- `NEXT_PUBLIC_APP_URL=https://jbmercantile.co.ke`

---

## 2. Database Migration & Seed Procedure

> Follow forward-only migration discipline (never `prisma migrate reset` in production).

```bash
npm run db:generate
npm run db:migrate:deploy
```

Verify `prisma/migrations/20261013000000_baseline/migration.sql` against a disposable PostgreSQL instance before applying to production.

---

## 3. Infrastructure Cost Considerations (Launch-Budget Conscious)

- **Vercel Hobby / Pro** + **Render Starter Web Service + Starter PostgreSQL**: Keeps initial monthly spend minimal.
- **Note on Render Free Tier**: Free Render web services spin down after inactivity (cold starts affect STK Push / callback latency) and free PostgreSQL instances expire. A paid starter tier is recommended for live trading; do not upgrade automatically without business-owner approval.
