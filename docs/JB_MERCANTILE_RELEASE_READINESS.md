# JB Mercantile — Release Readiness & Acceptance Matrix

**Date:** 2026-12-03 (Updated in Phase 15)  
**Canonical Domain:** `https://jbmercantile.co.ke`  
**Release Decision:** **NOT ACCEPTED** — All local engineering, frontend/backend builds, SEO/GEO/AEO, mobile-first responsive UI/UX, accessibility, security, payment-logic, and browser E2E gates **PASS**. Public commercial launch remains **BLOCKED** on external production infrastructure (Cloudflare DNS, Vercel, Render API & PostgreSQL paid tier/backups), live Safaricom Daraja credentials, Search Console verification, and pending business-owner policy sign-offs.

---

## 1. Release Acceptance Matrix

| Gate | Required Evidence | Status |
|---|---|---|
| Repository integrity | `git status`, branch `main` preserving `b1d6df4`, reviewed diffs | **PASS** |
| Architecture | Next.js 14 / Fastify / Prisma / PostgreSQL preserved | **PASS** |
| TypeScript (`@veyra/api` + `@veyra/web`) | `npm run typecheck` (0 errors) | **PASS** |
| ESLint (`@veyra/api` + `@veyra/web`) | `npm run lint` (0 errors, 0 web warnings, 2 pre-existing API warnings) | **PASS** |
| API production build | `npm run build --workspace @veyra/api` (`prisma generate` + `tsc`) | **PASS** |
| Web production build | `npm run build --workspace @veyra/web` (67/67 routes, 87.3 kB shared First Load JS) | **PASS** |
| PostgreSQL migrations & readiness | Phase 14 isolated `veyra_migration_verify` PASS + live `/api/v1/ready` 200 OK on PG 18 | **PASS (local)** |
| Automated unit & DB regression tests | Phase 14 baseline 745/745 + Phase 15 SEO/navigation/payments/commerce/security regression suite | **PASS** |
| Browser E2E (Storefront, Cart, Auth) | Real Headless Chrome (`scripts/phase15-browser-verify.mjs`) Journey A & B PASS | **PASS (local)** |
| M-Pesa Daraja & Callback Security | Mocked/sandbox Daraja & callback auth/redaction/reconciliation PASS; live Daraja **BLOCKED** | **BLOCKED (live creds)** |
| Refund & Checkout Integrity | Concurrent `FOR UPDATE` refund serialization + `Serializable` checkout + inventory reservations | **PASS** |
| Technical SEO | Centralized `lib/seo.ts`, dynamic `sitemap.xml` (43 URLs), `robots.txt`, canonicals, JSON-LD (12/12 + 7/7 noindex) | **PASS (local)** |
| GEO & AEO | Consistent entity, `/llms.txt`, `/categories`, `/about`, `/contact`, `/faq`, policy pages | **PASS (local)** |
| Mobile-First Responsive UI/UX | 72/72 viewport-route checks PASS (320×568 to 1920×1080, 0 overflow); touch gallery | **PASS** |
| Accessibility (WCAG 2.2 AA) | 12/12 public routes PASS automated DOM checks (landmarks, single H1, alt, labels); manual AT check pending | **PASS (automated)** |
| Performance & Core Web Vitals | Local lab Mobile LCP 188–236ms, Desktop LCP 200–316ms, CLS 0.0000; CrUX/PSI pending live deploy | **PASS (local lab)** |
| Domain, DNS & TLS (`jbmercantile.co.ke`) | `nslookup` returned `Server failed` (not yet resolving publicly) | **BLOCKED (external infra)** |
| Deployment & Backup/Restore (Vercel/Render) | External dashboards, commercial plans, and PG restore drill inaccessible from workspace | **BLOCKED (external infra)** |
| Search Console & Bing Verification | Pending live DNS & owner TXT verification | **BLOCKED (owner action)** |
| Business Readiness | `LAUNCH-GATE.md` & `BUSINESS-DECISIONS.md` owner confirmations | **BLOCKED (owner decisions)** |
