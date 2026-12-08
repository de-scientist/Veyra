import { describe, expect, it } from 'vitest';

import {
  CANONICAL_APP_URL,
  getWebConfigDiagnostics,
  requireApiBaseUrl,
  resolveApiBaseUrl,
  resolveAppBaseUrl,
} from './env';

describe('web environment configuration', () => {
  it('allows localhost fallback in development and test', () => {
    expect(resolveApiBaseUrl(undefined, 'development')).toBe('http://localhost:3001');
    expect(resolveApiBaseUrl(undefined, 'test')).toBe('http://localhost:3001');
    expect(requireApiBaseUrl(undefined, 'development')).toBe('http://localhost:3001');
  });

  it('refuses silent localhost fallback in production', () => {
    expect(resolveApiBaseUrl(undefined, 'production')).toBeNull();
    expect(resolveApiBaseUrl('http://localhost:3001', 'production')).toBeNull();
    expect(resolveApiBaseUrl('http://127.0.0.1:3001', 'production')).toBeNull();
    expect(() => requireApiBaseUrl(undefined, 'production')).toThrow(/NEXT_PUBLIC_API_URL/);
    expect(() => requireApiBaseUrl('http://localhost:3001', 'production')).toThrow(/NEXT_PUBLIC_API_URL/);
  });

  it('accepts valid HTTPS API URLs in production and strips trailing slashes', () => {
    expect(resolveApiBaseUrl('https://api.jbmercantile.co.ke/', 'production')).toBe(
      'https://api.jbmercantile.co.ke',
    );
    expect(requireApiBaseUrl('https://api.jbmercantile.co.ke/', 'production')).toBe(
      'https://api.jbmercantile.co.ke',
    );
  });

  it('rejects non-HTTP(S) URLs', () => {
    expect(resolveApiBaseUrl('javascript:alert(1)', 'production')).toBeNull();
    expect(resolveAppBaseUrl('not-a-url')).toBe(CANONICAL_APP_URL);
  });

  it('reports safe config diagnostics without exposing values', () => {
    const diag = getWebConfigDiagnostics({
      NODE_ENV: 'production',
      NEXT_PUBLIC_API_URL: 'https://api.jbmercantile.co.ke',
      NEXT_PUBLIC_APP_URL: 'https://jbmercantile.co.ke',
      NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: 'secret-token-should-not-appear',
    });

    expect(diag).toEqual({
      nodeEnv: 'production',
      apiUrl: 'present',
      appUrl: 'present',
      googleSiteVerification: 'present',
      bingSiteVerification: 'absent',
      analyticsProvider: 'none',
      analyticsConfigured: false,
    });
    expect(JSON.stringify(diag)).not.toContain('secret-token-should-not-appear');
  });
});
