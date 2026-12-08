'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../lib/business-contact';

/**
 * Storefront error boundary (Phase G): catalogue API outages on
 * shop/search/category/collection/product routes render a recoverable
 * state — retry + navigation fallback, never stack traces or internals.
 */
export default function StorefrontError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log only non-sensitive error metadata in browser console.
    if (error?.digest) {
      console.error('Storefront error boundary:', error.digest);
    }
  }, [error]);

  return (
    <main className="container page-shell">
      <div className="empty-state" role="alert">
        <p className="eyebrow">Temporary interruption</p>
        <h1>Something went wrong</h1>
        <p className="muted-copy">
          We could not complete this page request right now. Please try again, or contact JB Mercantile on{' '}
          <a href={JB_CONTACT_PHONE_TEL} className="text-link">
            {JB_CONTACT_PHONE_DISPLAY}
          </a>{' '}
          if you need help with an active order.
        </p>
        <div className="cta-row">
          <button type="button" className="button" onClick={() => reset()}>
            Try again
          </button>
          <Link href="/shop" className="button button--secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
