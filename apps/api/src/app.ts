import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { z } from 'zod';

import { env } from './lib/env.js';
import { logger } from './lib/logger.js';
import { authRoutes } from './routes/auth.js';
import { googleAuthRoutes } from './routes/google-auth.js';
import { catalogueRoutes } from './routes/catalogue.js';
import { healthRoute } from './routes/health.js';
import { shoppingRoutes } from './routes/shopping.js';
import { checkoutRoutes } from './routes/checkout.js';
import { paymentRoutes } from './routes/payments.js';
import { fulfillmentRoutes } from './routes/fulfillment.js';
import { returnRoutes } from './routes/returns.js';
import { accountRoutes } from './routes/account.js';
import { notificationRoutes } from './routes/notifications.js';
import { adminRoutes } from './routes/admin.js';
import { analyticsRoutes } from './routes/analytics.js';
import { mediaRoutes } from './routes/media.js';
import { productMediaRoutes } from './routes/product-media.js';
import { storefrontRoutes } from './routes/storefront.js';

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter((origin) => origin.length > 0);

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  try {
    const normalized = new URL(origin).origin;
    return allowedOrigins.includes(normalized);
  } catch {
    return false;
  }
}

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: logger as any,
    ignoreTrailingSlash: true,
    bodyLimit: env.BODY_LIMIT_BYTES,
    ajv: {
      customOptions: {
        removeAdditional: 'all',
        coerceTypes: true,
      },
    },
  });

  await app.register(cookie, {
    secret: env.AUTH_SECRET,
    parseOptions: {},
  });

  await app.register(cors, {
    origin: (origin, callback) => {
      callback(null, isAllowedOrigin(origin));
    },
    credentials: true,
    // PUT is a genuine contract member (e.g. product-collection replacement
    // PUT /admin/products/:productId/collections) — advertised so browser
    // preflights succeed. No other methods are exposed.
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Confirmation-Token', 'X-Provider-Signature'],
    maxAge: 600,
  });

  await app.register(helmet, {
    global: true,
  });

  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW_MS,
    addHeaders: {
      'x-ratelimit-limit': true,
      'x-ratelimit-remaining': true,
      'x-ratelimit-reset': true,
    },
  });

  app.addHook('onSend', async (request, reply) => {
    if (!reply.hasHeader('x-request-id')) {
      reply.header('x-request-id', request.id);
    }
  });

  // Bodiless mutating requests (e.g. POST .../images/:id/primary, POST
  // /auth/logout) carry no payload, but some clients stamp
  // `content-type: application/json` on them. Fastify's default JSON parser
  // rejects those with FST_ERR_CTP_EMPTY_JSON_BODY (400) before any handler
  // runs. An empty JSON body is treated as `{}` here instead — routes with
  // required bodies still fail via their own zod schemas with structured
  // 400s, so no validation is weakened.
  // NOTE: the override MUST use the exact 'application/json' string. A
  // RegExp parser does not replace Fastify's built-in exact-match JSON
  // parser, so a regex here silently never runs and the 400 persists.
  // The raw body is stashed on the request for HMAC webhook verification
  // (see routes/notifications.ts) — the encapsulated webhook context reuses
  // this parser instead of registering its own.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
    (request as { rawBody?: string }).rawBody = (body ?? '') as string;
    if (body === '' || body === undefined || body === null) {
      done(null, {});
      return;
    }
    try {
      done(null, JSON.parse(body as string));
    } catch {
      done(Object.assign(new Error('The request body must be valid JSON.'), { statusCode: 400, code: 'FST_ERR_CTP_INVALID_JSON_BODY' }));
    }
  });

  // Handlers are registered inside the encapsulated API context: Fastify
  // encapsulation means hook-thrown errors (e.g. auth guards in preHandler)
  // would otherwise fall back to the framework default error shape.
  await app.register(async (instance) => {
    const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
    instance.addHook('onRequest', async (request, reply) => {
      if (!mutatingMethods.has(request.method)) return;
      const path = request.url.split('?')[0] ?? '';
      if (path === '/api/v1/payments/mpesa/callback' || path.startsWith('/api/v1/notifications/webhooks/')) return;
      if (!request.cookies?.veyra_session) return;

      const originHeader = Array.isArray(request.headers.origin) ? request.headers.origin[0] : request.headers.origin;
      const secFetchSite = Array.isArray(request.headers['sec-fetch-site']) ? request.headers['sec-fetch-site'][0] : request.headers['sec-fetch-site'];
      if (originHeader && !isAllowedOrigin(originHeader)) {
        return reply.status(403).send({
          success: false,
          error: { code: 'CSRF_ORIGIN_REJECTED', message: 'Cross-origin request rejected.', requestId: request.id },
        });
      }
      if (!originHeader && secFetchSite === 'cross-site') {
        return reply.status(403).send({
          success: false,
          error: { code: 'CSRF_ORIGIN_REJECTED', message: 'Cross-site request rejected.', requestId: request.id },
        });
      }
    });
    instance.setNotFoundHandler((request, reply) => {
      reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'The requested resource was not found.',
          requestId: request.id,
        },
      });
    });

    instance.setErrorHandler((error, request, reply) => {
      if (error instanceof z.ZodError) {
        reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'The request contains invalid data.',
            details: error.flatten(),
            requestId: request.id,
          },
        });
        return;
      }

      const statusCode = error.statusCode ?? 500;
      const code = error.code ?? 'INTERNAL_SERVER_ERROR';

      logger.error({ err: error, requestId: request.id }, 'Unhandled API error');

      reply.status(statusCode).send({
        success: false,
        error: {
          code,
          message: statusCode >= 500 ? 'Internal server error' : error.message,
          details: statusCode >= 500 ? {} : (error as FastifyError & { details?: unknown }).details ?? error.validation ?? {},
          requestId: request.id,
        },
      });
    });

    healthRoute(instance);
    await authRoutes(instance);
    await googleAuthRoutes(instance);
    await catalogueRoutes(instance);
    await shoppingRoutes(instance);
    await checkoutRoutes(instance);
    await paymentRoutes(instance);
    await fulfillmentRoutes(instance);
    await returnRoutes(instance);
    await accountRoutes(instance);
    await notificationRoutes(instance);
    await adminRoutes(instance);
    await analyticsRoutes(instance);
    await mediaRoutes(instance);
    await productMediaRoutes(instance);
    await storefrontRoutes(instance);
  }, { prefix: '/api/v1' });

  return app;
}

export async function startServer() {
  const app = await buildApp();
  await app.listen({ host: env.API_HOST, port: env.API_PORT });
  logger.info({ port: env.API_PORT }, 'API server ready');
}
