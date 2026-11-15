import { describe, expect, it } from 'vitest';

import { env, parseEnv } from './env.js';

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
      }),
    ).toThrow();
  });

  it('accepts explicit strong secrets in production', () => {
    const parsed = parseEnv({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
      AUTH_SECRET: 'a-very-strong-production-auth-secret-123456',
      SESSION_SECRET: 'a-very-strong-production-session-secret-123456',
    });
    expect(parsed.NODE_ENV).toBe('production');
  });
});
