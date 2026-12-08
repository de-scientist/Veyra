# JB Mercantile — AI Discovery & Machine Readability Report

**Canonical Domain:** `https://jbmercantile.co.ke`
**Resources:** `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml`, JSON-LD Entity Graph

---

## 1. AI Crawler Access Policy (`apps/web/app/robots.ts`)

| Crawler Tier | User-Agents | Policy | Rationale |
|---|---|---|---|
| **Search Indexing** | `Googlebot`, `Bingbot`, `Applebot` | Allow public routes; disallow private/API routes | Core organic search indexing across Google, Bing, and Apple/Spotlight |
| **AI Search & Retrieval** | `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot` | Allow public routes + `/llms.txt`, `/llms-full.txt`, `/guides` | Enables AI search engines to retrieve accurate product, policy, and contact facts for citations |
| **Bulk / Unattributed Scrapers** | `CCBot`, `Bytespider` | Disallow `/` | Prevents bulk scraping without search-referral value |
| **AI Model-Training Crawlers** | `GPTBot`, `Google-Extended`, `ClaudeBot` | Currently governed by `*` (public allowed, private disallowed) | `Requires business-owner confirmation`: owner may choose to disallow training bots in `robots.ts` while keeping AI search retrieval bots allowed |

---

## 2. `llms.txt` & `llms-full.txt`

- **Implemented & Verified:**
  - `apps/web/public/llms.txt`: Concise directory of JB Mercantile's canonical URL, Kenyan market focus, KES currency, M-Pesa checkout, verified phone numbers and email, departments, key public pages, `/guides`, and `/llms-full.txt`.
  - `apps/web/public/llms-full.txt`: Extended structured reference summarizing verified store facts, product departments, backend-authoritative pricing/stock rules, M-Pesa verification rules, and buying guides.
- **Expectation Note:** `llms.txt` is an optional machine-readable discovery aid—not a guaranteed AI ranking or citation mechanism.

---

## 3. Machine-Readable HTML & Entity Clarity

- **Implemented & Verified:**
  - Server-rendered Next.js App Router HTML for all public product, category, collection, guide, FAQ, and policy pages (critical information does not require client-side JS interaction to read).
  - Semantic landmarks (`<main>`, `<nav aria-label="Breadcrumb">`, `<article>`, `<dl>`), descriptive `alt` text on product and department imagery, and unified `@id` JSON-LD linking `Organization` ↔ `WebSite` ↔ `WebPage` ↔ `Product` / `Article`.
