import { describe, expect, it } from 'vitest';

import { env, getSafeConfigDiagnostics, parseEnv } from './env.js';

describe('environment validation', () => {
  it('loads default env values', () => {
    expect(env.NODE_ENV).toBeDefined();
    expect(env.API_PORT).toBeGreaterThan(0);
  });

  it('rejects default dev secrets when NODE_ENV is production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
        APP_URL: 'https://jbmercantile.co.ke',
        CORS_ORIGIN: 'https://jbmercantile.co.ke',
      }),
    ).toThrow();
  });

  it('rejects localhost APP_URL or CORS_ORIGIN when NODE_ENV is production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@db.internal:5432/db',
        AUTH_SECRET: 'a-very-strong-production-auth-secret-123456',
        SESSION_SECRET: 'a-very-strong-production-session-secret-123456',
      }),
    ).toThrow(/APP_URL|CORS_ORIGIN/);
  });

  it('requires complete M-Pesa config when MPESA_ENVIRONMENT is production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@db.internal:5432/db',
        AUTH_SECRET: 'a-very-strong-production-auth-secret-123456',
        SESSION_SECRET: 'a-very-strong-production-session-secret-123456',
        APP_URL: 'https://jbmercantile.co.ke',
        CORS_ORIGIN: 'https://jbmercantile.co.ke',
        MPESA_ENVIRONMENT: 'production',
      }),
    ).toThrow(/MPESA_/);
  });

  it('accepts explicit strong secrets and production origins in production', () => {
    const parsed = parseEnv({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@db.internal:5432/db',
      AUTH_SECRET: 'a-very-strong-production-auth-secret-123456',
      SESSION_SECRET: 'a-very-strong-production-session-secret-123456',
      APP_URL: 'https://jbmercantile.co.ke',
      CORS_ORIGIN: 'https://jbmercantile.co.ke',
    });
    expect(parsed.NODE_ENV).toBe('production');

    const diag = getSafeConfigDiagnostics(parsed);
    expect(diag).toMatchObject({
      environment: 'production',
      databaseConfigured: true,
      authSecretsCustom: true,
      corsNonLocalhost: true,
      appUrlHttps: true,
      mpesaEnvironment: 'sandbox',
      mpesaConfigured: false,
    });
    expect(JSON.stringify(diag)).not.toContain('a-very-strong-production');
    expect(JSON.stringify(diag)).not.toContain('db.internal');
  });
});
