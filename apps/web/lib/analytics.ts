/**
 * Privacy-conscious, provider-agnostic analytics and ecommerce conversion
 * tracking for JB Mercantile.
 *
 * Guarantees:
 * 1. Consent-gated: dispatches nothing when analytics consent is absent.
 * 2. Provider-safe: supports `'none' | 'plausible' | 'ga4'` via
 *    `NEXT_PUBLIC_ANALYTICS_PROVIDER`; defaults to `'none'` when unconfigured.
 * 3. PII-free: strips phone numbers, emails, addresses, tokens, and secrets.
 * 4. Catalogue-accurate: fallback preview items (`source === 'fallback'`) never
 *    emit cart, checkout, or purchase revenue events.
 * 5. Server-authoritative purchase integrity: `trackPurchase` only accepts
 *    backend-verified `PAID` orders and deduplicates per `orderNumber`.
 * 6. Fail-safe: analytics errors are swallowed and never block checkout/payment.
 */

import { hasAnalyticsConsent } from './consent';

export const CURRENCY = 'KES' as const;
export const TRACKED_PURCHASES_KEY = 'jb:tracked-purchases';

export const ANALYTICS_EVENTS = {
  PAGE_VIEW: 'page_view',
  VIEW_ITEM: 'view_item',
  VIEW_ITEM_LIST: 'view_item_list',
  SELECT_ITEM: 'select_item',
  ADD_TO_CART: 'add_to_cart',
  REMOVE_FROM_CART: 'remove_from_cart',
  VIEW_CART: 'view_cart',
  BEGIN_CHECKOUT: 'begin_checkout',
  ADD_PAYMENT_INFO: 'add_payment_info',
  PAYMENT_INITIATED: 'payment_initiated',
  PAYMENT_FAILED: 'payment_failed',
  PURCHASE: 'purchase',
  SEARCH: 'search',
  CONTACT: 'contact',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export type AnalyticsItemInput = {
  itemId: string;
  itemName: string;
  category?: string;
  variant?: string;
  priceKes?: number | null;
  quantity?: number;
  source?: 'backend' | 'fallback';
};

export type PurchaseTrackingInput = {
  orderNumber: string;
  paymentStatus: string;
  totalKes: number;
  shippingKes?: number;
  discountKes?: number;
  paymentMethod?: 'mpesa_stk' | 'mpesa_manual';
  items: AnalyticsItemInput[];
};

export type AnalyticsAdapter = {
  name: string;
  track: (event: AnalyticsEventName, payload: Record<string, unknown>) => void;
};

const SENSITIVE_KEYS = new Set([
  'email',
  'phone',
  'customeremail',
  'customerphone',
  'customername',
  'address',
  'line1',
  'line2',
  'token',
  'confirmationtoken',
  'secret',
  'password',
  'pin',
  'cookie',
  'authorization',
  'mpesareceipt',
  'receipt',
]);

function scrubTextForPii(value: string): string {
  return value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/(?:\+?254|0)[17]\d{8}\b/g, '[redacted-phone]')
    .slice(0, 120);
}

