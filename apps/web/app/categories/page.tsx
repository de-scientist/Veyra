import Link from 'next/link';
import type { Metadata } from 'next';

import { departments } from '../../lib/catalog';
import { toJsonLd } from '../../lib/json-ld';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '../../lib/seo';
import { getCategories, getCollections } from '../../lib/storefront';

export const metadata: Metadata = buildPageMetadata({
  title: 'Shop by Category',
  description:
    'Explore all JB Mercantile departments and categories — fashion, footwear, kitchenware, cookware, and everyday home essentials in Kenya.',
  path: '/categories',
});

export default async function CategoriesIndexPage() {
  const [categories, collections] = await Promise.all([
    getCategories().catch(() => []),
    getCollections().catch(() => []),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
  ]);

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Categories</li>
        </ol>
      </nav>

      <div className="page-header">
        <div>
          <p className="eyebrow">JB Mercantile Catalogue</p>
          <h1>Shop by Category</h1>
          <p className="muted-copy" style={{ maxWidth: '68ch' }}>
            Browse JB Mercantile&apos;s departments across fashion, footwear, kitchenware, and home essentials. Every
            category displays live stock availability and prices in Kenyan Shillings (KES).
          </p>
        </div>
      </div>

      <div className="info-stack">
        {departments.map((department) => {
          const deptCategories = categories.filter(
            (cat) => cat.department === department.slug && cat.slug !== department.slug,
          );
          return (
            <section
              key={department.slug}
              className="info-card"
              aria-labelledby={`dept-${department.slug}`}
            >
              <div className="section-heading" style={{ marginBottom: '0.75rem' }}>
                <div>
                  <p className="eyebrow">{department.tagline}</p>
                  <h2 id={`dept-${department.slug}`}>{department.name}</h2>
                </div>
                <Link href={`/shop?department=${department.slug}`} className="button button--secondary button--small">
                  Shop all {department.name}
                </Link>
              </div>
              <p className="muted-copy" style={{ maxWidth: '72ch', marginBottom: '1rem' }}>
                {department.description}
              </p>
              {deptCategories.length > 0 ? (
                <ul className="category-directory-grid">
                  {deptCategories.map((category) => (
                    <li key={category.slug}>
                      <Link href={`/categories/${category.slug}`} className="category-directory-link">
                        <strong>{category.name}</strong>
                        {category.description ? <span>{category.description}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-copy">
                  <Link href={`/shop?department=${department.slug}`} className="text-link">
                    View available {department.name.toLowerCase()} products →
                  </Link>
                </p>
              )}
            </section>
          );
        })}
      </div>

      {collections.length > 0 ? (
        <section className="section-block" aria-labelledby="collections-directory-heading">
          <div className="section-heading">
            <h2 id="collections-directory-heading">Curated Collections</h2>
            <Link href="/shop">Browse all products</Link>
          </div>
          <div className="promo-grid">
            {collections.map((collection) => (
              <Link key={collection.slug} href={`/collections/${collection.slug}`} className="promo-card">
                <p className="eyebrow">Collection</p>
                <h3>{collection.name}</h3>
                <p>{collection.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
