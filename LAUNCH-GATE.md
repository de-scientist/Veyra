# JB Mercantile Launch Gate (Updated 2026-12-03 — Phase 15)

Format: `Status | Evidence | Date | Env | Owner | Notes`. Owner defaults to the launch operator; several items await business assignment.

## Infrastructure / Environment

- [BLOCKED] Hosting provisioned (Vercel Pro + Render API + Render PG paid tier) | External dashboards inaccessible from workspace; commercial plans require owner approval | 2026-12-03 | prod | business/ops | BLOCKER
- [BLOCKED] Domain + Cloudflare DNS + HTTPS (`https://jbmercantile.co.ke`) | `nslookup` returned `Server failed` for apex, `www`, and `api` | 2026-12-03 | prod | business/ops | BLOCKER
- [PASS] Environment matrix documented | `.env.example`, `PRODUCTION-ENVIRONMENT.md`, `docs/JB_MERCANTILE_PHASE_15_DEPLOYMENT_VERIFICATION.md` | 2026-12-03 | local | engineering | Placeholders must be replaced in prod
- [PASS] Secret handling | gitignored `.env`; scans clean; only `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL` public; callback secrets redacted in Pino logs | 2026-12-03 | local | engineering | —

## Application

- [PASS] Typecheck / lint / builds | `npm run typecheck` (0 errors), `npm run lint` (0 errors, 0 web warnings), API build PASS, Next.js build PASS (67/67 routes) | 2026-12-03 | local | engineering | Phase 14 `.next` EPERM resolved
- [PASS] API health + readiness | `GET /api/v1/health` (200) and `GET /api/v1/ready` (200 against PG 18); fail-closed 503 verified | 2026-12-03 | local | engineering | —
- [PASS] Live browser E2E & responsive UI | Real Headless Chrome (`scripts/phase15-browser-verify.mjs`): 72/72 responsive viewports (320px–1920px), Journey A (PDP->Cart->Remove), Journey B (Checkout auth guard) | 2026-12-03 | local | engineering | —
- [PASS] SEO / GEO / AEO & Accessibility | 3/3 crawl endpoints (`/robots.txt`, dynamic `/sitemap.xml` with 43 URLs, `/llms.txt`), 12/12 public SEO+A11y routes, 7/7 `noindex` routes, JSON-LD validated | 2026-12-03 | local | engineering | Search Console verification pending live DNS
- [PASS] AuthN/Z + IDOR + CSRF | `cors.test.ts`, `env.test.ts`, Phase 14 RBAC & security suites | 2026-12-03 | local | engineering | —
- [PASS] Checkout → order → inventory → refunds | `commerce.test.ts`, `return-restock.test.ts` (`FOR UPDATE` refund serialization, `Serializable` checkout) | 2026-12-03 | local | engineering | —
- [BLOCKED] Live M-Pesa Daraja production payments | Mocked Daraja & callback security PASS (`payments.test.ts`); live Safaricom credentials + public HTTPS callback unverified | 2026-12-03 | prod | business/ops | BLOCKER for live trading

## Operations & Business Readiness

- [BLOCKED] Backups + restore test | Production Render PostgreSQL not provisioned / restore drill not executed | 2026-12-03 | prod | business/ops | BLOCKER
- [BLOCKED] Monitoring + alerting | External vendor not configured | 2026-12-03 | prod | business/ops | BLOCKER at go-live
- [PASS] Runbook + rollback + checklist docs | `OPERATIONS-RUNBOOK.md`, `docs/release/ROLLBACK-PLAN.md`, `LAUNCH-CHECKLIST.md` | 2026-12-03 | local | engineering | Rehearsal deferred to staging
- [UNKNOWN — REQUIRES BUSINESS/LEGAL REVIEW] Store policies legal sign-off | Factual policy pages (`/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions`) implemented without invented claims; legal & owner approval of return windows, SLAs, and jurisdiction required | 2026-12-03 | — | business/legal | BLOCKER for public trading
- [UNKNOWN — REQUIRES BUSINESS DECISION] Business config (delivery SLAs, return window, support hours/email, analytics/consent) | See `BUSINESS-DECISIONS.md` | 2026-12-03 | — | business | BLOCKER where marked