export function sanitizePayload(raw: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) continue;
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      clean[key] = value.map((entry) =>
        entry && typeof entry === 'object' ? sanitizePayload(entry as Record<string, unknown>) : entry,
      );
    } else if (value && typeof value === 'object') {
      clean[key] = sanitizePayload(value as Record<string, unknown>);
    } else if (typeof value === 'string') {
      clean[key] = scrubTextForPii(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

function serializeItem(item: AnalyticsItemInput, allowPrice: boolean) {
  const isFallback = item.source === 'fallback';
  return {
    item_id: item.itemId,
    item_name: item.itemName,
    ...(item.category ? { item_category: item.category } : {}),
    ...(item.variant ? { item_variant: item.variant } : {}),
    ...(allowPrice && !isFallback && typeof item.priceKes === 'number' && Number.isFinite(item.priceKes)
      ? { price: item.priceKes }
      : {}),
    quantity: Math.max(1, Math.floor(item.quantity ?? 1)),
    catalog_source: isFallback ? 'preview' : 'backend',
  };
}

let customAdapter: AnalyticsAdapter | null = null;
const sessionTrackedPurchases = new Set<string>();

export function setAnalyticsAdapter(adapter: AnalyticsAdapter | null) {
  customAdapter = adapter;
}

export function resetTrackedPurchasesForTests() {
  sessionTrackedPurchases.clear();
}

function getRecordedPurchaseSet(): Set<string> {
  if (typeof window === 'undefined') return sessionTrackedPurchases;
  try {
    const raw = window.sessionStorage.getItem(TRACKED_PURCHASES_KEY);
    if (raw) {
      const list = JSON.parse(raw) as unknown;
      if (Array.isArray(list)) {
        for (const id of list) {
          if (typeof id === 'string') sessionTrackedPurchases.add(id);
        }
      }
    }
  } catch {
    // Ignore storage errors.
  }
  return sessionTrackedPurchases;
}

function markPurchaseRecorded(orderNumber: string) {
  sessionTrackedPurchases.add(orderNumber);
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      TRACKED_PURCHASES_KEY,
      JSON.stringify([...sessionTrackedPurchases]),
    );
  } catch {
    // Ignore storage errors.
  }
}

function dispatchToProvider(event: AnalyticsEventName, payload: Record<string, unknown>): boolean {
  if (!hasAnalyticsConsent()) return false;
  const safePayload = sanitizePayload(payload);

  try {
    if (customAdapter) {
      customAdapter.track(event, safePayload);
      return true;
    }

    if (typeof window === 'undefined') return false;
    const provider = process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER?.trim().toLowerCase() ?? 'none';
    if (provider === 'none') return false;

    if (provider === 'ga4') {
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === 'function') {
        gtag('event', event, safePayload);
        return true;
      }
    }

    if (provider === 'plausible') {
      const plausible = (
        window as unknown as { plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void }
      ).plausible;
      if (typeof plausible === 'function') {
        plausible(event, { props: safePayload });
        return true;
      }
    }
  } catch {
    // Analytics failures must never disrupt storefront or checkout flows.
  }
  return false;
}

export function trackPageView(path: string, title?: string): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.PAGE_VIEW, {
    page_path: path,
    ...(title ? { page_title: title } : {}),
  });
}

export function trackViewItem(item: AnalyticsItemInput): boolean {
  const serialized = serializeItem(item, true);
  return dispatchToProvider(ANALYTICS_EVENTS.VIEW_ITEM, {
    currency: CURRENCY,
    ...(typeof serialized.price === 'number' ? { value: serialized.price } : {}),
    is_preview: item.source === 'fallback',
    items: [serialized],
  });
}

export function trackViewItemList(listName: string, items: AnalyticsItemInput[]): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.VIEW_ITEM_LIST, {
    item_list_name: listName,
    items: items.slice(0, 20).map((item) => serializeItem(item, true)),
  });
}

export function trackSelectItem(listName: string, item: AnalyticsItemInput): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.SELECT_ITEM, {
    item_list_name: listName,
    items: [serializeItem(item, true)],
  });
}

export function trackAddToCart(item: AnalyticsItemInput): boolean {
  if (item.source === 'fallback') return false;
  const serialized = serializeItem(item, true);
  const value =
    typeof serialized.price === 'number' ? serialized.price * serialized.quantity : undefined;
  return dispatchToProvider(ANALYTICS_EVENTS.ADD_TO_CART, {
    currency: CURRENCY,
    ...(value !== undefined ? { value } : {}),
    items: [serialized],
  });
}

export function trackRemoveFromCart(item: AnalyticsItemInput): boolean {
  if (item.source === 'fallback') return false;
  const serialized = serializeItem(item, true);
  const value =
    typeof serialized.price === 'number' ? serialized.price * serialized.quantity : undefined;
  return dispatchToProvider(ANALYTICS_EVENTS.REMOVE_FROM_CART, {
    currency: CURRENCY,
    ...(value !== undefined ? { value } : {}),
    items: [serialized],
  });
}

