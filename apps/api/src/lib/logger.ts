import pino from 'pino';

function redactUrlSecrets(url: string | undefined): string | undefined {
  if (!url) return url;
  return url.replace(/([?&](?:token|secret|key|code)=)[^&]*/gi, '$1[REDACTED]');
}

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-mpesa-callback-secret"]',
      'req.headers["x-confirmation-token"]',
    ],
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
