'use client';

/**
 * Privacy & analytics consent state for JB Mercantile.
 *
 * - Essential cookies/storage (session, cart, checkout) are always active
 *   and never depend on analytics consent.
 * - Analytics consent defaults to `false` (opt-in, never preselected).
 * - Users can inspect and change their choice at any time.
 */

export const CONSENT_STORAGE_KEY = 'jb:privacy-consent';
export const CONSENT_EVENT = 'jb:consent-updated';
export const CONSENT_VERSION = 1;

export type ConsentState = {
  version: number;
  essential: true;
  analytics: boolean;
  decided: boolean;
  updatedAt: string | null;
};

const DEFAULT_CONSENT: ConsentState = {
  version: CONSENT_VERSION,
  essential: true,
  analytics: false,
  decided: false,
  updatedAt: null,
};

export function readConsentState(storage?: Pick<Storage, 'getItem'> | null): ConsentState {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return DEFAULT_CONSENT;
  try {
    const raw = store.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.analytics !== 'boolean') return DEFAULT_CONSENT;
    return {
      version: typeof parsed.version === 'number' ? parsed.version : CONSENT_VERSION,
      essential: true,
      analytics: parsed.analytics,
      decided: Boolean(parsed.decided),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

export function writeConsentState(
  analytics: boolean,
  storage?: Pick<Storage, 'setItem'> | null,
): ConsentState {
  const next: ConsentState = {
    version: CONSENT_VERSION,
    essential: true,
    analytics,
    decided: true,
    updatedAt: new Date().toISOString(),
  };
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (store) {
    try {
      store.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota or privacy mode: keep in-memory state working.
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: next }));
  }
  return next;
}

export function hasAnalyticsConsent(storage?: Pick<Storage, 'getItem'> | null): boolean {
  return readConsentState(storage).analytics === true;
}

export function openConsentPreferences() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jb:open-consent-preferences'));
  }
}
