import Link from 'next/link';
import type { Metadata } from 'next';

import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../../lib/business-contact';
import { toJsonLd } from '../../lib/json-ld';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Returns & Refunds Policy',
  description:
    'How to request a return, exchange, or refund on JB Mercantile orders in Kenya and how our support team processes approved returns.',
  path: '/returns-policy',
});

export default function ReturnsPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Returns & Refunds Policy', path: '/returns-policy' },
  ]);

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Returns &amp; Refunds Policy</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Store Policy</p>
            <h1>Returns &amp; Refunds Policy</h1>
            <p className="lead-copy">
              Need to return an item or report a damaged or incorrect order? Submit a return request directly from your
              JB Mercantile account or contact our support line.
            </p>
          </div>
        </header>

        <section className="info-card" aria-labelledby="returns-how">
          <h2 id="returns-how">How to Request a Return</h2>
          <ol className="info-list info-list--ordered">
            <li>Sign in to your JB Mercantile account and open <Link href="/account/orders" className="text-link">My Orders</Link> (or go to <Link href="/returns" className="text-link">Returns &amp; Exchanges</Link>).</li>
            <li>Select the order and item you wish to return and provide the reason for your request.</li>
            <li>Our team reviews your request and confirms return instructions and inspection status in your account.</li>
          </ol>
        </section>

        <section className="info-card" aria-labelledby="returns-refunds">
          <h2 id="returns-refunds">Refund Processing</h2>
          <p>
            Once a returned item is received and approved, any applicable refund is recorded against your original
            payment in Kenyan Shillings (KES) and reflected in{' '}
            <Link href="/account/refunds" className="text-link">My Account &gt; Refunds</Link>.
          </p>
        </section>

        <section className="info-card" aria-labelledby="returns-help">
          <h2 id="returns-help">Damaged or Incorrect Orders</h2>
          <p>
            If your order arrives damaged, incomplete, or incorrect, please call JB Mercantile on{' '}
            <a href={JB_CONTACT_PHONE_TEL} className="text-link">{JB_CONTACT_PHONE_DISPLAY}</a> with your order number
            so our team can assist promptly.
          </p>
        </section>
      </article>
    </main>
  );
}
