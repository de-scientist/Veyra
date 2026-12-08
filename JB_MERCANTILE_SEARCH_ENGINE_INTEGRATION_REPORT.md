# JB Mercantile — Search Engine Integration Report

**Date:** 2026-12-08  
**Phase:** 16.2 (Search Engine Integration)  
**Canonical Domain:** `https://jbmercantile.co.ke`

---

## 1. Implementation Summary

| Feature | Implementation | Status |
|---|---|---|
| Google Site Verification | `buildSiteVerificationMetadata()` in `apps/web/lib/seo.ts` reads `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and emits `<meta name="google-site-verification" ...>` via `apps/web/app/layout.tsx` only when set. | Implemented and locally verified |
| Bing Webmaster Verification | `buildSiteVerificationMetadata()` reads `NEXT_PUBLIC_BING_SITE_VERIFICATION` and emits `<meta name="msvalidate.01" ...>` only when set. | Implemented and locally verified |
| Robots Policy | `apps/web/app/robots.ts` separates search engines (`Googlebot`, `Bingbot`, `Applebot`), AI retrieval bots (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`), and disallows `CCBot`/`Bytespider` + private routes. | Implemented and locally verified |
| XML Sitemap | `apps/web/app/sitemap.ts` includes static public routes (no fake `lastModified`), guides, categories, collections, and backend-only products (`source !== 'fallback'`). | Implemented and locally verified |
| AI Discovery | `apps/web/public/llms.txt` and `llms-full.txt` publish verified Kenya-first store facts. | Implemented and locally verified |
| Live Public Verification | `https://jbmercantile.co.ke` timed out from this environment. | Pending external configuration |

---

## 2. Owner Guide: Google Search Console (GSC)

1. Sign in to [Google Search Console](https://search.google.com/search-console).
2. **Add Property -> Domain Property (Recommended):** Enter `jbmercantile.co.ke`. Domain Property covers both apex and `www` subdomains and both `http`/`https`.
3. Copy the **TXT verification record** provided by Google.
4. In **Cloudflare DNS** for `jbmercantile.co.ke`, add a `TXT` record (`@`, value = Google TXT string, TTL = Auto). *(Alternative: URL-prefix property using `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel env vars.)*
5. Click **Verify** in GSC after DNS propagation.
6. Open **Sitemaps** and submit: `https://jbmercantile.co.ke/sitemap.xml`.
7. Use **URL Inspection** on `/`, `/shop`, `/categories`, `/guides`, and `/contact`, and click **Request Indexing** once live.
8. Monitor **Indexing -> Pages** and **Core Web Vitals** weekly after launch.

---

## 3. Owner Guide: Bing Webmaster Tools

1. Sign in to [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Add `https://jbmercantile.co.ke` (or import directly from verified Google Search Console).
3. If verifying via meta tag, copy the `msvalidate.01` content token and set `NEXT_PUBLIC_BING_SITE_VERIFICATION` in the Vercel production environment, then redeploy.
4. Submit sitemap: `https://jbmercantile.co.ke/sitemap.xml`.
5. Monitor **URL Inspection**, **Crawl Control**, and **Search Performance** reports.

---

## 4. External Verification Checklist

- [ ] `https://jbmercantile.co.ke/robots.txt` returns `200 OK` with `text/plain`
- [ ] `https://jbmercantile.co.ke/sitemap.xml` returns `200 OK` with valid XML and canonical `https://jbmercantile.co.ke/...` URLs
- [ ] `https://jbmercantile.co.ke/llms.txt` and `/llms-full.txt` return `200 OK`
- [ ] Private routes (`/checkout`, `/cart`, `/account`, `/admin`, `/login`) emit `noindex`
- [ ] GSC Domain Property verified & sitemap submitted
- [ ] Bing Webmaster Tools verified & sitemap submitted
