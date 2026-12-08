'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import {
  CONSENT_EVENT,
  openConsentPreferences,
  readConsentState,
  writeConsentState,
  type ConsentState,
} from '../lib/consent';

export function ConsentBanner() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [consent, setConsent] = useState<ConsentState | null>(null);

  useEffect(() => {
    setMounted(true);
    const current = readConsentState();
    setConsent(current);
    setVisible(!current.decided);

    const onOpen = () => {
      setConsent(readConsentState());
      setVisible(true);
    };
    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<ConsentState>).detail;
      if (detail) setConsent(detail);
    };

    window.addEventListener('jb:open-consent-preferences', onOpen);
    window.addEventListener(CONSENT_EVENT, onUpdated);
    return () => {
      window.removeEventListener('jb:open-consent-preferences', onOpen);
      window.removeEventListener(CONSENT_EVENT, onUpdated);
    };
  }, []);

  if (!mounted || !visible) return null;

  function choose(analytics: boolean) {
    const next = writeConsentState(analytics);
    setConsent(next);
    setVisible(false);
  }

  return (
    <aside
      className="consent-banner"
      role="region"
      aria-label="Privacy and cookie preferences"
    >
      <div className="consent-banner__inner">
        <div className="consent-banner__copy">
          <p className="consent-banner__title">Privacy &amp; Analytics Preferences</p>
          <p className="consent-banner__text">
            Essential storage keeps your cart, account session, and M-Pesa checkout working. With your permission,
            optional storefront analytics helps us measure page performance and shopping flow without collecting phone
            numbers, emails, or payment credentials.{' '}
            <Link href="/privacy-policy" className="text-link">
              Privacy Policy
            </Link>
          </p>
          {consent?.decided ? (
            <p className="consent-banner__status">
              Current choice: {consent.analytics ? 'Analytics enabled' : 'Essential only'}.
            </p>
          ) : null}
        </div>
        <div className="consent-banner__actions">
          <button
            type="button"
            className="button button--secondary button--small"
            onClick={() => choose(false)}
          >
            Essential Only
          </button>
          <button
            type="button"
            className="button button--small"
            onClick={() => choose(true)}
          >
            Accept Analytics
          </button>
        </div>
      </div>
    </aside>
  );
}

export function PrivacyPreferencesButton() {
  return (
    <button
      type="button"
      className="text-link site-footer__pref-btn"
      onClick={() => openConsentPreferences()}
    >
      Privacy preferences
    </button>
  );
}
