# Business Decision Register (Updated 2026-12-03 — Phase 15)

`UNKNOWN — REQUIRES BUSINESS DECISION` unless noted. Items marked **BLOCKER** gate public commercial launch.

## Confirmed Business Facts (Published on Storefront)

- **Brand name & positioning:** JB Mercantile — Fashion • Footwear • Kitchen & Home.
- **Canonical domain:** `https://jbmercantile.co.ke`.
- **Primary market & currency:** Kenya, Kenyan Shillings (`KES`).
- **Customer support phone:** `+254 741 298268` (`apps/web/lib/business-contact.ts`).
- **Payment method:** M-Pesa (Safaricom STK Push + guided Paybill `400200` / Account `01116716087200` / Pochi `+254 741 298268` fallback).

## Open Business Decisions

- **Commercial hosting plans & budgets (Vercel Pro, Render API, Render PostgreSQL paid/backed-up tier, Cloudflare):** **BLOCKER** for launch. Free/Hobby tiers are unsuitable for commercial trading or persistent production data.
- **Cloudflare DNS & TLS cutover (`jbmercantile.co.ke`, `www`, `api`):** **BLOCKER** for launch. Requires owner dashboard access and approval.
- **Live M-Pesa Daraja production credentials (consumer key/secret, shortcode, passkey, settlement account, public HTTPS callback):** **BLOCKER** for live payments.
- **Shipping zones, exact delivery charges, delivery SLAs, and pickup point addresses:** **BLOCKER** for checkout/trading (storefront currently presents factual zone-calculated checkout messaging without inventing timelines or addresses).
- **Return window (days), exchange eligibility rules, and restocking-fee policy:** **BLOCKER** for post-purchase trading (factual workflow published on `/returns-policy` pending owner policy terms).
- **Legal review of Privacy Policy and Terms & Conditions (Kenya Data Protection Act compliance, governing law, business registration entity):** **BLOCKER** for public trading.
- **Customer support hours, official support email address, physical business address (if public), and official social profiles:** **BLOCKER** for trading & full `Organization` schema completeness.
- **Production product catalogue audit:** Current local DB uses seeded demo products with Unsplash imagery (`prisma/seed.catalogue.ts`). Owner must supply real product catalogue, authentic Cloudinary product photography, verified SKUs, and live stock counts before launch — **BLOCKER** for public trading.
- **Analytics & cookie consent (Google Analytics 4 / Google Tag Manager / Search Console & Bing verification):** Owner must supply property IDs and approve consent banner scope.
- **Email/SMS vendors, sender identities, volume/cost policy:** Pending vendor provisioning.
- **Tax handling (VAT inclusive/exclusive presentation, KRA reporting):** `UNKNOWN — REQUIRES BUSINESS DECISION`.
- **RPO/RTO backup objectives & log/audit retention periods:** `UNKNOWN — REQUIRES BUSINESS/LEGAL REVIEW`.
- **Password reset / email verification flows — FORMALLY DEFERRED:** `PasswordResetToken` / `EmailVerificationToken` models exist, but email delivery is deferred until a verified sender domain (SPF/DKIM/DMARC) and email vendor are provisioned. Authenticated password change works; support-assisted reset is the interim procedure.
