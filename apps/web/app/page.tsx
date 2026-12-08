import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

import { HeroCarousel } from '../components/HeroCarousel';
import { ProductGrid } from '../components/ProductGrid';
import { TrustStrip } from '../components/TrustStrip';
import { departments } from '../lib/catalog';
import { toJsonLd } from '../lib/json-ld';
import {
  BRAND_DEFAULT_DESCRIPTION,
  BRAND_DESCRIPTOR,
  BRAND_NAME,
  buildPageMetadata,
  buildWebPageJsonLd,
  canonicalUrl,
} from '../lib/seo';
import {
  getCollections,
  getFeaturedProducts,
  getNewArrivals,
  getProductsByDepartment,
} from '../lib/storefront';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    description: BRAND_DEFAULT_DESCRIPTION,
    path: '/',
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const [collections, featuredProducts, newArrivals, fashionPicks, footwearPicks, kitchenPicks] = await Promise.all([
    getCollections().catch(() => []),
    getFeaturedProducts().catch(() => []),
    getNewArrivals().catch(() => []),
    getProductsByDepartment('fashion').catch(() => []),
    getProductsByDepartment('footwear').catch(() => []),
    getProductsByDepartment('kitchen-home').catch(() => []),
  ]);

  // ItemList structured data from real featured products only — omitted
  // entirely when the catalogue returns nothing (never fabricated).
  const featuredJsonLd =
    featuredProducts.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: featuredProducts.map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: canonicalUrl(`/products/${product.slug}`),
            name: product.name,
          })),
        }
      : null;

  const webPageJsonLd = buildWebPageJsonLd({
    name: `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    description: BRAND_DEFAULT_DESCRIPTION,
    path: '/',
  });

  return (
    <main className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(webPageJsonLd) }} />
      {featuredJsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(featuredJsonLd) }} />
      ) : null}
      <HeroCarousel />

      <section className="section-block" aria-labelledby="jb-departments-heading" id="jb-departments">
        <div className="section-heading">
          <h2 id="jb-departments-heading">Shop by department</h2>
          <Link href="/shop">Browse all</Link>
        </div>
        <div className="dept-grid">
          {departments.map((department) => (
            <Link key={department.slug} href={`/shop?department=${department.slug}`} className="dept-card">
              <span className={`dept-card__media dept-card__media--${department.slug}`}>
                <Image
                  src={department.image}
                  alt={`${department.name} — ${department.tagline}`}
                  width={640}
                  height={360}
                  sizes="(max-width: 900px) 100vw, 33vw"
                />
              </span>
              <span className="dept-card__body">
                <h3>{department.name}</h3>
                <p>{department.description}</p>
                <span className="dept-card__cta">Shop {department.tagline.toLowerCase()} →</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {featuredProducts.length > 0 ? (
        <section className="section-block" aria-labelledby="jb-featured-heading">
          <div className="section-heading">
            <h2 id="jb-featured-heading">Featured products</h2>
            <Link href="/shop">See more</Link>
          </div>
          <ProductGrid products={featuredProducts} eagerCount={2} label="Featured products" />
        </section>
      ) : null}

      {fashionPicks.length >= 2 ? (
        <section className="section-block" aria-labelledby="jb-fashion-heading">
          <div className="section-heading">
            <h2 id="jb-fashion-heading">Fashion picks</h2>
            <Link href="/shop?department=fashion">All fashion</Link>
          </div>
          <ProductGrid products={fashionPicks} label="Fashion picks" />
        </section>
      ) : null}

      {footwearPicks.length >= 2 ? (
        <section className="section-block" aria-labelledby="jb-footwear-heading">
          <div className="section-heading">
            <h2 id="jb-footwear-heading">Footwear essentials</h2>
            <Link href="/shop?department=footwear">All footwear</Link>
          </div>
          <ProductGrid products={footwearPicks} label="Footwear essentials" />
        </section>
      ) : null}

      {kitchenPicks.length >= 2 ? (
        <section className="section-block" aria-labelledby="jb-kitchen-heading">
          <div className="section-heading">
            <h2 id="jb-kitchen-heading">Kitchen &amp; home essentials</h2>
            <Link href="/shop?department=kitchen-home">All kitchen &amp; home</Link>
          </div>
          <ProductGrid products={kitchenPicks} label="Kitchen and home essentials" />
        </section>
      ) : null}

      <section className="section-block" aria-labelledby="jb-collections-heading">
        <div className="section-heading">
          <h2 id="jb-collections-heading">Collections</h2>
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

      {newArrivals.length > 0 ? (
        <section className="section-block" aria-labelledby="jb-new-heading">
          <div className="section-heading">
            <h2 id="jb-new-heading">New arrivals</h2>
            <Link href="/shop?sort=newest">View all</Link>
          </div>
          <ProductGrid products={newArrivals} label="New arrivals" />
        </section>
      ) : null}

      <TrustStrip />

      <section className="section-block" aria-labelledby="jb-kenya-guide-heading">
        <div className="section-heading">
          <h2 id="jb-kenya-guide-heading">Shopping with JB Mercantile in Kenya</h2>
          <Link href="/guides">Buying guides</Link>
        </div>
        <div className="info-grid">
          <div className="info-card">
            <h3>Curated Fashion, Footwear &amp; Home</h3>
            <p className="muted-copy">
              Browse clothing, sneakers, formal shoes, and kitchen &amp; home essentials priced transparently in Kenyan
              Shillings (KES). Check live variant availability on every product page or explore our{' '}
              <Link href="/categories" className="text-link">category directory</Link>.
            </p>
          </div>
          <div className="info-card">
            <h3>M-Pesa Checkout &amp; Kenya Delivery</h3>
            <p className="muted-copy">
              Complete orders with M-Pesa STK Push or verified manual Paybill/Pochi confirmation. Review our{' '}
              <Link href="/shipping-policy" className="text-link">delivery policy</Link>,{' '}
              <Link href="/returns-policy" className="text-link">returns policy</Link>,{' '}
              <Link href="/faq" className="text-link">FAQ</Link>, or{' '}
              <Link href="/contact" className="text-link">contact support</Link>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
