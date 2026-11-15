import { describe, expect, it } from 'vitest';

import { buildPaymentCorrelationKey, formatMpesaTimestamp } from './mpesa.js';

 describe('payment provider boundaries', () => {
  it('creates a deterministic opaque correlation key', () => {
    const first = buildPaymentCorrelationKey('order-1', 'attempt-1');
    expect(first).toBe(buildPaymentCorrelationKey('order-1', 'attempt-1'));
    expect(first).not.toContain('order-1');
    expect(first).not.toContain('attempt-1');
  });

  it('separates different order and attempt combinations', () => {
    expect(buildPaymentCorrelationKey('order-1', 'attempt-1')).not.toBe(buildPaymentCorrelationKey('order-2', 'attempt-1'));
    expect(buildPaymentCorrelationKey('order-1', 'attempt-1')).not.toBe(buildPaymentCorrelationKey('order-1', 'attempt-2'));
  });

  it('formats Daraja timestamp in East Africa Time (UTC+3)', () => {
    const utcDate = new Date('2026-11-15T22:30:05.000Z');
    // 22:30:05 UTC is 01:30:05 EAT on 2026-11-16
    expect(formatMpesaTimestamp(utcDate)).toBe('20261116013005');
  });
});
