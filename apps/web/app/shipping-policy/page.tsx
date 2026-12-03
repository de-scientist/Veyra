import Link from 'next/link';
import type { Metadata } from 'next';

import {
  JB_CONTACT_PHONE_DISPLAY,
  JB_CONTACT_PHONE_TEL,
  JB_DELIVERY_MESSAGE,
} from '../../lib/business-contact';
import { toJsonLd } from '../../lib/json-ld';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Shipping & Delivery Policy',
  description:
    'Learn how delivery and pickup work at JB Mercantile in Kenya, how zone-based delivery fees are calculated at checkout, and how to track your order.',
  path: '/shipping-policy',
});

export default function ShippingPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shipping & Delivery Policy', path: '/shipping-policy' },
  ]);

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Shipping &amp; Delivery Policy</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Store Policy</p>
            <h1>Shipping &amp; Delivery Policy</h1>
            <p className="lead-copy">
              {JB_DELIVERY_MESSAGE}. Delivery methods, available zones, and exact fees are calculated transparently at
              checkout before you confirm your order.
            </p>
          </div>
        </header>

        <section className="info-card" aria-labelledby="shipping-options">
          <h2 id="shipping-options">Delivery Options</h2>
          <p>Depending on your location in Kenya, checkout presents the available fulfilment options for your order:</p>
          <ul className="info-list">
            <li><strong>Pickup:</strong> Collect your confirmed order once notified that it is ready.</li>
            <li><strong>Local delivery:</strong> Delivery within supported local zones.</li>
            <li><strong>Courier delivery:</strong> Dispatched across Kenya via supported courier zones.</li>
          </ul>
        </section>

        <section className="info-card" aria-labelledby="shipping-fees">
          <h2 id="shipping-fees">How Delivery Fees Are Calculated</h2>
          <p>
            Delivery charges are calculated automatically on the backend from your selected delivery method and shipping
            zone during checkout preview. You always see the complete order total in Kenyan Shillings (KES) before
            placing an order or initiating M-Pesa payment.
          </p>
        </section>

        <section className="info-card" aria-labelledby="shipping-tracking">
          <h2 id="shipping-tracking">Order Dispatch &amp; Tracking</h2>
          <p>
            Orders proceed to fulfilment after M-Pesa payment is verified. You can check your order and delivery
            tracking status at any time in{' '}
            <Link href="/account/orders" className="text-link">My Account &gt; Orders</Link>.
          </p>
          <p style={{ marginTop: '0.75rem' }}>
            For delivery enquiries or address corrections before dispatch, call JB Mercantile on{' '}
            <a href={JB_CONTACT_PHONE_TEL} className="text-link">{JB_CONTACT_PHONE_DISPLAY}</a>.
          </p>
        </section>
      </article>
    </main>
  );
}
