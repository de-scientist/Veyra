import Link from 'next/link';
import type { Metadata } from 'next';

import { TrustStrip } from '../../components/TrustStrip';
import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../../lib/business-contact';
import { departments } from '../../lib/catalog';
import { toJsonLd } from '../../lib/json-ld';
import {
  buildAboutPageJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About JB Mercantile',
  description:
    'Learn about JB Mercantile — an online store in Kenya for fashion, footwear, kitchenware, and everyday home essentials with secure M-Pesa checkout.',
  path: '/about',
});

export default function AboutPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ]);
  const aboutJsonLd = buildAboutPageJsonLd();

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(aboutJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">About JB Mercantile</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">About Us</p>
            <h1>About JB Mercantile</h1>
            <p className="lead-copy">
              JB Mercantile is an online retail store serving shoppers in Kenya across fashion, footwear, kitchenware,
              and everyday home essentials.
            </p>
          </div>
        </header>

        <section className="info-card" aria-labelledby="about-departments">
          <h2 id="about-departments">What We Sell</h2>
          <p>
            Every product listed on JB Mercantile is priced in Kenyan Shillings (KES) with live variant options and
            real-time availability shown directly on each product page.
          </p>
          <ul className="info-list">
            {departments.map((department) => (
              <li key={department.slug}>
                <strong>
                  <Link href={`/shop?department=${department.slug}`}>{department.name}</Link>:
                </strong>{' '}
                {department.description}
              </li>
            ))}
          </ul>
        </section>

        <section className="info-card" aria-labelledby="about-how-it-works">
          <h2 id="about-how-it-works">How Shopping Works</h2>
          <ol className="info-list info-list--ordered">
            <li>
              <strong>Browse &amp; compare:</strong> Explore by department, category, or search. Filter by available
              attributes such as size, colour, capacity, or material.
            </li>
            <li>
              <strong>Check live availability:</strong> Select your preferred variant to see exact pricing in KES and
              current stock status before adding to cart.
            </li>
            <li>
              <strong>Choose delivery &amp; review totals:</strong> At checkout, select from available pickup, local,
              or courier delivery options across Kenya. Delivery fees are calculated before you confirm your order.
            </li>
            <li>
              <strong>Pay securely with M-Pesa:</strong> Complete payment via M-Pesa. Orders are confirmed as paid only
              after verified payment confirmation on our backend.
            </li>
          </ol>
        </section>

        <section className="info-card" aria-labelledby="about-contact">
          <h2 id="about-contact">Customer Support</h2>
          <p>
            Have a question about an item, delivery option, or order? Call JB Mercantile on{' '}
            <a href={JB_CONTACT_PHONE_TEL} className="text-link">
              {JB_CONTACT_PHONE_DISPLAY}
            </a>{' '}
            or visit our <Link href="/faq" className="text-link">Frequently Asked Questions</Link> and{' '}
            <Link href="/contact" className="text-link">Contact</Link> pages.
          </p>
          <div className="cta-row" style={{ marginTop: '1rem' }}>
            <Link href="/shop" className="button">Shop All Products</Link>
            <Link href="/categories" className="button button--secondary">Explore Categories</Link>
          </div>
        </section>
      </article>

      <TrustStrip />
    </main>
  );
}
