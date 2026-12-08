import Link from 'next/link';
import type { Metadata } from 'next';
import type { Route } from 'next';
import { notFound } from 'next/navigation';

import { ProductEmptyState, ProductGrid } from '../../../components/ProductGrid';
import { FilterPanel, FilterSheetHost, SortControl } from '../../../components/DiscoveryFilters';
import { discoveryQueryString, getDepartmentBySlug, parseDiscoveryQuery } from '../../../lib/catalog';
import { toJsonLd } from '../../../lib/json-ld';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from '../../../lib/seo';
import { discoverProducts, getCategoryBySlug, getSubcategories } from '../../../lib/storefront';

type SearchParams = Record<string, string | string[] | undefined>;

function hasActiveFacets(raw?: SearchParams): boolean {
  if (!raw) return false;
  return Object.keys(raw).some((key) => {
    const val = raw[key];
    return Array.isArray(val) ? val.some(Boolean) : Boolean(val);
  });
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: SearchParams;
}): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug).catch(() => undefined);
  if (!category) {
    return buildPageMetadata({
      title: 'Category not found',
      description: 'The requested category could not be found on JB Mercantile.',
      path: `/categories/${params.slug}`,
      noIndex: true,
    });
  }
  const department = getDepartmentBySlug(category.department);
  const deptLabel = department ? `${department.name} · ` : '';
  const desc = category.description
    ? `${category.description} Shop ${category.name.toLowerCase()} (${deptLabel}KES pricing) at JB Mercantile in Kenya with M-Pesa checkout.`
    : `Shop ${category.name.toLowerCase()} at JB Mercantile in Kenya. Browse available styles and prices in KES with M-Pesa checkout.`;
  return buildPageMetadata({
    title: `${category.name} — Kenya Online Store`,
    description: desc,
    path: `/categories/${category.slug}`,
    noIndex: hasActiveFacets(searchParams),
  });
}

export default async function CategoryPage({ params, searchParams }: { params: { slug: string }; searchParams?: SearchParams }) {
  const category = await getCategoryBySlug(params.slug).catch(() => undefined);
  if (!category) notFound();

  const raw = searchParams ?? {};
  const query = { ...parseDiscoveryQuery(raw), category: category.slug };
  const maxPriceRaw = Array.isArray(raw.maxPrice) ? raw.maxPrice[0] : raw.maxPrice;
  const maxPrice = maxPriceRaw && !Number.isNaN(Number(maxPriceRaw)) ? Number(maxPriceRaw) : null;

  const [{ items, facets, priceBuckets, page, totalPages, total }, children] = await Promise.all([
    discoverProducts(query, { maxPrice }),
    getSubcategories(category.slug).catch(() => []),
  ]);

  const department = getDepartmentBySlug(category.department);
  const basePath = `/categories/${category.slug}`;
  const fixed = { category: category.slug };
  const panelProps = { facets, priceBuckets, query, basePath, fixed, selectedMaxPrice: maxPrice };

  const pageHref = (p: number) => {
    const pms = new URLSearchParams(discoveryQueryString({ ...query, page: p }).slice(1));
    pms.delete('category');
    if (maxPrice !== null) pms.set('maxPrice', String(maxPrice));
    const s = pms.toString();
    return `${basePath}${s ? `?${s}` : ''}` as Route;
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
    ...(department ? [{ name: department.name, path: `/shop?department=${department.slug}` }] : []),
    { name: category.name, path: `/categories/${category.slug}` },
  ]);

  const collectionJsonLd = buildCollectionPageJsonLd({
    name: category.name,
    description: category.description || `Shop ${category.name} at JB Mercantile.`,
    path: `/categories/${category.slug}`,
    products: items.map((item) => ({ slug: item.slug, name: item.name })),
  });

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(collectionJsonLd) }} />
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/shop">Shop</Link></li>
          <li aria-hidden="true">/</li>
          {department ? (
            <>
              <li><Link href={`/shop?department=${department.slug}`}>{department.name}</Link></li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li aria-current="page">{category.name}</li>
        </ol>
      </nav>

      <div className="page-header">
        <div>
          <p className="eyebrow">{department ? department.name : 'Category'}</p>
          <h1>{category.name}</h1>
          <p className="muted-copy">{category.description}</p>
        </div>
      </div>

      {children.length > 0 ? (
        <ul className="pill-nav" aria-label="Subcategories">
          {children.map((child) => (
            <li key={child.slug}>
              <Link href={`/categories/${child.slug}`}>{child.name}</Link>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="toolbar">
        <span className="toolbar__count" role="status">
          {total} result{total === 1 ? '' : 's'}
        </span>
        <div className="toolbar__controls">
          <FilterSheetHost {...panelProps} />
          <SortControl value={query.sort ?? 'featured'} />
        </div>
      </div>

      <div className="discovery-layout">
        <aside className="filter-panel filter-panel--desktop" aria-label="Product filters">
          <FilterPanel {...panelProps} />
        </aside>
        <section aria-label="Products">
          {items.length > 0 ? (
            <ProductGrid products={items} label={`Products in ${category.name}`} />
          ) : (
            <ProductEmptyState
              title={`No products in ${category.name} yet`}
              description="Try changing your search or adjusting your filters."
              actionHref="/shop"
              actionLabel="Browse all products"
            />
          )}

          {totalPages > 1 ? (
            <nav className="pagination" aria-label="Product pages">
              {page > 1 ? <Link href={pageHref(page - 1)} className="button button--secondary button--small">← Previous</Link> : null}
              <span className="pagination__info" role="status">Page {page} of {totalPages} · {total} results</span>
              {page < totalPages ? <Link href={pageHref(page + 1)} className="button button--secondary button--small">Next →</Link> : null}
            </nav>
          ) : null}
        </section>
      </div>

      <section className="section-block info-card" aria-labelledby="category-guidance-heading">
        <h2 id="category-guidance-heading">Shopping {category.name} at JB Mercantile</h2>
        <p className="muted-copy">
          Every {category.name.toLowerCase()} listing displays live variant options and pricing in Kenyan Shillings
          (KES).{' '}
          {department ? (
            <>
              Explore more in{' '}
              <Link href={`/shop?department=${department.slug}`} className="text-link">{department.name}</Link>,{' '}
            </>
          ) : null}
          read our{' '}
          <Link
            href={
              category.department === 'footwear'
                ? '/guides/footwear-sizing-and-care'
                : category.department === 'fashion'
                  ? '/guides/fashion-fit-and-care'
                  : '/guides/shopping-with-mpesa-in-kenya'
            }
            className="text-link"
          >
            buying &amp; care guide
          </Link>
          , or review our <Link href="/shipping-policy" className="text-link">delivery options</Link> and{' '}
          <Link href="/faq" className="text-link">FAQ</Link>.
        </p>
      </section>
    </main>
  );
}
