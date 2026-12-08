/**
 * Backend-first storefront data layer with automatic local fallback catalogue.
 *
 * Retrieval contract:
 * - State A (Backend returns valid products): Always display backend products,
 *   backend prices, and valid backend images. Never mix fallback products into
 *   a populated backend catalogue and never apply fallback prices to backend items.
 * - State B (Backend returns an empty catalogue): Automatically serve the
 *   locally curated fallback catalogue (`lib/fallback-catalogue.ts`).
 * - State C (Backend unavailable / timeout / HTTP error): Automatically serve
 *   the fallback catalogue without crashing or exposing raw errors. A short
 *   failure cooldown prevents uncontrolled retry storms during a page render.
 * - State D (Backend returns malformed/unusable data): Validate every response
 *   shape at runtime; fall back cleanly when no usable backend products remain.
 */

import {
  attributeDef,
  departments,
  type Category,
  type Collection,
  type DepartmentSlug,
  type DiscoveryQuery,
  type Facet,
  type PriceBucket,
  type Product,
  type ProductVariant,
} from './catalog';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_COLLECTIONS,
  FALLBACK_PRODUCTS,
  discoverFallbackProducts,
  getFallbackProductBySlug,
  getFallbackSuggestions,
} from './fallback-catalogue';
import { resolveApiBaseUrl } from './env';
import { sanitizeProductImages } from './fallback-images';

const REVALIDATE_SECONDS = 60;
const REQUEST_TIMEOUT_MS = 5000;
const BACKEND_COOLDOWN_MS = 15_000;

type ApiCategoryNode = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  productCount: number;
  children: ApiCategoryNode[];
};

type ApiCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
  coverImage: string | null;
};

type ApiVariant = {
  id: string;
  sku: string;
  name: string | null;
  price: number;
  compareAtPrice: number | null;
  attributes: Record<string, string>;
  availableQuantity: number;
  inStock: boolean;
};

type ApiProduct = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string | null;
  brand: string | null;
  category: { id: string; name: string; slug: string; parentId: string | null } | null;
  department: string | null;
  featured: boolean;
  newArrival: boolean;
  price: number;
  compareAtPrice: number | null;
  images: Array<{ url: string; altText: string | null }>;
  variants: ApiVariant[];
  rating: { average: number | null; count: number };
  createdAt: string;
};

