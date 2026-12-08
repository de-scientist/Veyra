# JB Mercantile — Privacy & Consent Audit

**Date:** 2026-12-08  
**Phase:** 16.3 (Privacy & Consent)

---

## 1. Storage & Cookie Inventory

| Mechanism | Purpose | Category | Consent Required? |
|---|---|---|---|
| `veyra_session` (HttpOnly cookie) | Authenticated customer/staff session | Essential | No (strictly necessary) |
| Guest cart cookie (`Shopping`) | Preserves guest shopping cart | Essential | No (strictly necessary) |
| `jb:privacy-consent` (`localStorage`) | Stores user's analytics consent choice | Essential | No (records consent choice) |
| `jb:tracked-purchases` (`sessionStorage`) | Prevents duplicate `purchase` events on refresh | Essential / Functional | Only written when analytics consented & `PAID` |
| Plausible / GA4 (`NEXT_PUBLIC_ANALYTICS_PROVIDER`) | Storefront funnel & pageview analytics | Optional Analytics | **Yes — opt-in required** |

---

## 2. Consent Controls Implemented

1. **Opt-in by default:** `readConsentState()` defaults `analytics: false`, `decided: false`. Nothing is preselected.
2. **No tracking before consent:** `dispatchToProvider()` and `AnalyticsProvider` both check `hasAnalyticsConsent()` before loading scripts or dispatching events.
3. **Essential storefront independence:** Browsing, cart, checkout, and M-Pesa payments work identically when the user chooses **Essential Only**.
4. **Revocable anytime:** Users can reopen preferences via **Privacy preferences** in the site footer (`PrivacyPreferencesButton`).
5. **Privacy Policy alignment:** `apps/web/app/privacy-policy/page.tsx` updated to disclose essential storage/cookies, optional consent-gated analytics, and how to change preferences.

---

## 3. Legal & Owner Confirmation Notice

Having a consent banner and accurate privacy policy does **not** by itself constitute legal compliance certification (e.g., under the Kenya Data Protection Act, 2019). Final legal wording, data-processing agreements with any chosen analytics vendor, and retention periods require business-owner and/or legal review.
