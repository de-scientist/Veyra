/**
 * Google Merchant Center feed eligibility & mapping helper.
 *
 * Strictly enforces:
 * - Only backend-published products (`source !== 'fallback'`) are eligible.
 * - Fallback preview items are never represented as purchasable live inventory.
 * - Prices are always formatted in `KES` from authoritative backend numbers.
 * - Products missing a title, positive price, or valid image URL are excluded.
 */

import { productInStock, type Product } from './catalog';
import { canonicalUrl, toAbsoluteAssetUrl } from './seo';

export type MerchantFeedItem = {
  id: string;
  title: string;
  description: string;
  link: string;
  image_link: string;
  availability: 'in_stock' | 'out_of_stock';
  price: string;
  condition: 'new';
  brand: string;
};

export function isMerchantEligibleProduct(product: Product): boolean {
  if (product.source === 'fallback') return false;
  if (product.status !== 'ACTIVE') return false;
  if (!product.name?.trim() || !product.slug?.trim()) return false;
  if (!Number.isFinite(product.price) || product.price <= 0) return false;
  const primaryImage = product.images?.[0];
  if (!primaryImage || !primaryImage.trim()) return false;
  return true;
}

export function buildMerchantFeedItems(products: Product[]): MerchantFeedItem[] {
  const items: MerchantFeedItem[] = [];
  for (const product of products) {
    if (!isMerchantEligibleProduct(product)) continue;
    const description = (product.description ?? product.shortDescription ?? product.name).trim();
    const priceValue = Number.isInteger(product.price)
      ? `${product.price}.00 KES`
      : `${product.price.toFixed(2)} KES`;

    items.push({
      id: product.id,
      title: product.name.trim().slice(0, 150),
      description: description.slice(0, 5000),
      link: canonicalUrl(`/products/${product.slug}`),
      image_link: toAbsoluteAssetUrl(product.images[0]),
      availability: productInStock(product) ? 'in_stock' : 'out_of_stock',
      price: priceValue,
      condition: 'new',
      brand: product.brand?.trim() || 'JB Mercantile',
    });
  }
  return items;
}