type DiscoveryResponse = {
  products: ApiProduct[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  facets: Array<{ attribute: string; values: Array<{ value: string; count: number }> }>;
  priceBuckets: PriceBucket[];
};

export type Suggestion = { type: 'product' | 'category' | 'collection'; label: string; href: string };

/* ---------------- Runtime validation (State D protection) ---------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidApiVariant(value: unknown): value is ApiVariant {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.sku === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    typeof value.inStock === 'boolean' &&
    isRecord(value.attributes)
  );
}

function isValidApiProduct(value: unknown): value is ApiProduct {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.slug === 'string' &&
    value.slug.trim().length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    Array.isArray(value.images) &&
    Array.isArray(value.variants)
  );
}

function isValidDiscoveryResponse(value: unknown): value is DiscoveryResponse {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.products)) return false;
  if (!isRecord(value.pagination)) return false;
  return (
    typeof value.pagination.page === 'number' &&
    typeof value.pagination.totalPages === 'number' &&
    typeof value.pagination.total === 'number'
  );
}

function isValidCategoryNode(value: unknown): value is ApiCategoryNode {
  if (!isRecord(value)) return false;
  return (
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.children)
  );
}

function isValidCollectionRow(value: unknown): value is ApiCollection {
  if (!isRecord(value)) return false;
  return typeof value.slug === 'string' && typeof value.name === 'string';
}

/* ---------------- Runtime memos & cooldowns ---------------- */

let categoryCache: { at: number; tree: ApiCategoryNode[] } | null = null;
let backendUnavailableUntil = 0;
let backendPopulatedMemo: { at: number; populated: boolean } | null = null;

/** Test helper: clears in-process memoization and failure cooldowns. */
export function resetStorefrontRuntimeCaches(): void {
  categoryCache = null;
  backendUnavailableUntil = 0;
  backendPopulatedMemo = null;
}

function logBackendFallback(context: string, reason: unknown): void {
  if (process.env.NODE_ENV === 'test') return;
  const message = reason instanceof Error ? reason.message : String(reason);
  console.warn(`[JB Storefront] Using local fallback catalogue (${context}): ${message}`);
}

async function apiGet<T>(path: string): Promise<T> {
  if (Date.now() < backendUnavailableUntil) {
    const error = new Error(`Backend cooldown active for ${path}`) as Error & { status?: number };
    error.status = 503;
    throw error;
  }
  const apiBase = resolveApiBaseUrl();
  if (!apiBase) {
    const error = new Error(`Storefront API URL is not configured for ${path}`) as Error & { status?: number };
    error.status = 503;
    throw error;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${apiBase}/api/v1${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: controller.signal,
    });
    if (!response.ok) {
      if (response.status >= 500) {
        backendUnavailableUntil = Date.now() + BACKEND_COOLDOWN_MS;
      }
      const error = new Error(`Storefront request failed (${response.status}): ${path}`) as Error & { status?: number };
      error.status = response.status;
      throw error;
    }
    const body = (await response.json()) as unknown;
    if (!isRecord(body) || !('data' in body)) {
      throw new Error(`Malformed storefront response envelope for ${path}`);
    }
    return body.data as T;
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status !== 404 && status !== 400) {
      backendUnavailableUntil = Date.now() + BACKEND_COOLDOWN_MS;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Checks whether the live backend currently holds at least one usable product.
 * Prevents mixing fallback items into a populated backend store when a user's
 * specific search or filter legitimately returns zero matches.
 */
async function isBackendCataloguePopulated(): Promise<boolean> {
  if (Date.now() < backendUnavailableUntil) return false;
  if (backendPopulatedMemo && Date.now() - backendPopulatedMemo.at < 30_000) {
    return backendPopulatedMemo.populated;
  }
  try {
    const probe = await apiGet<unknown>('/catalog/products?pageSize=1');
    const populated =
      isValidDiscoveryResponse(probe) &&
      probe.pagination.total > 0 &&
      probe.products.some(isValidApiProduct);
    backendPopulatedMemo = { at: Date.now(), populated };
    return populated;
  } catch {
    backendPopulatedMemo = { at: Date.now(), populated: false };
    return false;
  }
}

/* ---------------- Adapters ---------------- */

function toProductVariant(variant: ApiVariant): ProductVariant {
  return {
    id: variant.id,
    sku: variant.sku,
    name: variant.name ?? variant.sku,
    price: variant.price,
    compareAtPrice: variant.compareAtPrice ?? undefined,
    attributes: variant.attributes,
    inStock: variant.inStock,
    availableQuantity: variant.availableQuantity,
  };
}

function toProduct(row: ApiProduct): Product {
  const validVariants = row.variants.filter(isValidApiVariant);
  const firstAttributes = validVariants[0]?.attributes ?? {};
  const specs: Record<string, string> = {};
  for (const [key, value] of Object.entries(firstAttributes)) {
    if (key !== 'Brand') specs[key] = value;
  }
  const { images, imageAlts } = sanitizeProductImages(
    row.images.map((image) => (isRecord(image) && typeof image.url === 'string' ? image.url : null)),
    row.images.map((image) => (isRecord(image) && typeof image.altText === 'string' ? image.altText : null)),
  );
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: typeof row.shortDescription === 'string' ? row.shortDescription : '',
    description: row.description ?? row.shortDescription ?? '',
    department: (departments.some((d) => d.slug === row.department) ? row.department : 'fashion') as DepartmentSlug,
    category: row.category?.slug ?? 'uncategorized',
    categoryName: row.category?.name ?? null,
    brand: row.brand ?? 'JB Mercantile',
    featured: Boolean(row.featured),
    newArrival: Boolean(row.newArrival),
    status: 'ACTIVE',
    price: row.price,
    compareAtPrice: row.compareAtPrice ?? undefined,
    images,
    imageAlts,
    variants: validVariants.map(toProductVariant),
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
    rating: isRecord(row.rating)
      ? {
          average: typeof row.rating.average === 'number' ? row.rating.average : null,
          count: typeof row.rating.count === 'number' ? row.rating.count : 0,
        }
      : undefined,
    specs,
    source: 'backend',
  };
}

function toFacet(facet: DiscoveryResponse['facets'][number]): Facet {
  return { attribute: facet.attribute, control: attributeDef(facet.attribute).control, values: facet.values };
}

function flattenCategories(nodes: ApiCategoryNode[], pillar: string, parentSlug?: string): Category[] {
  const out: Category[] = [];
  for (const node of nodes) {
    out.push({
      slug: node.slug,
      name: node.name,
      description: node.description ?? '',
      department: pillar as DepartmentSlug,
      parentSlug,
    });
    out.push(...flattenCategories(node.children, pillar, node.slug));
  }
  return out;
}

async function categoryTree(): Promise<ApiCategoryNode[] | null> {
  if (categoryCache && Date.now() - categoryCache.at < 30_000) return categoryCache.tree;
  try {
    const raw = await apiGet<unknown>('/catalog/categories');
    if (!Array.isArray(raw) || !raw.every(isValidCategoryNode)) {
      throw new Error('Malformed category tree');
    }
    if (raw.length === 0) return null;
    categoryCache = { at: Date.now(), tree: raw };
    return raw;
  } catch (error) {
    logBackendFallback('categories', error);
    return null;
  }
}

/* ---------------- Categories & Collections ---------------- */

export async function getCategories(): Promise<Category[]> {
  const tree = await categoryTree();
  if (!tree) return FALLBACK_CATEGORIES;
  const populated = await isBackendCataloguePopulated();
  if (!populated) return FALLBACK_CATEGORIES;
  const flat: Category[] = [];
  for (const pillar of tree) {
    flat.push({
      slug: pillar.slug,
      name: pillar.name,
      description: pillar.description ?? '',
      department: (departments.some((d) => d.slug === pillar.slug) ? pillar.slug : 'fashion') as DepartmentSlug,
    });
    flat.push(...flattenCategories(pillar.children, pillar.slug, pillar.slug));
  }
  return flat.length > 0 ? flat : FALLBACK_CATEGORIES;
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug);
}

