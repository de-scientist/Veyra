import Link from 'next/link';
import type { Metadata } from 'next';

import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../../lib/business-contact';
import { toJsonLd } from '../../lib/json-ld';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions',
  description:
    'Terms and conditions for browsing, placing orders, and completing M-Pesa payments on JB Mercantile in Kenya.',
  path: '/terms-and-conditions',
});

export default function TermsAndConditionsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Terms & Conditions', path: '/terms-and-conditions' },
  ]);

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Terms &amp; Conditions</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Store Policy</p>
            <h1>Terms &amp; Conditions</h1>
            <p className="lead-copy">
              These terms outline how product availability, pricing in Kenyan Shillings (KES), checkout, and M-Pesa
              payments operate on JB Mercantile.
            </p>
          </div>
        </header>

        <section className="info-card" aria-labelledby="terms-pricing">
          <h2 id="terms-pricing">Pricing &amp; Availability</h2>
          <p>
            All prices are listed in Kenyan Shillings (KES). Adding an item to your shopping cart does not reserve
            stock; inventory and final totals (including delivery fees) are verified on our backend during checkout.
          </p>
        </section>

        <section className="info-card" aria-labelledby="terms-payments">
          <h2 id="terms-payments">Orders &amp; M-Pesa Payments</h2>
          <p>
            An order is confirmed as paid only after verified M-Pesa payment confirmation is received by JB Mercantile.
            Unpaid or cancelled payment attempts do not confirm an order.
          </p>
        </section>

        <section className="info-card" aria-labelledby="terms-policies">
          <h2 id="terms-policies">Delivery, Returns &amp; Support</h2>
          <p>
            Delivery arrangements and return handling are governed by our{' '}
            <Link href="/shipping-policy" className="text-link">Shipping &amp; Delivery Policy</Link> and{' '}
            <Link href="/returns-policy" className="text-link">Returns &amp; Refunds Policy</Link>. For assistance,
            contact JB Mercantile on{' '}
            <a href={JB_CONTACT_PHONE_TEL} className="text-link">{JB_CONTACT_PHONE_DISPLAY}</a>.
          </p>
        </section>
      </article>
    </main>
  );
}
