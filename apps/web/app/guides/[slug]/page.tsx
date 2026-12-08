import Link from 'next/link';
import type { Metadata } from 'next';
import type { Route } from 'next';
import { notFound } from 'next/navigation';

import { BUYING_GUIDES, getGuideBySlug } from '../../../lib/guides';
import { toJsonLd } from '../../../lib/json-ld';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '../../../lib/seo';

export function generateStaticParams() {
  return BUYING_GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const guide = getGuideBySlug(params.slug);
  if (!guide) {
    return buildPageMetadata({
      title: 'Guide not found',
      description: 'The requested guide could not be found on JB Mercantile.',
      path: `/guides/${params.slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    openGraphType: 'article',
  });
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Buying Guides', path: '/guides' },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    name: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
  });
  const articleJsonLd = buildArticleJsonLd({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    section: guide.eyebrow,
  });

  const otherGuides = BUYING_GUIDES.filter((item) => item.slug !== guide.slug);

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(webPageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(articleJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/guides">Buying Guides</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{guide.title}</li>
        </ol>
      </nav>

      <article className="info-article">
        <header className="page-header">
          <div>
            <p className="eyebrow">{guide.eyebrow}</p>
            <h1>{guide.title}</h1>
            <p className="lead-copy">{guide.description}</p>
          </div>
        </header>

        <section className="info-card" aria-labelledby="guide-summary-heading">
          <h2 id="guide-summary-heading">Quick Answer</h2>
          <p>{guide.directAnswer}</p>
        </section>

        <div className="info-stack">
          {guide.sections.map((section) => (
            <section key={section.heading} className="info-card">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.bullets && section.bullets.length > 0 ? (
                <ul className="info-list">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <section className="info-card" aria-labelledby="guide-next-steps">
          <h2 id="guide-next-steps">Explore JB Mercantile</h2>
          <div className="cta-row" style={{ marginTop: '0.75rem' }}>
            <Link href={guide.departmentHref as Route} className="button">
              {guide.departmentLabel}
            </Link>
            <Link href="/faq" className="button button--secondary">
              Read FAQ
            </Link>
            <Link href="/contact" className="button button--secondary">
              Contact Support
            </Link>
          </div>
          {otherGuides.length > 0 ? (
            <div style={{ marginTop: '1.25rem' }}>
              <p className="eyebrow" style={{ marginBottom: '0.4rem' }}>Related Guides</p>
              <ul className="info-list">
                {otherGuides.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/guides/${item.slug}` as Route} className="text-link">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </article>
    </main>
  );
}