export async function getSubcategories(slug: string): Promise<Category[]> {
  return (await getCategories()).filter((category) => category.parentSlug === slug);
}

export async function getDepartmentCategories(slug: DepartmentSlug): Promise<Category[]> {
  return (await getCategories()).filter((category) => category.parentSlug === slug);
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const populated = await isBackendCataloguePopulated();
    if (!populated) return FALLBACK_COLLECTIONS;
    const raw = await apiGet<unknown>('/catalog/collections');
    if (!Array.isArray(raw) || !raw.every(isValidCollectionRow)) {
      throw new Error('Malformed collections response');
    }
    if (raw.length === 0) return FALLBACK_COLLECTIONS;
    return raw.map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.description ?? '',
      image: row.coverImage,
      productIds: [],
    }));
  } catch (error) {
    logBackendFallback('collections', error);
    return FALLBACK_COLLECTIONS;
  }
}

export async function getCollectionBySlug(slug: string): Promise<Collection | undefined> {
  return (await getCollections()).find((collection) => collection.slug === slug);
}

/* ---------------- Discovery & Product Queries ---------------- */

function discoveryParams(query: DiscoveryQuery, extra?: Record<string, string | number>): string {
  const params = new URLSearchParams();
  if (query.department) params.set('category', query.department);
  if (query.category) params.set('category', query.category);
  if (query.collection) params.set('collection', query.collection);
  if (query.q) params.set('q', query.q);
  if (query.sort && query.sort !== 'featured') params.set('sort', query.sort);
  if (query.attrs) {
    for (const [key, values] of Object.entries(query.attrs)) {
      if (values.length) params.set(key, values.join(','));
    }
  }
  if (query.inStockOnly) params.set('inStock', 'true');
  if (query.page && query.page > 1) params.set('page', String(query.page));
  if (extra) {
    for (const [key, value] of Object.entries(extra)) params.set(key, String(value));
  }
  const s = params.toString();
  return s ? `?${s}` : '';
}

function isUnfilteredDiscovery(query: DiscoveryQuery, opts?: { maxPrice?: number | null }): boolean {
  const hasAttrs = Boolean(query.attrs && Object.values(query.attrs).some((v) => v.length > 0));
  return (
    !query.department &&
    !query.category &&
    !query.collection &&
    !query.q?.trim() &&
    !hasAttrs &&
    !query.inStockOnly &&
    opts?.maxPrice == null
  );
}

export type DiscoveryResult = {
  items: Product[];
  facets: Facet[];
  priceBuckets: PriceBucket[];
  page: number;
  totalPages: number;
  total: number;
  source?: 'backend' | 'fallback';
};

