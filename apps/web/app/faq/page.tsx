import Link from 'next/link';
import type { Metadata } from 'next';

import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../../lib/business-contact';
import { toJsonLd } from '../../lib/json-ld';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
  type FaqItem,
} from '../../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Frequently Asked Questions',
  description:
    'Answers to common questions about shopping at JB Mercantile in Kenya, paying with M-Pesa, delivery options, order tracking, and returns.',
  path: '/faq',
});

const FAQ_SECTIONS: Array<{ id: string; title: string; items: FaqItem[] }> = [
  {
    id: 'shopping',
    title: 'Shopping & Products',
    items: [
      {
        question: 'What products does JB Mercantile sell?',
        answer:
          'JB Mercantile sells fashion (men, women, and accessories), footwear (sneakers, casual, and formal shoes), and kitchen & home essentials (kitchen appliances, cookware, and home basics) in Kenya.',
      },
      {
        question: 'How do I check if a product or size is in stock?',
        answer:
          'Every product page displays live stock status and variant availability (such as size, colour, or capacity). Select your preferred option on the product page to confirm whether it is currently in stock before adding it to your cart.',
      },
      {
        question: 'What currency are prices shown in?',
        answer:
          'All product prices, delivery fees, and order totals at JB Mercantile are displayed and charged in Kenyan Shillings (KES).',
      },
    ],
  },
  {
    id: 'payments',
    title: 'M-Pesa Payments',
    items: [
      {
        question: 'Does JB Mercantile accept M-Pesa?',
        answer:
          'Yes. JB Mercantile supports M-Pesa checkout in Kenyan Shillings (KES). You can initiate an M-Pesa STK Push directly from your order confirmation page or follow the guided M-Pesa Paybill / Pochi instructions if you prefer manual reference submission.',
      },
      {
        question: 'How does M-Pesa checkout work?',
        answer:
          'After placing your order at checkout, enter your M-Pesa phone number to receive a payment prompt on your phone and enter your M-Pesa PIN. Your order is marked as paid only once JB Mercantile receives verified payment confirmation from M-Pesa.',
      },
      {
        question: 'How can I confirm that my order has been paid?',
        answer:
          'Your order confirmation screen updates once payment is verified, and you can check your order and payment status at any time under My Account > Orders.',
      },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery & Pickup',
    items: [
      {
        question: 'Does JB Mercantile deliver across Kenya?',
        answer:
          'Yes. JB Mercantile offers pickup, local delivery, and courier delivery options across Kenya. Available delivery methods and zones are shown during checkout.',
      },
      {
        question: 'How are delivery charges calculated?',
        answer:
          'Delivery charges are calculated automatically at checkout based on your selected delivery method and shipping zone before you place your order. There are no hidden fees added after checkout.',
      },
    ],
  },
  {
    id: 'returns',
    title: 'Returns, Refunds & Support',
    items: [
      {
        question: 'How do I request a return or exchange?',
        answer:
          'Sign in to your JB Mercantile account, open your order under My Account > Orders (or visit the Returns page), and submit a return request for the eligible item. Our team reviews requests and guides you through the next steps.',
      },
      {
        question: 'Who should I contact about a damaged, incorrect, or delayed order?',
        answer: `Call JB Mercantile customer support on ${JB_CONTACT_PHONE_DISPLAY} with your order number ready so our team can assist you promptly.`,
      },
    ],
  },
];

export default function FaqPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'FAQ', path: '/faq' },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    name: 'Frequently Asked Questions — JB Mercantile',
    description:
      'Answers to common questions about shopping at JB Mercantile in Kenya, paying with M-Pesa, delivery options, order tracking, and returns.',
    path: '/faq',
  });

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(webPageJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Frequently Asked Questions</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">Help Centre</p>
            <h1>Frequently Asked Questions</h1>
            <p className="lead-copy">
              Direct answers to common questions about shopping online at JB Mercantile, paying with M-Pesa, delivery
              options in Kenya, and returns.
            </p>
          </div>
        </header>

        <nav aria-label="FAQ topics" className="pill-nav" style={{ marginBottom: '1.5rem' }}>
          {FAQ_SECTIONS.map((section) => (
            <a key={section.id} href={`#faq-${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>

        <div className="info-stack">
          {FAQ_SECTIONS.map((section) => (
            <section key={section.id} id={`faq-${section.id}`} className="info-card" aria-labelledby={`heading-${section.id}`}>
              <h2 id={`heading-${section.id}`}>{section.title}</h2>
              <dl className="faq-list">
                {section.items.map((item) => (
                  <div key={item.question} className="faq-item">
                    <dt>
                      <h3>{item.question}</h3>
                    </dt>
                    <dd>{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>

        <section className="info-card" aria-labelledby="faq-more-help">
          <h2 id="faq-more-help">Still have a question?</h2>
          <p>
            Call us on{' '}
            <a href={JB_CONTACT_PHONE_TEL} className="text-link">
              {JB_CONTACT_PHONE_DISPLAY}
            </a>
            , review our{' '}
            <Link href="/guides" className="text-link">Buying &amp; Shopping Guides</Link>, or check our{' '}
            <Link href="/shipping-policy" className="text-link">Shipping &amp; Delivery Policy</Link> and{' '}
            <Link href="/returns-policy" className="text-link">Returns &amp; Refunds Policy</Link>.
          </p>
        </section>
      </article>
    </main>
  );
}
