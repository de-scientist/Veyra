import pino from 'pino';

export function redactUrlSecrets(url: string | undefined): string | undefined {
  if (!url) return url;
  return url.replace(/([?&](?:token|secret|key|code)=)[^&]*/gi, '$1[REDACTED]');
}

export const LOGGER_REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-mpesa-callback-secret"]',
  'req.headers["x-confirmation-token"]',
  'req.headers["x-provider-signature"]',
  '*.password',
  '*.token',
  '*.secret',
  '*.passkey',
  '*.consumerSecret',
  '*.databaseUrl',
];

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: {
    paths: LOGGER_REDACT_PATHS,
    censor: '[REDACTED]',
  },
  serializers: {
    req(request: { method?: string; url?: string; hostname?: string; remoteAddress?: string }) {
      return {
        method: request.method,
        url: redactUrlSecrets(request.url),
        hostname: request.hostname,
        remoteAddress: request.remoteAddress,
      };
    },
  },
  transport:
    process.env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
          },
        }
      : undefined,
});
