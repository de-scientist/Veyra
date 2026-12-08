import { z } from 'zod';

const DEV_AUTH_SECRET = 'development-auth-secret-change-me-123456';
const DEV_SESSION_SECRET = 'development-session-secret-change-me-123456';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_HOST: z.string().default('0.0.0.0'),
  API_PORT: z.coerce.number().default(3001),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10000).default(100),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).max(3600000).default(60000),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().int().min(1).max(1000).default(10),
  RATE_LIMIT_SENSITIVE_MAX: z.coerce.number().int().min(1).max(1000).default(30),
  BODY_LIMIT_BYTES: z.coerce.number().int().min(1024).max(10485760).default(1048576),
  DATABASE_URL: z.string().url(),
  AUTH_SECRET: z.string().min(32).default(DEV_AUTH_SECRET),
  SESSION_SECRET: z.string().min(32).default(DEV_SESSION_SECRET),
  MPESA_CONSUMER_KEY: z.string().optional(),
  MPESA_CONSUMER_SECRET: z.string().optional(),
  MPESA_SHORTCODE: z.string().optional(),
  MPESA_PASSKEY: z.string().optional(),
  MPESA_CALLBACK_URL: z.string().url().optional(),
  MPESA_CALLBACK_SECRET: z.string().min(16).optional(),
  MPESA_ENVIRONMENT: z.enum(['sandbox', 'production']).default('sandbox'),
  M_PESA_CONSUMER_KEY: z.string().optional(),
  M_PESA_CONSUMER_SECRET: z.string().optional(),
  M_PESA_SHORTCODE: z.string().optional(),
  M_PESA_PASSKEY: z.string().optional(),
  RETURN_WINDOW_DAYS: z.coerce.number().int().positive().optional(),
  APP_URL: z.string().url().default('http://localhost:3000'),
  EMAIL_PROVIDER: z.enum(['log', 'mock', 'smtp']).default('log'),
  EMAIL_FROM_ADDRESS: z.string().email().default('no-reply@veyra.local'),
  EMAIL_FROM_NAME: z.string().default('Veyra'),
  EMAIL_WEBHOOK_SECRET: z.string().min(16).optional(),
  SMS_PROVIDER: z.enum(['mock', 'log']).default('mock'),
  SMS_SENDER_ID: z.string().max(11).default('VEYRA'),
  SMS_WEBHOOK_SECRET: z.string().min(16).optional(),
  NOTIFICATION_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
  NOTIFICATION_BASE_DELAY_MS: z.coerce.number().int().min(1000).max(3600000).default(30000),
  NOTIFICATION_MAX_DELAY_MS: z.coerce.number().int().min(60000).max(86400000).default(3600000),
  NOTIFICATION_BATCH_SIZE: z.coerce.number().int().min(1).max(100).default(25),
  // Cloudinary media (Phase C). All optional: absent credentials mean media
  // upload authorization is disabled and fails with a clear configuration
  // error instead of fake uploads. Never prefix these with NEXT_PUBLIC_*.
  CLOUDINARY_CLOUD_NAME: z.string().min(1).max(120).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).max(120).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).max(256).optional(),
  CLOUDINARY_UPLOAD_FOLDER: z.string().min(1).max(120).default('jb-mercantile'),
  // Google sign-in (customer auth-code + PKCE flow). All optional: absent
  // credentials leave password authentication untouched and Google initiation
  // fails with GOOGLE_NOT_CONFIGURED instead of a fake button flow.
  // GOOGLE_CLIENT_SECRET is backend-only — never NEXT_PUBLIC_ prefixed.
  GOOGLE_CLIENT_ID: z.string().min(1).max(256).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).max(256).optional(),
  // Exact redirect URI registered in Google Cloud. Defaults to the local API
  // callback; production MUST set the exact registered https value.
  GOOGLE_REDIRECT_URI: z.string().url().optional(),
}).superRefine((data, ctx) => {
  if (data.NODE_ENV === 'production') {
    if (data.AUTH_SECRET === DEV_AUTH_SECRET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['AUTH_SECRET'],
        message: 'AUTH_SECRET must be explicitly set to a strong secret in production.',
      });
    }
    if (data.SESSION_SECRET === DEV_SESSION_SECRET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SESSION_SECRET'],
        message: 'SESSION_SECRET must be explicitly set to a strong secret in production.',
      });
    }
    if (isLocalhostOrigin(data.APP_URL)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['APP_URL'],
        message: 'APP_URL must not point to localhost in production.',
      });
    }
    if (isLocalhostOrigin(data.CORS_ORIGIN)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['CORS_ORIGIN'],
        message: 'CORS_ORIGIN must not point to localhost in production.',
      });
    }
    if (data.MPESA_ENVIRONMENT === 'production') {
      const requiredMpesa = [
        ['MPESA_CONSUMER_KEY', data.MPESA_CONSUMER_KEY ?? data.M_PESA_CONSUMER_KEY],
        ['MPESA_CONSUMER_SECRET', data.MPESA_CONSUMER_SECRET ?? data.M_PESA_CONSUMER_SECRET],
        ['MPESA_SHORTCODE', data.MPESA_SHORTCODE ?? data.M_PESA_SHORTCODE],
        ['MPESA_PASSKEY', data.MPESA_PASSKEY ?? data.M_PESA_PASSKEY],
        ['MPESA_CALLBACK_URL', data.MPESA_CALLBACK_URL],
        ['MPESA_CALLBACK_SECRET', data.MPESA_CALLBACK_SECRET],
      ] as const;
      for (const [key, val] of requiredMpesa) {
        if (!val || !val.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} is required when MPESA_ENVIRONMENT is production.`,
          });
        }
      }
      if (data.MPESA_CALLBACK_URL && !data.MPESA_CALLBACK_URL.startsWith('https://')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['MPESA_CALLBACK_URL'],
          message: 'MPESA_CALLBACK_URL must use https:// in production M-Pesa mode.',
        });
      }
    }
  }
});

function isLocalhostOrigin(raw: string): boolean {
  return raw
    .split(',')
    .map((part) => part.trim())
    .some((part) => {
      try {
        const host = new URL(part).hostname;
        return host === 'localhost' || host === '127.0.0.1' || host === '::1';
      } catch {
        return false;
      }
    });
}

export type SafeConfigDiagnostics = {
  environment: 'development' | 'test' | 'production';
  databaseConfigured: boolean;
  authSecretsCustom: boolean;
  corsNonLocalhost: boolean;
  appUrlHttps: boolean;
  mpesaEnvironment: 'sandbox' | 'production';
  mpesaConfigured: boolean;
  mpesaCallbackSecretConfigured: boolean;
  googleOAuthConfigured: boolean;
  cloudinaryConfigured: boolean;
  emailProvider: 'log' | 'mock' | 'smtp';
  smsProvider: 'mock' | 'log';
};

/**
 * Safe startup/readiness configuration diagnostics.
 * Never returns secret values, connection strings, or credentials.
 */
export function getSafeConfigDiagnostics(parsed: ReturnType<typeof parseEnv>): SafeConfigDiagnostics {
  const mpesaConfigured = Boolean(
    (parsed.MPESA_CONSUMER_KEY ?? parsed.M_PESA_CONSUMER_KEY) &&
      (parsed.MPESA_CONSUMER_SECRET ?? parsed.M_PESA_CONSUMER_SECRET) &&
      (parsed.MPESA_SHORTCODE ?? parsed.M_PESA_SHORTCODE) &&
      (parsed.MPESA_PASSKEY ?? parsed.M_PESA_PASSKEY) &&
      parsed.MPESA_CALLBACK_URL,
  );
  return {
    environment: parsed.NODE_ENV,
    databaseConfigured: Boolean(parsed.DATABASE_URL),
    authSecretsCustom: parsed.AUTH_SECRET !== DEV_AUTH_SECRET && parsed.SESSION_SECRET !== DEV_SESSION_SECRET,
    corsNonLocalhost: !isLocalhostOrigin(parsed.CORS_ORIGIN),
    appUrlHttps: parsed.APP_URL.startsWith('https://'),
    mpesaEnvironment: parsed.MPESA_ENVIRONMENT,
    mpesaConfigured,
    mpesaCallbackSecretConfigured: Boolean(parsed.MPESA_CALLBACK_SECRET),
    googleOAuthConfigured: Boolean(parsed.GOOGLE_CLIENT_ID && parsed.GOOGLE_CLIENT_SECRET),
    cloudinaryConfigured: Boolean(
      parsed.CLOUDINARY_CLOUD_NAME && parsed.CLOUDINARY_API_KEY && parsed.CLOUDINARY_API_SECRET,
    ),
    emailProvider: parsed.EMAIL_PROVIDER,
    smsProvider: parsed.SMS_PROVIDER,
  };
}

export function parseEnv(raw: NodeJS.ProcessEnv) {
  return envSchema.parse(raw);
}

export const env = parseEnv(process.env);
