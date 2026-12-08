import type { FastifyInstance } from 'fastify';

import { env, getSafeConfigDiagnostics } from '../lib/env.js';
import { prisma } from '../lib/prisma.js';

export async function healthRoute(app: FastifyInstance) {
  // Liveness: process is running. Cheap, no dependency checks.
  app.get('/health', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store');
    return {
      ok: true,
      service: 'veyra-api',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });

  // Readiness: safe to serve traffic (database reachable). No details leak:
  // failures return a generic status without driver messages, connection strings,
  // or secret values.
  app.get('/ready', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store');
    try {
      await prisma.$queryRaw`SELECT 1`;
      const config = getSafeConfigDiagnostics(env);
      return {
        ready: true,
        service: 'veyra-api',
        timestamp: new Date().toISOString(),
        checks: {
          database: 'ok',
        },
        config: {
          environment: config.environment,
          mpesaEnvironment: config.mpesaEnvironment,
          mpesaConfigured: config.mpesaConfigured,
          googleOAuthConfigured: config.googleOAuthConfigured,
          cloudinaryConfigured: config.cloudinaryConfigured,
        },
      };
    } catch {
      return reply.status(503).send({
        success: false,
        error: { code: 'NOT_READY', message: 'Service temporarily unavailable.' },
      });
    }
  });
}