export function trackViewCart(items: AnalyticsItemInput[], totalKes: number): boolean {
  const backendItems = items.filter((item) => item.source !== 'fallback');
  if (backendItems.length === 0) return false;
  return dispatchToProvider(ANALYTICS_EVENTS.VIEW_CART, {
    currency: CURRENCY,
    value: totalKes,
    items: backendItems.map((item) => serializeItem(item, true)),
  });
}

export function trackBeginCheckout(items: AnalyticsItemInput[], totalKes: number): boolean {
  const backendItems = items.filter((item) => item.source !== 'fallback');
  if (backendItems.length === 0) return false;
  return dispatchToProvider(ANALYTICS_EVENTS.BEGIN_CHECKOUT, {
    currency: CURRENCY,
    value: totalKes,
    items: backendItems.map((item) => serializeItem(item, true)),
  });
}

export function trackAddPaymentInfo(
  paymentMethod: 'mpesa_stk' | 'mpesa_manual',
  totalKes: number,
): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.ADD_PAYMENT_INFO, {
    currency: CURRENCY,
    value: totalKes,
    payment_type: paymentMethod,
  });
}

export function trackPaymentInitiated(
  orderNumber: string,
  paymentMethod: 'mpesa_stk' | 'mpesa_manual',
  totalKes: number,
): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.PAYMENT_INITIATED, {
    transaction_id: orderNumber,
    currency: CURRENCY,
    value: totalKes,
    payment_type: paymentMethod,
  });
}

export function trackPaymentFailed(
  orderNumber: string,
  paymentMethod: 'mpesa_stk' | 'mpesa_manual',
  reasonCategory = 'payment_not_completed',
): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.PAYMENT_FAILED, {
    transaction_id: orderNumber,
    payment_type: paymentMethod,
    reason_category: reasonCategory,
  });
}

/**
 * Record a verified purchase conversion.
 *
 * Strictly enforces:
 * - `paymentStatus === 'PAID'` (authoritative backend status only)
 * - Positive `totalKes`
 * - Non-empty `orderNumber`
 * - Deduplication per `orderNumber` (refresh / polling / repeat visit safe)
 * - Excludes fallback preview items
 */
export function trackPurchase(input: PurchaseTrackingInput): boolean {
  if (input.paymentStatus !== 'PAID') return false;
  if (!input.orderNumber || !Number.isFinite(input.totalKes) || input.totalKes <= 0) return false;

  const backendItems = input.items.filter((item) => item.source !== 'fallback');
  if (backendItems.length === 0) return false;

  const recorded = getRecordedPurchaseSet();
  if (recorded.has(input.orderNumber)) return false;

  const dispatched = dispatchToProvider(ANALYTICS_EVENTS.PURCHASE, {
    transaction_id: input.orderNumber,
    currency: CURRENCY,
    value: input.totalKes,
    ...(typeof input.shippingKes === 'number' ? { shipping: input.shippingKes } : {}),
    ...(typeof input.discountKes === 'number' && input.discountKes > 0
      ? { discount: input.discountKes }
      : {}),
    ...(input.paymentMethod ? { payment_type: input.paymentMethod } : {}),
    items: backendItems.map((item) => serializeItem(item, true)),
  });

  if (dispatched) {
    markPurchaseRecorded(input.orderNumber);
  }
  return dispatched;
}

export function trackSearch(query: string, resultCount?: number): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;
  return dispatchToProvider(ANALYTICS_EVENTS.SEARCH, {
    search_term: trimmed,
    ...(typeof resultCount === 'number' ? { result_count: resultCount } : {}),
  });
}

export function trackContact(channel: 'phone' | 'email' | 'form'): boolean {
  return dispatchToProvider(ANALYTICS_EVENTS.CONTACT, {
    contact_channel: channel,
  });
}
