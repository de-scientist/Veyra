# JB Mercantile — Phase 15 Responsive Test Report

**Date:** 2026-12-03  
**Method:** Real Headless Chrome (CDP viewport emulation) against production Next.js server (`next start`, port 3100) + live Fastify API (port 3001) + PostgreSQL 18.  
**Harness:** `scripts/phase15-browser-verify.mjs`

---

## 1. Viewport & Route Matrix

Tested **8 routes** (`/`, `/shop`, `/categories`, `/products/jikoni-electric-kettle`, `/faq`, `/login`, `/register`, `/cart`) across **all 9 required viewport classes** (**72 total viewport-route checks**):

| Device Class | Viewport | Routes Tested | Horizontal Overflow (`scrollWidth > innerWidth + 1`) | Status |
|---|---|---|---|---|
| Small mobile | `320 × 568` | 8 | 0 | **PASS (8/8)** |
| Standard mobile | `360 × 800` | 8 | 0 | **PASS (8/8)** |
| Modern mobile | `390 × 844` | 8 | 0 | **PASS (8/8)** |
| Large mobile | `430 × 932` | 8 | 0 | **PASS (8/8)** |
| Small tablet | `768 × 1024` | 8 | 0 | **PASS (8/8)** |
| Large tablet | `1024 × 768` | 8 | 0 | **PASS (8/8)** |
| Laptop | `1366 × 768` | 8 | 0 | **PASS (8/8)** |
| Desktop | `1440 × 900` | 8 | 0 | **PASS (8/8)** |
| Large desktop | `1920 × 1080` | 8 | 0 | **PASS (8/8)** |

**Total:** **72 / 72 PASS** — 0 P0/P1 responsive defects detected.
