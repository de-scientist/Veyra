import Link from 'next/link';
import type { Metadata } from 'next';
import type { Route } from 'next';

import { BUYING_GUIDES } from '../../lib/guides';
import { toJsonLd } from '../../lib/json-ld';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Buying & Shopping Guides',
  description:
    'Practical guides for Kenyan shoppers at JB Mercantile: shoe sizing and care, everyday clothing fit, and shopping online with M-Pesa in KES.',
  path: '/guides',
});

export default function GuidesIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Buying Guides', path: '/guides' },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    name: 'JB Mercantile Buying & Shopping Guides',
    description:
      'Practical guides for Kenyan shoppers covering footwear sizing, clothing care, and M-Pesa online checkout.',
    path: '/guides',
  });

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(webPageJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Buying Guides</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Customer Guides</p>
            <h1>Buying &amp; Shopping Guides</h1>
            <p className="lead-copy">
              Clear, practical answers to help you choose the right clothing and footwear, understand care basics, and
              shop conveniently in Kenya with M-Pesa.
            </p>
          </div>
        </header>

        <div className="info-stack">
          {BUYING_GUIDES.map((guide) => (
            <section key={guide.slug} className="info-card" aria-labelledby={`guide-${guide.slug}`}>
              <p className="eyebrow">{guide.eyebrow}</p>
              <h2 id={`guide-${guide.slug}`}>
                <Link href={`/guides/${guide.slug}` as Route} className="text-link">
                  {guide.title}
                </Link>
              </h2>
              <p>{guide.directAnswer}</p>
              <div className="cta-row" style={{ marginTop: '0.85rem' }}>
                <Link href={`/guides/${guide.slug}` as Route} className="button button--small">
                  Read guide
                </Link>
                <Link href={guide.departmentHref as Route} className="button button--secondary button--small">
                  {guide.departmentLabel}
                </Link>
              </div>
            </section>
          ))}
        </div>

        <section className="info-card" aria-labelledby="guides-more">
          <h2 id="guides-more">Need Quick Policy or Support Answers?</h2>
          <p>
            Visit our <Link href="/faq" className="text-link">Frequently Asked Questions</Link>,{' '}
            <Link href="/shipping-policy" className="text-link">Shipping &amp; Delivery Policy</Link>,{' '}
            <Link href="/returns-policy" className="text-link">Returns &amp; Refunds Policy</Link>, or{' '}
            <Link href="/contact" className="text-link">Contact Us</Link>.
          </p>
        </section>
      </article>
    </main>
  );
}
