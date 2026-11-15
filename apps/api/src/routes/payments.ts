import crypto from 'node:crypto';

import { z } from 'zod';
import type { FastifyInstance, FastifyRequest } from 'fastify';

import { env } from '../lib/env.js';
import { getSessionUserId } from '../lib/shopping.js';
import { sensitiveLimit } from '../lib/rateLimits.js';
import { HttpError } from '../lib/errors.js';
import { getPaymentReconciliationReport, getPaymentStatus, handleMpesaCallback, initiateMpesaPayment, queryPaymentTransaction, runMpesaReconciliation } from '../lib/payments/service.js';
import { MANUAL_CHANNELS, listManualPending, rejectManualPayment, submitManualPayment, verifyManualPayment } from '../lib/payments/manual.js';
import { requireFinancialAccess, requirePermission } from '../middleware/auth.js';

function headerValue(request: FastifyRequest, name: string) {
  const value = request.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

function confirmationToken(request: FastifyRequest) {
  return headerValue(request, 'x-confirmation-token') ?? (request.query as { token?: string }).token;
}

function verifyMpesaCallbackAuth(request: FastifyRequest) {
  const expected = env.MPESA_CALLBACK_SECRET;
  if (!expected) {
    if (env.NODE_ENV === 'production') {
      throw new HttpError(401, 'MPESA_CALLBACK_UNAUTHORIZED', 'Callback authentication is not configured.');
    }
    return;
  }
  const provided = headerValue(request, 'x-mpesa-callback-secret') ?? (request.query as { token?: string }).token;
  if (!provided || provided.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) {
    throw new HttpError(401, 'MPESA_CALLBACK_UNAUTHORIZED', 'Invalid M-Pesa callback credentials.');
  }
}

export async function paymentRoutes(app: FastifyInstance) {
  app.post('/payments/mpesa/initiate', sensitiveLimit(), async (request) => {
    const payload = z.object({ orderNumber: z.string().min(8).max(40) }).parse(request.body);
    const key = headerValue(request, 'idempotency-key');
    if (!key || key.length < 16 || key.length > 200) throw new HttpError(400, 'PAYMENT_IDEMPOTENCY_REQUIRED', 'A valid Idempotency-Key header is required.');
    const userId = await getSessionUserId(request);
    return { success: true, data: await initiateMpesaPayment(payload.orderNumber, key, userId, confirmationToken(request)) };
  });

  app.post('/payments/mpesa/callback', async (request) => {
    verifyMpesaCallbackAuth(request);
    const result = await handleMpesaCallback(request.body);
    return { ResultCode: 0, ResultDesc: result.processed ? 'Accepted' : 'Acknowledged' };
  });

  app.get('/payments/:paymentId/status', async (request) => {
    const { paymentId } = request.params as { paymentId: string };
    const userId = await getSessionUserId(request);
    return { success: true, data: await getPaymentStatus(paymentId, userId, confirmationToken(request)) };
  });

  app.post('/payments/:paymentId/query', sensitiveLimit(), async (request) => {
    const { paymentId } = request.params as { paymentId: string };
    const userId = await getSessionUserId(request);
    return { success: true, data: await queryPaymentTransaction(paymentId, userId, confirmationToken(request)) };
  });

  // Manual M-Pesa fallback: the customer paid externally (Paybill/Pochi) and
  // submits the M-Pesa receipt code. This records a PENDING claim — never
  // PAID. Only financial staff verification transitions it to paid.
  app.post('/payments/manual/submit', sensitiveLimit(), async (request) => {
    const payload = z.object({
      orderNumber: z.string().min(8).max(40),
      transactionCode: z.string().min(1).max(40),
      channel: z.enum(MANUAL_CHANNELS),
    }).parse(request.body);
    const userId = await getSessionUserId(request);
    return {
      success: true,
      data: await submitManualPayment(payload.orderNumber, payload.transactionCode, payload.channel, userId, confirmationToken(request)),
    };
  });

  app.get('/admin/payments/manual-pending', { preHandler: [requireFinancialAccess, requirePermission('payments.read')] }, async () => {
    return { success: true, data: await listManualPending() };
  });

  app.get('/admin/payments/reconciliation', { preHandler: [requireFinancialAccess, requirePermission('payments.read')] }, async (request) => {
    const query = z.object({ staleMinutes: z.coerce.number().int().min(1).max(10080).default(10) }).parse(request.query);
    return { success: true, data: await getPaymentReconciliationReport(query.staleMinutes) };
  });

  app.post('/admin/payments/reconciliation/run', { preHandler: [requireFinancialAccess, requirePermission('payments.manage')] }, async (request) => {
    const body = z.object({ staleMinutes: z.coerce.number().int().min(1).max(10080).default(10) }).parse(request.body ?? {});
    return { success: true, data: await runMpesaReconciliation(body.staleMinutes) };
  });

  app.post('/admin/payments/:paymentId/verify', { preHandler: [requireFinancialAccess, requirePermission('payments.manage')] }, async (request) => {
    const { paymentId } = request.params as { paymentId: string };
    const { note } = z.object({ note: z.string().max(500).optional() }).parse(request.body ?? {});
    const actorId = (request as FastifyRequest & { user?: { id: string } }).user?.id;
    if (!actorId) throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
    return { success: true, data: await verifyManualPayment(paymentId, actorId, note) };
  });

  app.post('/admin/payments/:paymentId/reject', { preHandler: [requireFinancialAccess, requirePermission('payments.manage')] }, async (request) => {
    const { paymentId } = request.params as { paymentId: string };
    const { reason } = z.object({ reason: z.string().min(1).max(500) }).parse(request.body);
    const actorId = (request as FastifyRequest & { user?: { id: string } }).user?.id;
    if (!actorId) throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
    return { success: true, data: await rejectManualPayment(paymentId, actorId, reason) };
  });
}
