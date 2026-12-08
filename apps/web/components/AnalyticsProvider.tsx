'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { trackPageView } from '../lib/analytics';
import { CONSENT_EVENT, hasAnalyticsConsent, type ConsentState } from '../lib/consent';

const provider = process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER?.trim().toLowerCase() ?? 'none';
const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim() ?? '';
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';

/**
 * Consent-gated analytics script loader and SPA pageview tracker.
 *
 * Never initializes any third-party script unless:
 * 1. `NEXT_PUBLIC_ANALYTICS_PROVIDER` is explicitly configured (`plausible` or `ga4`), AND
 * 2. The user has explicitly granted analytics consent.
 */
export function AnalyticsProvider() {
  const pathname = usePathname();
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(hasAnalyticsConsent());
    const onConsent = (event: Event) => {
      const detail = (event as CustomEvent<ConsentState>).detail;
      setConsented(Boolean(detail?.analytics));
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  useEffect(() => {
    if (!consented || !pathname) return;
    trackPageView(pathname, typeof document !== 'undefined' ? document.title : undefined);
  }, [consented, pathname]);

  if (!consented) return null;

  if (provider === 'plausible' && plausibleDomain) {
    return (
      <Script
        src="https://plausible.io/js/script.js"
        data-domain={plausibleDomain}
        strategy="afterInteractive"
      />
    );
  }

  if (provider === 'ga4' && gaMeasurementId) {
    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
          strategy="afterInteractive"
        />
        <Script id="jb-ga4-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(gaMeasurementId)},{anonymize_ip:true,send_page_view:false});`}
        </Script>
      </>
    );
  }

  return null;
}
