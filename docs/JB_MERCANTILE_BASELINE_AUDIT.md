# JB Mercantile — Phase 0 Baseline Audit

**Date:** 2026-11-15  
**Branch:** `main` (`b403152`) — working tree clean  
**Auditor:** Senior Full-Stack Architect / Security & Reliability Review  

---

## 1. Current Architecture (Verified)

> **Important Architectural Correction:** The master prompt referenced an ASP.NET Core / EF Core backend. Inspection of the repository confirms the actual platform is a **Node.js / TypeScript monorepo** (`veyra-commerce`) using **Fastify** (`apps/api`), **Next.js 14 App Router** (`apps/web`), **Prisma ORM + PostgreSQL** (`prisma/`), and shared workspace packages (`packages/{config,types,validation}`). Per engineering governance ("Preserve the existing architecture wherever it is working correctly"), this stack is preserved.

| Layer | Technology & Version | Location |
|---|---|---|
| **Frontend** | Next.js `14.2.15`, React `18.3.1`, TypeScript `5.5.4`, Tailwind CSS `3.4.10`, React Hook Form `7.15.0`, Zod `3.23.8` | `apps/web/` |
| **Backend API** | Fastify `4.25.0`, Node.js (TSX/TSC), Prisma Client `5.22.0`, Zod `3.23.8`, `bcryptjs`, `pino`, `cloudinary`, `google-auth-library` | `apps/api/` |
| **Database** | PostgreSQL (`prisma/schema.prisma`, 1327 lines; consolidated baseline SQL migration `prisma/migrations/20261013000000_baseline/migration.sql`) | `prisma/` |
| **Shared Packages** | `@veyra/config`, `@veyra/types`, `@veyra/validation` | `packages/` |
| **Testing** | Vitest `2.0.5` (76 test files) | `apps/api/src/**/*.test.ts`, `apps/web/**/*.test.ts` |

### Key Architecture Details
- **API Request Pipeline (`apps/api/src/app.ts`)**: Registers `@fastify/cookie` (signed with `AUTH_SECRET`), `@fastify/cors` (`credentials: true`, `CORS_ORIGIN` allowlist), `@fastify/helmet`, `@fastify/rate-limit`, custom `application/json` parser stashing `request.rawBody` for webhook HMAC verification, and `/api/v1` encapsulated routes with `{ success, error: { code, message, details, requestId } }` error contract.
- **Auth & RBAC (`apps/api/src/middleware/auth.ts`, `apps/api/src/lib/permissions.ts`)**: Opaque session cookies (`veyra_session`) stored as `SHA256(AUTH_SECRET:token)` in `Session`. `requireAuth` checks token hash, `revokedAt`, `expiresAt`, and `assertUserActive`. `requirePermission` resolves `RolePermission` rows per request.
- **Design System (`apps/web/app/globals.css`, `apps/web/tailwind.config.ts`)**: CSS custom properties (`--jb-*`) with Light/Dark/System theme (`ThemeProvider.tsx`), `JBLogo`, `JBConfirmDialog`, and `useModalFocus`.

---

## 2. Baseline Verification Results (Executed)

| Check | Command | Result | Notes |
|---|---|---|---|
| **Typecheck** | `npm run typecheck` | **PASS** (exit 0) | Both `@veyra/api` and `@veyra/web` passed with 0 errors. |
| **Lint** | `npm run lint` | **PASS** (exit 0) | 0 errors; 2 unused-var warnings in `@veyra/api`, 4 `@next/next/no-img-element` warnings in `@veyra/web`. |
| **Build** | `npm run build` (`@veyra/api` + `@veyra/web`) | **PARTIAL** | `@veyra/api` passed (Prisma Client generated + `tsc` compiled); `@veyra/web` (`next build`) hit Windows sandbox `EPERM` on `mkdir` inside `.next/`. |
| **Tests** | `npm test` (`vitest run`) | **PARTIAL / DB UNREACHABLE** | 46 files (441 tests) passed; 30 DB-dependent files failed/skipped (9 failed, 287 skipped) with `Can't reach database server at localhost:5432` (PostgreSQL/Docker not running in local environment). |

