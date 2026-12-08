import Link from 'next/link';
import type { Metadata } from 'next';

import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../../lib/business-contact';
import { toJsonLd } from '../../lib/json-ld';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description:
    'How JB Mercantile collects, uses, and protects your account, delivery, and M-Pesa payment information when you shop online in Kenya.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Privacy Policy', path: '/privacy-policy' },
  ]);

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Privacy Policy</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Store Policy</p>
            <h1>Privacy Policy</h1>
            <p className="lead-copy">
              JB Mercantile respects your privacy and collects only the information needed to process your orders,
              deliver your purchases, and support your account.
            </p>
          </div>
        </header>

        <section className="info-card" aria-labelledby="privacy-collected">
          <h2 id="privacy-collected">Information We Collect</h2>
          <ul className="info-list">
            <li><strong>Account details:</strong> Name, email address, and optional phone number when you register.</li>
            <li><strong>Delivery information:</strong> Shipping addresses, delivery method, and contact details needed to fulfil orders.</li>
            <li><strong>Payment references:</strong> M-Pesa phone numbers and transaction confirmation references required to verify payment. JB Mercantile never asks for or stores your M-Pesa PIN.</li>
          </ul>
        </section>

        <section className="info-card" aria-labelledby="privacy-security">
          <h2 id="privacy-security">Security &amp; Session Handling</h2>
          <p>
            Account sessions use secure HTTP-only cookies and CSRF protection. Passwords are stored using one-way
            cryptographic hashing, and sensitive credentials are never exposed in public pages or application logs.
          </p>
        </section>

        <section className="info-card" aria-labelledby="privacy-analytics">
          <h2 id="privacy-analytics">Cookies, Storage &amp; Optional Analytics</h2>
          <ul className="info-list">
            <li>
              <strong>Essential storage &amp; cookies:</strong> Required to keep your shopping cart, login session, and
              M-Pesa checkout working. These cannot be disabled while using storefront accounts or checkout.
            </li>
            <li>
              <strong>Optional storefront analytics:</strong> Off by default. If you choose &ldquo;Accept Analytics&rdquo;,
              JB Mercantile may measure aggregated page views and shopping funnel steps (such as product views, cart
              updates, and verified order completions) in Kenyan Shillings (KES) without sending your email address,
              phone number, street address, or M-Pesa credentials.
            </li>
            <li>
              <strong>Your choice:</strong> You can accept or decline optional analytics and update your preference at any
              time using the &ldquo;Privacy preferences&rdquo; link in the footer.
            </li>
          </ul>
        </section>

        <section className="info-card" aria-labelledby="privacy-contact">
          <h2 id="privacy-contact">Questions About Your Data</h2>
          <p>
            You can update your profile and saved addresses anytime in{' '}
            <Link href="/account/profile" className="text-link">My Account</Link>. For privacy questions, contact JB
            Mercantile on{' '}
            <a href={JB_CONTACT_PHONE_TEL} className="text-link">{JB_CONTACT_PHONE_DISPLAY}</a>.
          </p>
        </section>
      </article>
    </main>
  );
}
