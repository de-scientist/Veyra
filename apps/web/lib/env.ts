/**
 * Centralized public runtime configuration for `@veyra/web`.
 *
 * Rules:
 * - Only `NEXT_PUBLIC_*` variables are read here; no server secrets are ever
 *   referenced or exposed in client bundles.
 * - In `development` and `test`, `NEXT_PUBLIC_API_URL` defaults to
 *   `http://localhost:3001` for local convenience.
 * - In `production`, there is NO silent fallback to `localhost`. Unset or
 *   localhost API URLs are flagged by `getWebConfigDiagnostics()` and rejected
 *   by `requireApiBaseUrl()`.
 */

export const CANONICAL_APP_URL = 'https://jbmercantile.co.ke';
const DEV_API_URL = 'http://localhost:3001';

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '::1'
    );
  } catch {
    return false;
  }
}

function normalizeHttpUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function isProductionBuildOrRuntime(nodeEnv: string | undefined = process.env.NODE_ENV): boolean {
  return nodeEnv === 'production';
}

/**
 * Resolve the API base URL without throwing.
 * Returns `null` in production when `NEXT_PUBLIC_API_URL` is unset or invalid,
 * preventing any silent fallback to `http://localhost:3001`.
 */
export function resolveApiBaseUrl(
  rawApiUrl: string | undefined = process.env.NEXT_PUBLIC_API_URL,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): string | null {
  const normalized = normalizeHttpUrl(rawApiUrl);
  if (normalized) {
    if (isProductionBuildOrRuntime(nodeEnv) && isLocalhostUrl(normalized)) {
      return null;
    }
    return normalized;
  }
  if (isProductionBuildOrRuntime(nodeEnv)) {
    return null;
  }
  return DEV_API_URL;
}

/**
 * Resolve the API base URL for interactive API calls.
 * Fails closed in production if `NEXT_PUBLIC_API_URL` is missing or points to localhost.
 */
export function requireApiBaseUrl(
  rawApiUrl: string | undefined = process.env.NEXT_PUBLIC_API_URL,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): string {
  const resolved = resolveApiBaseUrl(rawApiUrl, nodeEnv);
  if (!resolved) {
    throw new Error(
      'Store API URL is not configured for production. Set NEXT_PUBLIC_API_URL to the deployed HTTPS API origin.',
    );
  }
  return resolved;
}

/**
 * Resolve the canonical storefront URL.
 * Defaults to `https://jbmercantile.co.ke` when `NEXT_PUBLIC_APP_URL` is unset.
 */
export function resolveAppBaseUrl(rawAppUrl = process.env.NEXT_PUBLIC_APP_URL): string {
  return normalizeHttpUrl(rawAppUrl) ?? CANONICAL_APP_URL;
}

export type WebConfigStatus = 'present' | 'absent' | 'invalid';

export type WebConfigDiagnostics = {
  nodeEnv: string;
  apiUrl: WebConfigStatus;
  appUrl: WebConfigStatus;
  googleSiteVerification: WebConfigStatus;
  bingSiteVerification: WebConfigStatus;
  analyticsProvider: 'none' | 'plausible' | 'ga4';
  analyticsConfigured: boolean;
};

/**
 * Safe configuration diagnostics reporting presence/validity without values.
 */
export function getWebConfigDiagnostics(env: Record<string, string | undefined> = process.env): WebConfigDiagnostics {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const rawApi = env.NEXT_PUBLIC_API_URL?.trim();
  let apiUrl: WebConfigStatus = 'absent';
  if (rawApi) {
    const valid = normalizeHttpUrl(rawApi);
    apiUrl = !valid || (isProductionBuildOrRuntime(nodeEnv) && isLocalhostUrl(valid)) ? 'invalid' : 'present';
  }

  const rawApp = env.NEXT_PUBLIC_APP_URL?.trim();
  let appUrl: WebConfigStatus = 'absent';
  if (rawApp) {
    const valid = normalizeHttpUrl(rawApp);
    appUrl = !valid || (isProductionBuildOrRuntime(nodeEnv) && isLocalhostUrl(valid)) ? 'invalid' : 'present';
  }

  const googleSiteVerification: WebConfigStatus = env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ? 'present' : 'absent';
  const bingSiteVerification: WebConfigStatus = env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() ? 'present' : 'absent';

  const providerRaw = env.NEXT_PUBLIC_ANALYTICS_PROVIDER?.trim().toLowerCase();
  const analyticsProvider =
    providerRaw === 'plausible' || providerRaw === 'ga4' ? providerRaw : 'none';
  const analyticsConfigured =
    analyticsProvider === 'plausible'
      ? Boolean(env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim())
      : analyticsProvider === 'ga4'
        ? Boolean(env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim())
        : false;

  return {
    nodeEnv,
    apiUrl,
    appUrl,
    googleSiteVerification,
    bingSiteVerification,
    analyticsProvider,
    analyticsConfigured,
  };
}