---

## 3. Existing Application Features

- **Working / Wired (Code-Verified)**:
  - **Storefront & Discovery**: Home (`/`), Shop (`/shop`), Search (`/search`), Categories (`/categories/[slug]`), Collections (`/collections/[slug]`), Product Detail (`/products/[slug]`) with variant selection, live API integration (`apps/web/lib/storefront.ts`, `storefront-client.ts`).
  - **Cart & Wishlist**: Guest + authenticated cart and wishlist (`/cart`, `/wishlist`), backend-authoritative pricing & stock checks.
  - **Checkout & Orders**: Auth-gated checkout (`/checkout`) with idempotency key, backend `previewCheckout`, Kenyan phone normalization, delivery option selection, order confirmation (`/order-confirmation/[orderNumber]`) with 4s payment polling + manual Paybill/Pochi fallback.
  - **Payments**: M-Pesa Daraja STK Push initiation, STK Query, callback processing, and manual payment recording (`apps/api/src/lib/payments/`).
  - **Account & Post-Purchase**: `/account/*` (profile, avatar, addresses, orders, tracking, payments, returns, refunds, security, preferences, notifications).
  - **Admin & Analytics**: `/admin/*` RBAC-protected operations (dashboard, products, variants, categories, collections, attributes, inventory, barcode scan, orders, fulfillment, payments, returns, coupons, reviews, users, roles, audit logs, 12 analytics views).

- **Formally Deferred / Externally Blocked**:
  - **Password Reset & Email Verification**: `FORMALLY DEFERRED` per `BUSINESS-DECISIONS.md` (models exist, endpoints intentionally omitted until verified email vendor/SPF/DKIM/DMARC are provisioned).
  - **Production Hosting, Domain, DNS/TLS, Backups, Monitoring, Live M-Pesa Credentials, Legal Pages**: `NOT VERIFIED / BLOCKED` per `LAUNCH-GATE.md`.

---

## 4. Prioritized Findings Register

### P0 — Critical (Security, Financial Integrity, Data-Loss)

1. **Unauthenticated M-Pesa Callback Endpoint (Payment Spoofing)**
   - **Location:** `apps/api/src/routes/payments.ts:29-32`, `apps/api/src/lib/payments/service.ts:43-54, 102, 150-314`
   - **Issue:** `POST /api/v1/payments/mpesa/callback` has no shared secret/token check, no IP allowlist, and no signature verification. `CheckoutRequestID` (`providerRequestId`) is returned to the client on initiation (`service.ts:102`), allowing an attacker who knows/guesses it to POST a forged `ResultCode: 0` callback and mark an order `PAID` and deduct inventory.
2. **Hardcoded Secret Fallbacks Active in Production (`AUTH_SECRET`, `SESSION_SECRET`)**
   - **Location:** `apps/api/src/lib/env.ts:14-15` (and `packages/config/src/index.ts:7-8`)
   - **Issue:** `.default('development-auth-secret-change-me-123456')` and `.default('development-session-secret-change-me-123456')` apply unconditionally, even when `NODE_ENV === 'production'`. Missing env vars in production will boot with publicly known secrets instead of failing closed.
3. **M-Pesa Daraja Timestamp Uses Server Local Timezone Instead of EAT (UTC+3)**
   - **Location:** `apps/api/src/lib/payments/mpesa.ts:74-78, 92, 126`
   - **Issue:** `timestamp()` uses `date.getFullYear()`, `date.getHours()`, etc. (local system timezone). Daraja requires `YYYYMMDDHHmmss` in East Africa Time (`Africa/Nairobi`, UTC+3). On UTC cloud containers (Render), timestamps will be 3 hours off and risk Daraja rejection.