export async function discoverProducts(
  query: DiscoveryQuery,
  opts?: { maxPrice?: number | null; pageSize?: number },
): Promise<DiscoveryResult> {
  const extra: Record<string, string | number> = {};
  if (opts?.maxPrice != null) extra.maxPrice = opts.maxPrice;
  if (opts?.pageSize) extra.pageSize = opts.pageSize;

  try {
    const raw = await apiGet<unknown>(`/catalog/products${discoveryParams(query, extra)}`);
    if (!isValidDiscoveryResponse(raw)) {
      throw new Error('Malformed discovery payload');
    }
    const validProducts = raw.products.filter(isValidApiProduct).map(toProduct);

    // State A: Backend returned usable products.
    if (validProducts.length > 0) {
      backendPopulatedMemo = { at: Date.now(), populated: true };
      return {
        items: validProducts,
        facets: Array.isArray(raw.facets) ? raw.facets.map(toFacet) : [],
        priceBuckets: Array.isArray(raw.priceBuckets) ? raw.priceBuckets : [],
        page: raw.pagination.page,
        totalPages: raw.pagination.totalPages,
        total: raw.pagination.total,
        source: 'backend',
      };
    }

    // State D: Backend returned product rows but none passed validation.
    if (raw.products.length > 0 && validProducts.length === 0) {
      throw new Error('Backend returned products that failed schema validation');
    }

    // State B: Backend returned 0 products. Check whether the backend store
    // itself is empty vs. a legitimate 0-match filter on a populated store.
    if (isUnfilteredDiscovery(query, opts)) {
      backendPopulatedMemo = { at: Date.now(), populated: false };
      return { ...discoverFallbackProducts(query, opts), source: 'fallback' };
    }

    const populated = await isBackendCataloguePopulated();
    if (populated) {
      return {
        items: [],
        facets: Array.isArray(raw.facets) ? raw.facets.map(toFacet) : [],
        priceBuckets: Array.isArray(raw.priceBuckets) ? raw.priceBuckets : [],
        page: raw.pagination.page,
        totalPages: raw.pagination.totalPages,
        total: raw.pagination.total,
        source: 'backend',
      };
    }

    return { ...discoverFallbackProducts(query, opts), source: 'fallback' };
  } catch (error) {
    logBackendFallback('discoverProducts', error);
    return { ...discoverFallbackProducts(query, opts), source: 'fallback' };
  }
}

export async function getPublicProducts(pageSize = 48): Promise<Product[]> {
  const result = await discoverProducts({}, { pageSize });
  return result.items;
}

/**
 * Paginates across all active public products for sitemap generation.
 * Capped at 25 pages (1,200 products at pageSize=48) as a safety bound.
 */
export async function getAllPublicProducts(): Promise<Product[]> {
  const pageSize = 48;
  const first = await discoverProducts({ page: 1 }, { pageSize });
  if (first.source === 'fallback') return FALLBACK_PRODUCTS;
  const all = [...first.items];
  const maxPages = Math.min(first.totalPages, 25);
  for (let page = 2; page <= maxPages; page += 1) {
    const next = await discoverProducts({ page }, { pageSize });
    if (next.source === 'fallback') break;
    all.push(...next.items);
  }
  return all;
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const result = await discoverProducts({ collection: 'featured' }, { pageSize: limit });
  if (result.items.length > 0) return result.items.slice(0, limit);
  const all = await discoverProducts({}, { pageSize: limit });
  return all.items.slice(0, limit);
}

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const result = await discoverProducts({ sort: 'newest' }, { pageSize: limit });
  return result.items.slice(0, limit);
}

export async function getProductsByDepartment(department: DepartmentSlug, limit = 8): Promise<Product[]> {
  const result = await discoverProducts({ department }, { pageSize: limit });
  return result.items.slice(0, limit);
}

export async function getProductsByCategory(slug: string, limit = 48): Promise<Product[]> {
  const result = await discoverProducts({ category: slug }, { pageSize: limit });
  return result.items;
}

export async function getProductsByCollection(slug: string, sort?: string): Promise<Product[]> {
  const validSort =
    sort === 'price-asc' || sort === 'price-desc' || sort === 'name' || sort === 'newest' ? sort : 'featured';
  const result = await discoverProducts({ collection: slug, sort: validSort }, { pageSize: 48 });
  return result.items;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const raw = await apiGet<unknown>(`/catalog/products/${encodeURIComponent(slug)}`);
    if (!isValidApiProduct(raw)) {
      throw new Error(`Malformed product payload for slug ${slug}`);
    }
    return toProduct(raw);
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 404) {
      // Only resolve from fallback when the backend catalogue is empty or unavailable.
      const populated = await isBackendCataloguePopulated();
      if (populated) return null;
      return getFallbackProductBySlug(slug);
    }
    logBackendFallback(`product:${slug}`, error);
    return getFallbackProductBySlug(slug);
  }
}

export async function getSearchSuggestions(query: string): Promise<Suggestion[]> {
  if (query.trim().length < 2) return [];
  try {
    const raw = await apiGet<unknown>(`/catalog/suggest?q=${encodeURIComponent(query.trim())}`);
    if (Array.isArray(raw) && raw.length > 0) {
      return raw as Suggestion[];
    }
    const populated = await isBackendCataloguePopulated();
    if (populated) return [];
    return getFallbackSuggestions(query);
  } catch {
    return getFallbackSuggestions(query);
  }
}

export function getDepartmentBySlug(slug: string) {
  return departments.find((department) => department.slug === slug);
}
