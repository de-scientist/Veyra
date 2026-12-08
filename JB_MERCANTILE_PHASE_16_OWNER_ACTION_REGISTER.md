# JB Mercantile — Phase 16 External Owner Action Register

**Date:** 2026-12-08  
**Phase:** 16.9 (Owner Actions & Launch Blockers)

This register separates **owner-controlled external actions** from completed developer implementation.

| Category | Action Required | Why Required | Where Completed | Blocks Launch? | Evidence to Mark Complete |
|---|---|---|---|---|---|
| **A. Infrastructure** | Confirm & verify Vercel frontend deployment (`apps/web`) with `NEXT_PUBLIC_APP_URL=https://jbmercantile.co.ke` & `NEXT_PUBLIC_API_URL=https://api.jbmercantile.co.ke` | Storefront must be publicly reachable over HTTPS and talk to prod API | Vercel Dashboard | **Yes** | `https://jbmercantile.co.ke` returns HTTP 200 |
| **A. Infrastructure** | Confirm & verify Render API (`apps/api`) & Render PostgreSQL deployment + automated backups | Backend checkout, auth, and M-Pesa callbacks require live API & DB | Render Dashboard | **Yes** | `GET https://api.jbmercantile.co.ke/api/v1/ready` returns `200 { ready: true }` |
| **A. Infrastructure** | Add DNS record for `api.jbmercantile.co.ke` & verify `www` -> apex canonical redirect + Full Strict TLS | `api.jbmercantile.co.ke` currently does not resolve in DNS | Cloudflare DNS | **Yes** | DNS resolves & TLS handshake succeeds |
| **A. Infrastructure** | Set production `AUTH_SECRET`, `SESSION_SECRET`, `DATABASE_URL`, `CORS_ORIGIN`, `APP_URL` | API refuses startup in production with dev defaults or localhost origins | Render Env Dashboard | **Yes** | API starts cleanly and `/ready` returns `200` |
| **B. Search** | Verify Domain Property in Google Search Console & submit `sitemap.xml` | Enables indexing diagnostics and Core Web Vitals monitoring | Google Search Console + Cloudflare TXT | No (post-deploy) | GSC shows verified property & sitemap processed |
| **B. Search** | Verify Bing Webmaster Tools (`NEXT_PUBLIC_BING_SITE_VERIFICATION` or GSC import) & submit `sitemap.xml` | Enables Bing indexing & crawl diagnostics | Bing Webmaster Tools | No | Bing shows verified site |
| **C. Identity** | Confirm physical storefront / pickup address status, Google Business Profile eligibility, and official social URLs | Required before publishing `LocalBusiness` schema or GBP | Business Owner | No (blocks GBP) | Written owner confirmation |
| **D. Policies** | Approve shipping coverage, zone rates, delivery timelines, return window (`RETURN_WINDOW_DAYS`), refund timelines, and cancellation rules | Required for customer transparency and Merchant Center eligibility | Business Owner -> policy pages | **Yes** (commercial) | Approved policy text published |
| **E. Analytics** | Approve analytics provider (`plausible` or `ga4`), create account, and supply public ID (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_MEASUREMENT_ID`) | Enables live storefront & conversion reporting | Owner + Vercel Env | No | Live dashboard receives consented test events |
| **F. Payments** | Configure production M-Pesa Daraja credentials (`MPESA_ENVIRONMENT=production`, shortcode, passkey, `https://` callback URL, `MPESA_CALLBACK_SECRET`) & run controlled live verification | Required to accept real customer M-Pesa payments | Safaricom Daraja + Render Env | **Yes** | Controlled KES 1 / test transaction settles `PAID` |
| **G. Merchant** | Approve eligible backend catalogue, shipping/return rules, and Merchant Center account setup | Required before submitting any product feed | Google Merchant Center | No | Account verified & feed approved |
| **H. Legal** | Review privacy policy, consent banner wording, and vendor data-processing terms | Ensures alignment with Kenya Data Protection Act, 2019 | Owner / Legal Counsel | **Yes** (commercial) | Signed-off policy wording |
