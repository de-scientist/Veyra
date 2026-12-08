import { describe, expect, it } from 'vitest';

import { LOGGER_REDACT_PATHS, redactUrlSecrets } from './logger.js';

describe('structured logger redaction', () => {
  it('redacts sensitive query parameters from URLs', () => {
    expect(redactUrlSecrets('/api/v1/payments/mpesa/callback?token=super-secret&ok=1')).toBe(
      '/api/v1/payments/mpesa/callback?token=[REDACTED]&ok=1',
    );
    expect(redactUrlSecrets('/api/v1/auth/google/callback?code=oauth-code-123')).toBe(
      '/api/v1/auth/google/callback?code=[REDACTED]',
    );
    expect(redactUrlSecrets(undefined)).toBeUndefined();
  });

  it('configures redaction for auth, cookie, webhook, and payment secret paths', () => {
    expect(LOGGER_REDACT_PATHS).toContain('req.headers.authorization');
    expect(LOGGER_REDACT_PATHS).toContain('req.headers.cookie');
    expect(LOGGER_REDACT_PATHS).toContain('req.headers["x-mpesa-callback-secret"]');
    expect(LOGGER_REDACT_PATHS).toContain('req.headers["x-confirmation-token"]');
    expect(LOGGER_REDACT_PATHS).toContain('req.headers["x-provider-signature"]');
    expect(LOGGER_REDACT_PATHS).toContain('*.passkey');
    expect(LOGGER_REDACT_PATHS).toContain('*.consumerSecret');
  });
});
