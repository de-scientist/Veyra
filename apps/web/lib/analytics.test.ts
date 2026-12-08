import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  ANALYTICS_EVENTS,
  resetTrackedPurchasesForTests,
  sanitizePayload,
  setAnalyticsAdapter,
  trackAddPaymentInfo,
  trackAddToCart,
  trackBeginCheckout,
  trackPaymentFailed,
  trackPaymentInitiated,
  trackPurchase,
  trackRemoveFromCart,
  trackSearch,
  trackViewCart,
  trackViewItem,
} from './analytics';
import { CONSENT_STORAGE_KEY, readConsentState, writeConsentState } from './consent';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe('privacy-conscious analytics & conversion tracking', () => {
  let memoryStorage: ReturnType<typeof createMemoryStorage>;
  let recorded: Array<{ event: string; payload: Record<string, unknown> }>;

  beforeEach(() => {
    memoryStorage = createMemoryStorage();
    recorded = [];
    resetTrackedPurchasesForTests();

    vi.stubGlobal('window', {
      localStorage: memoryStorage,
      sessionStorage: memoryStorage,
      dispatchEvent: vi.fn(),
      CustomEvent: class CustomEvent {
        type: string;
        detail: unknown;
        constructor(type: string, init?: { detail?: unknown }) {
          this.type = type;
          this.detail = init?.detail;
        }
      },
    });

    setAnalyticsAdapter({
      name: 'test-adapter',
      track: (event, payload) => {
        recorded.push({ event, payload });
      },
    });
  });

  afterEach(() => {
    setAnalyticsAdapter(null);
    vi.unstubAllGlobals();
  });

  it('defaults consent to denied and emits zero events when consent is absent or denied', () => {
    expect(readConsentState(memoryStorage).analytics).toBe(false);
    expect(readConsentState(memoryStorage).decided).toBe(false);

    expect(trackViewItem({ itemId: 'p1', itemName: 'Leather Loafers', priceKes: 4500 })).toBe(false);
    expect(trackAddToCart({ itemId: 'p1', itemName: 'Leather Loafers', priceKes: 4500 })).toBe(false);
    expect(
      trackPurchase({
        orderNumber: 'ORD-1001',
        paymentStatus: 'PAID',
        totalKes: 4500,
        items: [{ itemId: 'p1', itemName: 'Leather Loafers', priceKes: 4500 }],
      }),
    ).toBe(false);

    writeConsentState(false, memoryStorage);
    expect(readConsentState(memoryStorage).analytics).toBe(false);
    expect(readConsentState(memoryStorage).decided).toBe(true);
    expect(recorded).toHaveLength(0);
  });

  it('tracks full ecommerce funnel when analytics consent is granted and respects preference changes', () => {
    writeConsentState(true, memoryStorage);
    expect(readConsentState(memoryStorage).analytics).toBe(true);
    expect(JSON.parse(memoryStorage.getItem(CONSENT_STORAGE_KEY) ?? '{}').analytics).toBe(true);

    expect(
      trackViewItem({
        itemId: 'p1',
        itemName: 'Classic Loafers',
        category: 'Footwear',
        variant: '42 / Black',
        priceKes: 4500,
        source: 'backend',
      }),
    ).toBe(true);
    expect(
      trackAddToCart({
        itemId: 'p1',
        itemName: 'Classic Loafers',
        priceKes: 4500,
        quantity: 2,
        source: 'backend',
      }),
    ).toBe(true);
    expect(
      trackViewCart([{ itemId: 'p1', itemName: 'Classic Loafers', priceKes: 4500, quantity: 2 }], 9000),
    ).toBe(true);
    expect(
      trackRemoveFromCart({ itemId: 'p1', itemName: 'Classic Loafers', priceKes: 4500, quantity: 1 }),
    ).toBe(true);
    expect(
      trackBeginCheckout([{ itemId: 'p1', itemName: 'Classic Loafers', priceKes: 4500, quantity: 1 }], 4500),
    ).toBe(true);
    expect(trackAddPaymentInfo('mpesa_stk', 4500)).toBe(true);
    expect(trackPaymentInitiated('ORD-1001', 'mpesa_stk', 4500)).toBe(true);
    expect(trackPaymentFailed('ORD-1001', 'mpesa_stk', 'cancelled')).toBe(true);

    expect(recorded.map((r) => r.event)).toEqual([
      ANALYTICS_EVENTS.VIEW_ITEM,
      ANALYTICS_EVENTS.ADD_TO_CART,
      ANALYTICS_EVENTS.VIEW_CART,
      ANALYTICS_EVENTS.REMOVE_FROM_CART,
      ANALYTICS_EVENTS.BEGIN_CHECKOUT,
      ANALYTICS_EVENTS.ADD_PAYMENT_INFO,
      ANALYTICS_EVENTS.PAYMENT_INITIATED,
      ANALYTICS_EVENTS.PAYMENT_FAILED,
    ]);

    // Revoking consent stops further tracking immediately
    writeConsentState(false, memoryStorage);
    expect(trackSearch('sneakers')).toBe(false);
    expect(recorded).toHaveLength(8);
  });

  it('enforces server-authoritative purchase integrity and deduplicates repeat confirmation loads', () => {
    writeConsentState(true, memoryStorage);

    // Pending, failed, unpaid, and refunded orders must NEVER record purchase
    for (const status of ['UNPAID', 'PENDING', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED']) {
      expect(
        trackPurchase({
          orderNumber: 'ORD-2001',
          paymentStatus: status,
          totalKes: 3500,
          items: [{ itemId: 'p1', itemName: 'Kettle', priceKes: 3500 }],
        }),
      ).toBe(false);
    }
    expect(recorded).toHaveLength(0);

    // Verified PAID order records exactly once
    expect(
      trackPurchase({
        orderNumber: 'ORD-2001',
        paymentStatus: 'PAID',
        totalKes: 3800,
        shippingKes: 300,
        paymentMethod: 'mpesa_stk',
        items: [{ itemId: 'p1', itemName: 'Kettle', priceKes: 3500, quantity: 1, source: 'backend' }],
      }),
    ).toBe(true);
    expect(recorded).toHaveLength(1);
    expect(recorded[0].event).toBe(ANALYTICS_EVENTS.PURCHASE);
    expect(recorded[0].payload.transaction_id).toBe('ORD-2001');
    expect(recorded[0].payload.value).toBe(3800);
    expect(recorded[0].payload.currency).toBe('KES');

    // Repeated success-page load / polling tick must not duplicate purchase
    expect(
      trackPurchase({
        orderNumber: 'ORD-2001',
        paymentStatus: 'PAID',
        totalKes: 3800,
        items: [{ itemId: 'p1', itemName: 'Kettle', priceKes: 3500, quantity: 1, source: 'backend' }],
      }),
    ).toBe(false);
    expect(recorded).toHaveLength(1);
  });

  it('blocks fallback preview items from cart, checkout, and purchase revenue events', () => {
    writeConsentState(true, memoryStorage);

    // view_item for fallback preview strips price and marks is_preview: true
    expect(
      trackViewItem({
        itemId: 'fb-1',
        itemName: 'Preview Sneaker',
        priceKes: 4900,
        source: 'fallback',
      }),
    ).toBe(true);
    expect(recorded[0].payload.is_preview).toBe(true);
    expect(recorded[0].payload.value).toBeUndefined();

    // Cart, checkout, and purchase are blocked for fallback items
    expect(
      trackAddToCart({ itemId: 'fb-1', itemName: 'Preview Sneaker', priceKes: 4900, source: 'fallback' }),
    ).toBe(false);
    expect(
      trackBeginCheckout([{ itemId: 'fb-1', itemName: 'Preview Sneaker', priceKes: 4900, source: 'fallback' }], 4900),
    ).toBe(false);
    expect(
      trackPurchase({
        orderNumber: 'ORD-FAKE',
        paymentStatus: 'PAID',
        totalKes: 4900,
        items: [{ itemId: 'fb-1', itemName: 'Preview Sneaker', priceKes: 4900, source: 'fallback' }],
      }),
    ).toBe(false);
    expect(recorded).toHaveLength(1);
  });

  it('strips sensitive PII keys and redacts emails/phones in search terms', () => {
    writeConsentState(true, memoryStorage);

    const sanitized = sanitizePayload({
      email: 'customer@example.com',
      phone: '+254751627215',
      customerPhone: '0712345678',
      confirmationToken: 'secret-token',
      search_term: 'Call 0712345678 or test@example.com for shoes',
    });

    expect(sanitized.email).toBeUndefined();
    expect(sanitized.phone).toBeUndefined();
    expect(sanitized.customerPhone).toBeUndefined();
    expect(sanitized.confirmationToken).toBeUndefined();
    expect(sanitized.search_term).toBe('Call [redacted-phone] or [redacted-email] for shoes');

    trackSearch('0712345678 sneakers');
    expect(recorded[0].payload.search_term).toBe('[redacted-phone] sneakers');
  });

  it('fails safely when analytics provider throws', () => {
    writeConsentState(true, memoryStorage);
    setAnalyticsAdapter({
      name: 'broken-adapter',
      track: () => {
        throw new Error('Provider unreachable');
      },
    });

    expect(() =>
      trackPurchase({
        orderNumber: 'ORD-SAFE',
        paymentStatus: 'PAID',
        totalKes: 1500,
        items: [{ itemId: 'p2', itemName: 'Mug', priceKes: 1500 }],
      }),
    ).not.toThrow();
  });
});
