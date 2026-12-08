import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { PriceDisplay } from '../../../components/PriceDisplay';
import { ProductGrid } from '../../../components/ProductGrid';
import { ProductActions } from '../../../components/ProductActions';
import { ProductGallery } from '../../../components/ProductGallery';
import { ProductRating } from '../../../components/ProductRating';
import { ProductTabs } from '../../../components/ProductTabs';
import { TrustStrip } from '../../../components/TrustStrip';
import { StatusBadge } from '../../../components/jb-ui';
import { discountPercent, getDepartmentBySlug, isFallbackProduct, productInStock } from '../../../lib/catalog';
import { ratingSummary } from '../../../lib/product-card';
import { discoverProducts, getCategoryBySlug, getProductBySlug } from '../../../lib/storefront';
import { toJsonLd } from '../../../lib/json-ld';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  buildWebPageJsonLd,
} from '../../../lib/seo';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProductBySlug(params.slug).catch(() => null);
  if (!product) {
    return buildPageMetadata({
      title: 'Product not found',
      description: 'The requested product could not be found on JB Mercantile.',
      path: `/products/${params.slug}`,
      noIndex: true,
    });
  }
  const baseDesc =
    product.shortDescription ||
    product.description ||
    `Shop ${product.name} at JB Mercantile in Kenya with M-Pesa checkout.`;
  const description = baseDesc.includes('KES') || baseDesc.includes('Kenya')
    ? baseDesc
    : `${baseDesc} Priced in KES with M-Pesa checkout at JB Mercantile Kenya.`;
  return buildPageMetadata({
    title: product.name,
    description,
    path: `/products/${product.slug}`,
    image: product.images[0] ?? null,
    imageAlt: product.imageAlts?.[0] ?? product.name,
  });
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug).catch(() => null);
  if (!product) notFound();

  const category = await getCategoryBySlug(product.category).catch(() => undefined);
  const department = getDepartmentBySlug(product.department);
  const fallback = isFallbackProduct(product);
  const inStock = productInStock(product);
  const prices = product.variants.map((v) => v.price);
  const minPrice = prices.length ? Math.min(...prices) : product.price;
  const hasPriceRange = prices.length ? Math.max(...prices) !== minPrice : false;
  const discount = fallback ? null : discountPercent(product);
  const rating = fallback ? null : ratingSummary(product);
  const firstSku = product.variants.length === 1 ? product.variants[0].sku : null;

  // Related: same category first, then department; never the product itself.
  const related = await discoverProducts(
    { category: product.category, sort: 'featured' },
    { pageSize: 5 },
  )
    .then((result) => result.items.filter((item) => item.id !== product.id).slice(0, 4))
    .catch(() => []);
  const relatedProducts =
    related.length > 0
      ? related
      : await discoverProducts({ department: product.department, sort: 'featured' }, { pageSize: 5 })
        .then((result) => result.items.filter((item) => item.id !== product.id).slice(0, 4))
        .catch(() => []);

  const productJsonLd = buildProductJsonLd(product, {
    categoryName: category?.name ?? null,
    departmentName: department?.name ?? null,
  });

  const webPageJsonLd = buildWebPageJsonLd({
    name: product.name,
    description: product.shortDescription || product.description || `${product.name} on JB Mercantile`,
    path: `/products/${product.slug}`,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    ...(department ? [{ name: department.name, path: `/shop?department=${department.slug}` }] : []),
    ...(category ? [{ name: category.name, path: `/categories/${category.slug}` }] : []),
    { name: product.name, path: `/products/${product.slug}` },
  ]);

  return (
    <main className="container page-shell product-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(webPageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }} />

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
          {category ? (
            <>
              <li><Link href={`/categories/${category.slug}`}>{category.name}</Link></li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <div className="product-layout">
        <ProductGallery images={product.images} imageAlts={product.imageAlts} productName={product.name} />

        <div className="product-summary">
          <p className="eyebrow">
            {department ? `${department.name} · ` : ''}{category ? category.name : product.brand}
          </p>
          <h1>{product.name}</h1>
          {rating ? (
            <p className="product-summary__rating">
              <ProductRating average={rating.average} count={rating.count} productName={product.name} />
              <a href="#product-tab-Reviews" className="product-summary__reviews-link">
                {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
              </a>
            </p>
          ) : null}
          <p className="muted-copy product-summary__meta">
            {firstSku ? <span>SKU {firstSku}</span> : <span>{product.variants.length} variants</span>}
            {' · '}
            <span>{product.brand}</span>
          </p>
          <p className="product-summary__price">
            {hasPriceRange ? <span className="muted-copy">From </span> : null}
            <PriceDisplay price={minPrice} compareAtPrice={product.compareAtPrice} />
            {discount !== null ? <span className="badge badge--current">Save {discount}%</span> : null}
          </p>
          <p>
            <StatusBadge status={fallback ? 'CATALOGUE PREVIEW' : inStock ? 'IN STOCK' : 'OUT OF STOCK'} />
          </p>
          {product.shortDescription && product.shortDescription !== product.description ? (
            <ul className="product-summary__highlights">
              <li>{product.shortDescription}</li>
            </ul>
          ) : null}
          <p className="product-summary__description">{product.description}</p>

          <ProductActions
            productId={product.id}
            productName={product.name}
            variants={product.variants}
            isFallback={fallback}
            fallbackMeta={
              fallback
                ? {
                    slug: product.slug,
                    price: product.price,
                    productType: product.productType,
                    categoryName: product.categoryName,
                  }
                : undefined
            }
          />

          <div className="delivery-panel" aria-label="Delivery and payment information">
            <h2>Delivery &amp; payment</h2>
            <ul>
              <li>We deliver across Kenya — pickup, local, and courier options at checkout.</li>
              <li>Delivery fees are calculated at checkout from your zone and method.</li>
              <li>Secure checkout with M-Pesa; only verified payments mark orders as paid.</li>
            </ul>
          </div>
        </div>
      </div>

      <ProductTabs product={product} />

      <TrustStrip />

      {relatedProducts.length > 0 ? (
        <section className="section-block" aria-labelledby="related-heading">
          <div className="section-heading">
            <h2 id="related-heading">You may also like</h2>
            <Link href={department ? `/shop?department=${department.slug}` : '/shop'}>More to explore</Link>
          </div>
          <ProductGrid products={relatedProducts} label="Related products" />
        </section>
      ) : null}
    </main>
  );
}
