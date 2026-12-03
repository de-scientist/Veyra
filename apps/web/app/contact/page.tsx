import Link from 'next/link';
import type { Metadata } from 'next';

import { JBIcon } from '../../components/JBIcons';
import {
  JB_CONTACT_EMAIL,
  JB_CONTACT_EMAIL_MAILTO,
  JB_CONTACT_PHONE_DISPLAY,
  JB_CONTACT_PHONE_TEL,
  JB_CONTACT_SECONDARY_PHONES,
  JB_DELIVERY_MESSAGE,
} from '../../lib/business-contact';
import { toJsonLd } from '../../lib/json-ld';
import {
  buildBreadcrumbJsonLd,
  buildContactPageJsonLd,
  buildPageMetadata,
} from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact JB Mercantile',
  description: `Contact JB Mercantile customer support in Kenya on ${JB_CONTACT_PHONE_DISPLAY} for order enquiries, M-Pesa checkout assistance, delivery questions, and returns.`,
  path: '/contact',
});

export default function ContactPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ]);
  const contactJsonLd = buildContactPageJsonLd();

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(contactJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Contact</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Customer Support</p>
            <h1>Contact JB Mercantile</h1>
            <p className="lead-copy">
              Need help with an order, M-Pesa payment, delivery option, or return request? Reach our team directly or
              manage your orders online.
            </p>
          </div>
        </header>

        <div className="info-grid">
          <section className="info-card" aria-labelledby="contact-phone-heading">
            <p className="eyebrow">Direct Support Lines</p>
            <h2 id="contact-phone-heading">Call or Email JB Mercantile</h2>
            <p>
              Speak with JB Mercantile support in Kenya regarding product availability, order status, or payment
              assistance.
            </p>
            <div className="cta-row" style={{ marginTop: '0.85rem' }}>
              <a href={JB_CONTACT_PHONE_TEL} className="button">
                <JBIcon name="phone" size={16} />
                {JB_CONTACT_PHONE_DISPLAY}
              </a>
              <a href={JB_CONTACT_EMAIL_MAILTO} className="button button--secondary">
                <JBIcon name="mail" size={16} />
                {JB_CONTACT_EMAIL}
              </a>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <p className="eyebrow" style={{ marginBottom: '0.35rem' }}>Additional Support Numbers</p>
              <ul className="info-list">
                {JB_CONTACT_SECONDARY_PHONES.map((phone) => (
                  <li key={phone.bare}>
                    <a href={phone.tel} className="text-link">
                      {phone.display}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="info-card" aria-labelledby="contact-self-service-heading">
            <p className="eyebrow">Online Self-Service</p>
            <h2 id="contact-self-service-heading">Orders, Tracking &amp; Returns</h2>
            <p>
              Track active deliveries, review payment receipts, or submit a return request directly from your JB
              Mercantile account.
            </p>
            <ul className="info-list" style={{ marginTop: '0.75rem' }}>
              <li><Link href="/account/orders" className="text-link">Track your orders</Link></li>
              <li><Link href="/returns" className="text-link">Request a return or exchange</Link></li>
              <li><Link href="/faq" className="text-link">Read Frequently Asked Questions</Link></li>
            </ul>
          </section>
        </div>

        <section className="info-card" aria-labelledby="contact-service-area">
          <h2 id="contact-service-area">Service Area &amp; Policies</h2>
          <p>
            {JB_DELIVERY_MESSAGE}. Review our{' '}
            <Link href="/shipping-policy" className="text-link">Shipping &amp; Delivery Policy</Link>,{' '}
            <Link href="/returns-policy" className="text-link">Returns &amp; Refunds Policy</Link>,{' '}
            <Link href="/privacy-policy" className="text-link">Privacy Policy</Link>, and{' '}
            <Link href="/terms-and-conditions" className="text-link">Terms &amp; Conditions</Link> for full details.
          </p>
        </section>
      </article>
    </main>
  );
}