### P1 — High (Core Commerce Integrity, Concurrency, CSRF, Env Config)

4. **Refund Completion Race Condition & `Order.paymentStatus` Desync**
   - **Location:** `apps/api/src/lib/returns.ts:265-299`
   - **Issue:** `completeManualRefund` reads `refund` inside `$transaction` without an atomic conditional claim (`updateMany` on processable statuses), risking duplicate `RefundTransaction` records under concurrent requests. It also updates `Payment.status` (`returns.ts:277`) without updating `Order.paymentStatus`.
5. **CSRF Exposure on Cookie-Authenticated Mutating Endpoints**
   - **Location:** `apps/api/src/routes/auth.ts:28-36`, `apps/api/src/app.ts:59-70, 99-110`
   - **Issue:** Session cookies use `sameSite: 'none'`, and there is no CSRF token or `Origin`/`Sec-Fetch-Site` validation on state-changing routes (especially bodiless `POST`s like `/auth/logout`, `/account/deactivate`, `/account/delete`, `/admin/notifications/process`).
6. **M-Pesa STK Push Rejects Non-Integer `grandTotal` Amounts**
   - **Location:** `apps/api/src/lib/payments/mpesa.ts:90`
   - **Issue:** `if (!Number.isInteger(input.amount) || input.amount <= 0)` rejects valid fractional KES totals (e.g., `199.50` from `Decimal(10, 2)`), whereas Daraja expects rounded integer KES (`Math.round` / business-consistent integer KES).
7. **Concurrent Checkout Idempotency `P2002` Can Return 500**
   - **Location:** `apps/api/src/lib/checkout.ts:245, 335-338`
   - **Issue:** If two identical `POST /checkout` requests race on `checkoutIdempotency.key`, the loser catches `P2002` before the winner commits `orderId` (`line 321`), sees `retry?.order` as `null`, and rethrows `P2002` as a 500 error.
8. **Missing `NEXT_PUBLIC_APP_URL` in `.env.example` & Stale `Veyra`/`Vite` Vars**
   - **Location:** `.env.example:1, 18, 38-42, 55, 59`; `apps/web/app/layout.tsx:10`, `sitemap.ts:10`, etc.
   - **Issue:** `NEXT_PUBLIC_APP_URL` is missing from `.env.example` (causing production builds to fall back to `https://jb.example.com`). `.env.example` also has `VITE_GOOGLE_CLIENT_ID`, duplicate `GOOGLE_CLIENT_ID`, `POSTGRES_PASSWORD` mismatch vs `docker-compose.yml`, and `Veyra` sender defaults.

### P2 — Medium (UX, Incomplete Flows, Pagination/Query Bugs)

9. **No Auth Guard on `/account/*` Layout**
   - **Location:** `apps/web/app/account/layout.tsx`, `apps/web/app/account/page.tsx:221`
   - **Issue:** Visiting `/account` while logged out fires unauthenticated API requests and shows `"Unable to load account"` instead of redirecting to `/login?next=/account` like `/checkout` and `/admin`.
10. **Metadata `title.template` Double-Suffixing**
    - **Location:** `apps/web/app/layout.tsx:18` vs child routes (`cart/page.tsx:5`, `checkout/page.tsx:5`, `shop/page.tsx:18`, `products/[slug]/page.tsx:24`, etc.)
    - **Issue:** Parent template appends `| JB Mercantile` to child titles that already include `| JB Mercantile`, producing `... | JB Mercantile | JB Mercantile`.
11. **Exchange Returns Incomplete**
    - **Location:** `apps/api/src/lib/returns.ts:130-136`, `apps/api/src/routes/returns.ts`
    - **Issue:** Only `prepared[0]` creates an `Exchange` record, replacement stock is not reserved, and no allocation/completion endpoint exists.
