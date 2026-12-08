# JB Mercantile — Production Observability Report

**Date:** 2026-12-08  
**Phase:** 16.5 (Production Observability)

---

## 1. Structured Logging (`apps/api/src/lib/logger.ts`)

- **Framework:** Pino (`LOG_LEVEL` defaults to `info`, JSON in production, `pino-pretty` in development only).
- **Redaction Paths (`LOGGER_REDACT_PATHS`):**
  - Headers: `req.headers.authorization`, `req.headers.cookie`, `req.headers["x-mpesa-callback-secret"]`, `req.headers["x-confirmation-token"]`, `req.headers["x-provider-signature"]`
  - Nested fields: `*.password`, `*.token`, `*.secret`, `*.passkey`, `*.consumerSecret`, `*.databaseUrl`
  - Query params: `redactUrlSecrets()` redacts `token`, `secret`, `key`, `code` in logged request URLs.
- **Payment Callback Safety:** Raw M-Pesa callback bodies are never logged in full.
- **Automated Test:** `apps/api/src/lib/logger.test.ts` verifies URL secret redaction and redaction path configuration.

---

## 2. Error Handling & Request Correlation

- **API (`apps/api/src/app.ts`):**
  - `onSend` hook attaches `x-request-id` to every HTTP response for log correlation.
  - Global error handler returns `{ success: false, error: { code, message, details, requestId } }`.
  - `5xx` responses return generic `'Internal server error'` with empty `details: {}` — never stack traces or DB driver messages.
- **Frontend (`apps/web/app/error.tsx`):**
  - Branded recoverable error boundary displays user-friendly retry and `/shop` navigation plus JB Mercantile support phone (`+254 751 627215`), logging only `error.digest` without raw stack traces or secrets.

---

## 3. Health & Readiness Diagnostics (`apps/api/src/routes/health.ts`)

- `GET /api/v1/health` (Liveness): Cheap process check (`Cache-Control: no-store`), no DB query.
- `GET /api/v1/ready` (Readiness): Runs `SELECT 1` on PostgreSQL (`Cache-Control: no-store`), returns safe boolean/enum config flags (`environment`, `mpesaEnvironment`, `mpesaConfigured`, `googleOAuthConfigured`, `cloudinaryConfigured`), and returns `503 NOT_READY` on failure without exposing connection strings or driver errors.