12. **Admin Inventory Low-Stock / Out-of-Stock Pagination Bug**
    - **Location:** `apps/api/src/routes/catalogue.ts:814-835`
    - **Issue:** `skip`/`take: 200` runs at the DB level before in-memory `outOfStock`/`lowStock` filtering, making items beyond row 200 unreachable and `totalPages` inaccurate.
13. **`getCookieOptions()` Uses `sameSite: 'none'` with `secure: false` in Dev**
    - **Location:** `apps/api/src/routes/auth.ts:28-36, 217`
    - **Issue:** Modern browsers reject `SameSite=None` without `Secure` on non-HTTPS origins; `clearCookie` omits matching `sameSite`/`secure` attributes.
14. **Stale Reservations Only Released Manually**
    - **Location:** `apps/api/src/lib/reservations.ts:38-88`, `apps/api/src/routes/admin.ts:677-690`
    - **Issue:** Expired reservations remain active until an admin manually triggers `POST /admin/inventory/reservations/release-stale`.
15. **Unused Frontend Dependencies (`@tanstack/react-query`, `zustand`)**
    - **Location:** `apps/web/package.json:12, 21`

### P3 — Low (Polish, A11y, Brand Token Alignment, Performance)

16. **Primary Royal Blue Token Variance**: `apps/web/app/globals.css:15,18` uses `#1d4ed8` / `#0047ab` instead of the requested `#004AAD`.
17. **Broken `aria-labelledby` on HomePage**: `apps/web/app/page.tsx:61` references `jb-departments` instead of `jb-departments-heading` (`line 63`).
18. **Raw `<img>` Tags in 6 Frontend Components**: Triggers `@next/next/no-img-element` lint warnings (`CartPageClient.tsx`, `account/page.tsx`, `account/orders/[orderNumber]/page.tsx`, `WishlistPageClient.tsx`, etc.).
19. **Unused Shared Packages**: `packages/config` and `packages/validation` are largely bypassed by `apps/api/src/lib/env.ts` and route-local schemas.

---

## 5. Recommended Implementation Sequence

1. **Phase A — Security & Financial Integrity (P0 + P1 Backend)**:
   - Fail-closed production secrets in `apps/api/src/lib/env.ts`.
   - Fix M-Pesa Daraja EAT (UTC+3) timestamp + callback verification/shared-secret token + fractional amount handling.
   - Fix refund atomic claim + `Order.paymentStatus` sync in `apps/api/src/lib/returns.ts`.
   - Add CSRF `Origin`/`Sec-Fetch-Site` protection on cookie-authenticated mutating routes + fix `getCookieOptions()`/`clearCookie` for dev/prod.
   - Fix checkout `P2002` idempotency race in `apps/api/src/lib/checkout.ts`.
2. **Phase B — Backend Query & Ops Fixes (P2 Backend)**:
   - Fix admin inventory low-stock/out-of-stock pagination in `apps/api/src/routes/catalogue.ts`.
   - Auto-release stale reservations on checkout stock contention (safely inside transaction/before check).
3. **Phase C — Design System, Brand & Frontend UX Fixes (P1/P2/P3 Frontend)**:
   - Align `--jb-primary` to `#004AAD` (with accessible hover/contrast tokens) in `apps/web/app/globals.css`.
   - Fix metadata `title.template` double-suffixing across `apps/web/app/`.
   - Add `/account/*` auth redirect guard when `status === 'guest'`.
   - Fix `aria-labelledby` on HomePage and clean up `.env.example` (`NEXT_PUBLIC_APP_URL`, remove `VITE_GOOGLE_CLIENT_ID` / duplicate `GOOGLE_CLIENT_ID`).
   - Polish storefront UX, mobile responsiveness, and `next lint` warnings where safe.
4. **Phase D — Verification & Documentation**:
   - Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (and document DB-dependent test status if Postgres is unavailable).
   - Deliver all required Phase 13 documentation artifacts in `docs/`.
