import { z } from 'zod';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { Prisma } from '@prisma/client';

import { checkPublishReadiness, generateSlug, validateCatalogProduct, type PublishReadinessIssue } from '../lib/catalog.js';
import { validateAuditReason, validateInventoryAdjustment, validateRestockQuantity } from '../lib/admin.js';
import {
  assignVariantBarcode,
  generateMissingBarcodes,
  generateVariantBarcode,
  isBarcodeIssues,
  lookupVariantByBarcode,
} from '../lib/barcode.js';
import { HttpError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { generateProductVariants, previewVariantGeneration } from '../lib/variant-generation-service.js';
import { requireOperationsAccess } from '../middleware/operations.js';
import { requirePermission } from '../middleware/auth.js';
import {
  normalizeSegment,
  skuConflictFromPrismaTarget,
  validateBarcode,
  validateDictionaryCode,
  validateManualSku,
  validateSkuTemplate,
} from '../lib/sku.js';

const styleCodeField = z.string().min(2).max(10).regex(/^[A-Za-z0-9]+$/, 'Style code may only contain A-Z and 0-9.').optional();

const productSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().min(12).max(10000),
  categoryId: z.string().optional(),
  slug: z.string().min(2).max(220).optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('DRAFT'),
  styleCode: styleCodeField,
});

const productUpdateSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().min(12).max(10000).optional(),
  categoryId: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
  styleCode: z.string().min(2).max(10).regex(/^[A-Za-z0-9]+$/, 'Style code may only contain A-Z and 0-9.').nullable().optional(),
});

const variantAttributeInputSchema = z.object({
  // Flexible attribute reference (backwards-compatible):
  // - legacy: { attributeId, value } (exact value string, resolved server-side)
  // - id-based: { attributeValueId } or { attributeId, attributeValueId }
  // At least one of `value` / `attributeValueId` is required; when both are
  // present they must agree. `attributeId` is required with `value` and, when
  // supplied alongside `attributeValueId`, must own that value.
  attributeId: z.string().min(1).max(64).optional(),
  attributeValueId: z.string().min(1).max(64).optional(),
  value: z.string().min(1).max(120).optional(),
}).refine((entry) => entry.attributeValueId !== undefined || (entry.attributeId !== undefined && entry.value !== undefined), {
  message: 'Each attribute entry must provide attributeValueId, or attributeId with value.',
});

/**
 * Previous-price rule: when a previous (compare-at) price is supplied
 * alongside a selling price, it must be strictly greater — otherwise the
 * "sale" display would be incoherent. Null/omitted either side = no sale =
 * valid. Existing rows without this constraint keep working; only
 * incoherent pairs are rejected with INVALID_PRICE.
 */
export function pricePairIssue(price: number | null | undefined, compareAtPrice: number | null | undefined): string | null {
  if (price === null || price === undefined) return null;
  if (compareAtPrice === null || compareAtPrice === undefined) return null;
  if (!(compareAtPrice > price)) return 'Previous price must be higher than the selling price when both are set.';
  return null;
}

const variantSchema = z.object({
  sku: z.string().min(3).max(64),
  name: z.string().max(200).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).default('ACTIVE'),
  price: z.number().min(0),
  compareAtPrice: z.number().min(0).optional(),
  barcode: z.string().max(64).optional(),
  weight: z.number().min(0).optional(),
  attributeValues: z.array(variantAttributeInputSchema).default([]),
}).superRefine((val, ctx) => {
  const issue = pricePairIssue(val.price, val.compareAtPrice);
  if (issue) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['compareAtPrice'], message: issue });
});

const variantUpdateSchema = z.object({
  name: z.string().max(200).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  price: z.number().min(0).optional(),
  compareAtPrice: z.number().min(0).nullable().optional(),
  // SKU itself is immutable here (see PATCH handler). Barcode may be
  // attached/cleared explicitly; null clears it.
  barcode: z.string().max(64).nullable().optional(),
}).superRefine((val, ctx) => {
  const issue = pricePairIssue(val.price, val.compareAtPrice);
  if (issue) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['compareAtPrice'], message: issue });
});

const generateVariantsSchema = z.object({
  // Attribute key = attribute id or slug; values = attribute-value ids or
  // exact value strings. Empty object => single default variant.
  attributes: z.record(z.string().min(1).max(120), z.array(z.string().min(1).max(120)).max(50)).default({}),
  // Explicit commercially-valid subset; combinations outside it are skipped.
  allowList: z.array(z.record(z.string().min(1).max(120), z.string().min(1).max(120))).max(300).optional(),
  // Null priceOverride inherits the product basePrice at display time.
  price: z.number().min(0).optional(),
  compareAtPrice: z.number().min(0).optional(),
  brandCode: z.string().min(2).max(6).regex(/^[A-Za-z0-9]+$/, 'Brand code may only contain A-Z and 0-9.').optional(),
  brandValueId: z.string().optional(),
  categoryCode: z.string().min(2).max(5).regex(/^[A-Za-z0-9]+$/, 'Category code may only contain A-Z and 0-9.').optional(),
  styleCode: styleCodeField,
  // Dry run validates + previews SKUs without persisting (Phase 3 UI seam).
  dryRun: z.boolean().default(false),
}).superRefine((val, ctx) => {
  const issue = pricePairIssue(val.price, val.compareAtPrice);
  if (issue) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['compareAtPrice'], message: issue });
});

const variantBatchSchema = z.object({
  // Bulk price/status update for the variant matrix (Phase 3): one request
  // instead of N per-variant PATCH calls. Every id must belong to the product.
  variants: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().max(200).optional(),
        status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
        price: z.number().min(0).optional(),
        compareAtPrice: z.number().min(0).nullable().optional(),
      }),
    )
    .min(1)
    .max(300),
}).superRefine((val, ctx) => {
  val.variants.forEach((item, index) => {
    const issue = pricePairIssue(item.price, item.compareAtPrice);
    if (issue) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['variants', index, 'compareAtPrice'], message: issue });
  });
});

const barcodeAssignSchema = z.object({
  barcode: z.string().min(1).max(48),
  // Explicit standard; omitted => detected (EAN-13 → UPC-A → CODE128).
  type: z.enum(['EAN13', 'UPC_A', 'CODE128', 'CODE39']).optional(),
  source: z.enum(['INTERNAL', 'MANUFACTURER', 'SUPPLIER', 'IMPORTED', 'MANUAL']).default('MANUAL'),
  // Replacement is never silent: explicit flag + audit reason required.
  replace: z.boolean().default(false),
  reason: z.string().min(3).max(200).optional(),
});

const restockSchema = z.object({
  quantity: z.number().int().min(1).max(100000),
  lowStockThreshold: z.number().int().min(0).max(100000).optional(),
  reason: z.string().min(3).max(200).default('RESTOCK'),
});

const adjustSchema = z.object({
  delta: z.number().int().min(-100000).max(100000).refine((v) => v !== 0, 'Adjustment delta cannot be zero.'),
  reason: z.string().min(3).max(200),
});

const categorySchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140).optional(),
  description: z.string().max(2000).optional(),
  parentId: z.string().nullable().optional(),
  // SKU foundation: stable short code + category-specific template (admin-managed).
  code: z.string().min(2).max(5).regex(/^[A-Za-z0-9]+$/, 'Category code may only contain A-Z and 0-9.').optional(),
  skuTemplate: z.string().min(1).max(120).optional(),
});

const collectionSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('DRAFT'),
});

const attributeSchema = z.object({
  name: z.string().min(2).max(120),
  type: z.string().min(2).max(40).default('STRING'),
});

const attributeValueSchema = z.object({
  value: z.string().min(1).max(120),
  // SKU foundation: stable short code for SKU segments (admin-managed).
  code: z.string().min(1).max(6).regex(/^[A-Za-z0-9]+$/, 'Code may only contain A-Z and 0-9.').optional(),
});

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(100).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().trim().max(120).optional(),
});

type AuthedRequest = FastifyRequest & { user?: { id: string } };

function actorId(request: FastifyRequest): string {
  const user = (request as AuthedRequest).user;
  if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.');
  return user.id;
}

function auditMeta(request: FastifyRequest) {
  return { ipAddress: request.ip, userAgent: request.headers['user-agent']?.slice(0, 300) };
}

type ResolvedVariantMapping = { attributeId: string; attributeValueId: string; value: string };

/**
 * Resolve flexible manual-variant attribute input to concrete
 * VariantAttributeValue rows. Never auto-creates attributes or values:
 * unknown IDs / (attributeId, value) pairs are rejected, cross-attribute
 * mismatches are rejected, and each attribute may appear at most once per
 * variant. Throws HttpError (400) on any invalid mapping.
 */
async function resolveVariantAttributeMappings(
  entries: Array<{ attributeId?: string; attributeValueId?: string; value?: string }>,
): Promise<ResolvedVariantMapping[]> {
  if (entries.length === 0) {
    throw new HttpError(400, 'VARIANT_ATTRIBUTES_REQUIRED', 'A variant must include at least one attribute mapping.');
  }
  const seenAttributes = new Set<string>();
  const resolved: ResolvedVariantMapping[] = [];
  for (const entry of entries) {
    let record: { id: string; attributeId: string; value: string } | null = null;
    if (entry.attributeValueId !== undefined) {
      record = await prisma.attributeValue.findUnique({ where: { id: entry.attributeValueId } });
      if (!record) {
        throw new HttpError(400, 'ATTRIBUTE_VALUE_NOT_FOUND', `Unknown attribute value: ${entry.attributeValueId}.`);
      }
      if (entry.attributeId !== undefined && record.attributeId !== entry.attributeId) {
        throw new HttpError(400, 'INVALID_VARIANT_ATTRIBUTES', 'The attribute value does not belong to the given attribute.');
      }
      if (entry.value !== undefined && record.value !== entry.value) {
        throw new HttpError(400, 'INVALID_VARIANT_ATTRIBUTES', 'The attribute value text does not match the given value.');
      }
    } else {
      // Legacy { attributeId, value }: exact-match resolution only.
      record = await prisma.attributeValue.findFirst({
        where: { attributeId: entry.attributeId as string, value: entry.value as string },
      });
      if (!record) {
        throw new HttpError(400, 'ATTRIBUTE_VALUE_NOT_FOUND', `Unknown attribute value '${entry.value}' for this attribute.`);
      }
    }
    if (seenAttributes.has(record.attributeId)) {
      throw new HttpError(400, 'DUPLICATE_VARIANT_ATTRIBUTES', 'Each attribute may appear only once per variant.');
    }
    seenAttributes.add(record.attributeId);
    resolved.push({ attributeId: record.attributeId, attributeValueId: record.id, value: record.value });
  }
  return resolved;
}

function variantCombinationKey(mappings: Array<{ attributeId: string; attributeValueId: string }>): string {
  return mappings.map((mapping) => `${mapping.attributeId}:${mapping.attributeValueId}`).sort().join('|');
}

function conflict(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    // Deterministic SKU/barcode/code conflicts surface actionable codes so
    // admins can correct the colliding component (never silent `-01` suffixes).
    const mapped = skuConflictFromPrismaTarget(error.meta?.target);
    if (mapped) throw new HttpError(409, mapped.code, mapped.message);
    throw new HttpError(409, 'ALREADY_EXISTS', 'A record with these unique details already exists.');
  }
  throw error;
}

export async function catalogueRoutes(app: FastifyInstance) {
  // Public storefront catalogue lives in routes/storefront.ts (Phase E).
  // This module owns admin catalogue management + inventory operations.

  // ---- Admin product management (operations staff only) ----

  app.get('/admin/products', { preHandler: [requireOperationsAccess, requirePermission('products.read')] }, async (request) => {
    const query = paginationSchema.extend({
      status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
      categoryId: z.string().optional(),
    }).parse(request.query);
    const where: Prisma.ProductWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.search) where.OR = [{ name: { contains: query.search, mode: 'insensitive' } }, { slug: { contains: query.search, mode: 'insensitive' } }];
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: { select: { id: true, name: true, slug: true } }, variants: { select: { id: true, sku: true, status: true, priceOverride: true } }, _count: { select: { variants: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      prisma.product.count({ where }),
    ]);
    return { success: true, data: { products, pagination: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) } } };
  });

  app.post('/admin/products', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const payload = productSchema.parse(request.body);
    const safeSlug = payload.slug ? generateSlug(payload.slug) : generateSlug(payload.name);
    // Creating directly ACTIVE is a publish transition: no variants or media
    // can exist yet, so readiness can never hold — reject with structured
    // issues instead of persisting a publishable-in-name-only product.
    if (payload.status === 'ACTIVE') {
      const issues = checkPublishReadiness({
        name: payload.name,
        slug: safeSlug,
        categoryId: payload.categoryId,
        description: payload.description,
        variants: [],
        imageCount: 0,
        hasPrimaryImage: false,
      });
      throw new HttpError(400, 'PRODUCT_NOT_READY_FOR_PUBLISH', 'Product is not ready for publishing.', { issues });
    }
    try {
      const product = await prisma.product.create({
        data: {
          name: payload.name.trim(),
          slug: safeSlug,
          description: payload.description.trim(),
          categoryId: payload.categoryId,
          status: payload.status,
          styleCode: payload.styleCode ? normalizeSegment(payload.styleCode) : null,
        },
      });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'PRODUCT_CREATED', entity: 'Product', entityId: product.id, ...auditMeta(request) } });
      return { success: true, data: product };
    } catch (error) {
      conflict(error);
    }
  });

  app.patch('/admin/products/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const payload = productUpdateSchema.parse(request.body);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    // Publish transitions (any non-ACTIVE → ACTIVE) are readiness-gated
    // server-side: the UI checklist is advisory only and must not be
    // bypassable by a modified client. The check and the status flip run in
    // one transaction, so a failed check changes nothing.
    const isPublishTransition = payload.status === 'ACTIVE' && existing.status !== 'ACTIVE';
    try {
      // SKU immutability: editing name/description/category/styleCode never
      // rewrites existing variant SKUs. Variants keep the SKU (and template
      // version) they were created with; only explicit variant operations
      // may archive/replace them.
      const product = await prisma.$transaction(async (client) => {
        if (isPublishTransition) {
          const state = await client.product.findUnique({
            where: { id },
            include: {
              variants: {
                where: { status: 'ACTIVE' },
                include: { variantAttributeValues: { include: { attributeValue: true } } },
              },
              images: { select: { id: true, isPrimary: true } },
            },
          });
          if (!state) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
          const issues: PublishReadinessIssue[] = checkPublishReadiness({
            name: payload.name ?? state.name,
            slug: state.slug,
            categoryId: (payload.categoryId === null ? null : (payload.categoryId ?? state.categoryId)) ?? undefined,
            description: payload.description ?? state.description ?? '',
            variants: state.variants.map((variant) => ({
              sku: variant.sku,
              price: Number(variant.priceOverride ?? 0),
              status: 'ACTIVE' as const,
              attributeValues: variant.variantAttributeValues.map((mapping) => ({
                attributeId: mapping.attributeId,
                value: mapping.attributeValue.value,
              })),
            })),
            imageCount: state.images.length,
            hasPrimaryImage: state.images.some((image) => image.isPrimary),
          });
          if (issues.length > 0) {
            // Audited outside the transaction (this throw rolls the txn back,
            // so a failed check provably changes nothing).
            throw new HttpError(400, 'PRODUCT_NOT_READY_FOR_PUBLISH', 'Product is not ready for publishing.', { issues });
          }
        }
        return client.product.update({
          where: { id },
          data: {
            name: payload.name?.trim(),
            description: payload.description?.trim(),
            categoryId: payload.categoryId === null ? null : payload.categoryId,
            status: payload.status,
            styleCode: payload.styleCode === null ? null : payload.styleCode ? normalizeSegment(payload.styleCode) : undefined,
          },
        });
      });
      await prisma.auditLog.create({
        data: {
          actorId: actorId(request),
          action: payload.status === 'ARCHIVED' && existing.status !== 'ARCHIVED' ? 'PRODUCT_ARCHIVED' : 'PRODUCT_UPDATED',
          entity: 'Product',
          entityId: id,
          before: { status: existing.status } as Prisma.InputJsonValue,
          after: { status: product.status } as Prisma.InputJsonValue,
          ...auditMeta(request),
        },
      });
      return { success: true, data: product };
    } catch (error) {
      if (error instanceof HttpError && error.code === 'PRODUCT_NOT_READY_FOR_PUBLISH') {
        await prisma.auditLog.create({
          data: { actorId: actorId(request), action: 'PRODUCT_UPDATED', entity: 'Product', entityId: id, after: { status: existing.status, publishRejected: true, issues: (error.details as { issues?: unknown } | undefined)?.issues ?? [] } as Prisma.InputJsonValue, ...auditMeta(request) },
        });
      }
      conflict(error);
    }
  });

  // ---- Draft persistence (Objective C) ----
  //
  // Server-backed autosave target for the creation workspace. The schema
  // deliberately excludes `status`: a draft save can never publish, archive,
  // or otherwise transition the product — publishing flows through the
  // gated PATCH above. `expectedUpdatedAt` gives autosave optimistic
  // concurrency: stale writes get 409 + canonical state, never silent
  // overwrites. Media/variants persist immediately through their own
  // endpoints and are never touched here (no duplicate writes).

  const productDraftUpdateSchema = z.object({
    name: z.string().min(2).max(200).optional(),
    description: z.string().min(12).max(10000).optional(),
    categoryId: z.string().min(1).nullable().optional(),
    expectedUpdatedAt: z.string().datetime().optional(),
  });

  app.patch('/admin/products/:id/draft', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const payload = productDraftUpdateSchema.parse(request.body);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    if (
      payload.expectedUpdatedAt &&
      new Date(payload.expectedUpdatedAt).getTime() !== existing.updatedAt.getTime()
    ) {
      throw new HttpError(409, 'DRAFT_CONFLICT', 'This draft was updated elsewhere. Reload for the latest version.', {
        product: existing,
      });
    }
    try {
      const product = await prisma.product.update({
        where: { id },
        data: {
          name: payload.name?.trim(),
          description: payload.description?.trim(),
          categoryId: payload.categoryId === null ? null : payload.categoryId,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: actorId(request), action: 'PRODUCT_UPDATED', entity: 'Product', entityId: id, after: { draft: true } as Prisma.InputJsonValue, ...auditMeta(request) },
      });
      return { success: true, data: product };
    } catch (error) {
      conflict(error);
    }
  });

  app.post('/admin/products/:productId/variants', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId } = request.params as { productId: string };
    const payload = variantSchema.parse(request.body);

    // Manual SKU foundation: normalize + validate format/uniqueness-shape here;
    // the DB unique constraint remains the final authority (see conflict()).
    const skuCheck = validateManualSku(payload.sku);
    if (!skuCheck.ok) {
      throw new HttpError(400, 'INVALID_SKU', skuCheck.errors.map((e) => e.message).join('; '));
    }
    const normalizedSku = skuCheck.value;
    let normalizedBarcode: string | null = null;
    if (payload.barcode !== undefined && payload.barcode.trim() !== '') {
      const barcodeCheck = validateBarcode(payload.barcode);
      if (!barcodeCheck.ok) {
        throw new HttpError(400, 'INVALID_SKU_COMPONENT', barcodeCheck.errors.map((e) => e.message).join('; '));
      }
      normalizedBarcode = barcodeCheck.value;
    }

    const product = await prisma.product.findUnique({ where: { id: productId }, include: { category: { select: { skuTemplateVersion: true } } } });
    if (!product) {
      throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    }

    // Attribute mappings are resolved + validated BEFORE any write, so an
    // invalid mapping can never leave a mapping-less variant behind. This
    // requires mappings for every manual variant (any status) — the publish
    // readiness gate alone is not sufficient, because it only inspects
    // ACTIVE variants at publish time.
    const resolvedMappings = await resolveVariantAttributeMappings(payload.attributeValues);

    // Duplicate combination check against existing variants of this product.
    // The DB @@unique on [variantId, attributeId, attributeValueId] guards
    // per-row integrity; this cross-variant check gives an actionable 409.
    // SKU precedence: a reused SKU reports SKU_ALREADY_EXISTS (matching the
    // pre-existing P2002 mapping) even when the attributes also collide, so
    // existing consumers keying on that code keep working. The DB unique
    // constraint remains the final authority for races.
    const skuTaken = await prisma.productVariant.findUnique({ where: { sku: normalizedSku }, select: { id: true } });
    if (skuTaken) {
      throw new HttpError(409, 'SKU_ALREADY_EXISTS', 'This SKU already exists. Correct the conflicting codes or use a distinct style/model code.');
    }
    const newCombinationKey = variantCombinationKey(resolvedMappings);
    const siblingMappings = await prisma.variantAttributeValue.findMany({
      where: { variant: { productId } },
      select: { variantId: true, attributeId: true, attributeValueId: true },
    });
    const siblingKeys = new Map<string, string[]>();
    for (const mapping of siblingMappings) {
      const list = siblingKeys.get(mapping.variantId) ?? [];
      list.push(`${mapping.attributeId}:${mapping.attributeValueId}`);
      siblingKeys.set(mapping.variantId, list);
    }
    for (const parts of siblingKeys.values()) {
      if (parts.sort().join('|') === newCombinationKey) {
        throw new HttpError(409, 'DUPLICATE_VARIANT_COMBINATION', 'A variant with this attribute combination already exists for this product.');
      }
    }

    // Variant creation gates on variant-level publish readiness (sku, price,
    // attributes, product basics) — not on media. Media is required before
    // *publishing* (validateCatalogProduct), and images can only exist after
    // the product exists, so requiring media here would make the first
    // variant impossible to create. Pass the product's real image count.
    const imageCount = await prisma.productImage.count({ where: { productId } });
    const validation = validateCatalogProduct({
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId ?? undefined,
      description: product.description ?? '',
      variants: [
        {
          sku: normalizedSku,
          price: payload.price,
          status: payload.status,
          attributeValues: resolvedMappings.map((mapping) => ({ attributeId: mapping.attributeId, value: mapping.value })),
        },
      ],
      images: Array.from({ length: imageCount }, (_, i) => ({ url: `existing-image-${i}` })),
    });
    const variantOnlyErrors = validation.ok
      ? []
      : validation.errors.filter((e) => e !== 'Product media is required before publishing.');
    if (variantOnlyErrors.length > 0) {
      throw new HttpError(400, 'PRODUCT_NOT_PUBLISHABLE', variantOnlyErrors.join('; '));
    }
    // Intentional: media errors are ignored here. Media is a publish-time
    // requirement (checkPublishReadiness on PATCH status→ACTIVE), not a
    // variant-creation requirement — the first variant must be creatable on
    // an imageless draft.

    try {
      // Transaction safety: variant + attribute mappings + zeroed inventory +
      // structured audit persist atomically. Any mapping/SKU failure rolls
      // back the whole transaction, so a variant without its mappings can
      // never be left behind. Concurrent duplicate SKUs are rejected by the
      // DB unique constraint (P2002 -> 409 SKU_ALREADY_EXISTS).
      const actor = actorId(request);
      const variant = await prisma.$transaction(async (client) => {
        const created = await client.productVariant.create({
          data: {
            productId,
            sku: normalizedSku,
            name: payload.name?.trim() ?? normalizedSku,
            status: payload.status,
            priceOverride: payload.price,
            compareAtPrice: payload.compareAtPrice ?? null,
            isDefault: false,
            barcode: normalizedBarcode,
            skuTemplateVersion: product.category?.skuTemplateVersion ?? 1,
          },
        });
        for (const mapping of resolvedMappings) {
          await client.variantAttributeValue.create({
            data: { variantId: created.id, attributeId: mapping.attributeId, attributeValueId: mapping.attributeValueId },
          });
        }
        await client.inventory.create({ data: { variantId: created.id, quantityOnHand: 0, quantityReserved: 0, lowStockThreshold: 5 } });
        // Structured VARIANT_CREATED audit (same action the generate flow
        // emits; no new enum value, no migration). The `after` payload is
        // additive: existing consumers key on action/entity/entityId, which
        // are unchanged. Contains ids + display values only — no secrets/PII.
        await client.auditLog.create({
          data: {
            actorId: actor,
            action: 'VARIANT_CREATED',
            entity: 'ProductVariant',
            entityId: created.id,
            after: {
              entity: 'ProductVariant',
              productId,
              operation: 'VARIANT_CREATED',
              variantId: created.id,
              sku: created.sku,
              price: payload.price,
              status: created.status,
              attributeMappings: resolvedMappings,
            } as Prisma.InputJsonValue,
            ...auditMeta(request),
          },
        });
        return client.productVariant.findUniqueOrThrow({
          where: { id: created.id },
          include: {
            inventory: true,
            variantAttributeValues: { include: { attribute: true, attributeValue: true } },
          },
        });
      });
      return { success: true, data: variant };
    } catch (error) {
      conflict(error);
    }
  });

  app.post('/admin/products/:productId/variants/generate', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId } = request.params as { productId: string };
    const payload = generateVariantsSchema.parse(request.body);
    // Bulk domain operation: one request generates N variants atomically
    // (all-or-nothing transaction) instead of N independent HTTP calls.
    // Existing combinations are reported, never duplicated; foreign SKU
    // collisions abort with 409 SKU_ALREADY_EXISTS (never silent suffixes).
    const result = payload.dryRun
      ? await previewVariantGeneration(productId, { productId, ...payload })
      : await generateProductVariants(productId, { productId, ...payload }, actorId(request));
    return { success: true, data: result };
  });

  app.patch('/admin/products/:productId/variants/:variantId', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId, variantId } = request.params as { productId: string; variantId: string };
    const payload = variantUpdateSchema.parse(request.body);
    const existing = await prisma.productVariant.findFirst({ where: { id: variantId, productId } });
    if (!existing) throw new HttpError(404, 'VARIANT_NOT_FOUND', 'Product variant not found.');
    // Partial-update pair check: a staged price (or compare-at) is validated
    // against the persisted counterpart, so a price edit cannot strand an
    // incoherent pair. Established pairs are never rewritten here.
    {
      const resultingPrice = payload.price !== undefined
        ? payload.price
        : existing.priceOverride === null ? null : Number(existing.priceOverride);
      const resultingCompare = payload.compareAtPrice !== undefined
        ? payload.compareAtPrice
        : existing.compareAtPrice === null ? null : Number(existing.compareAtPrice);
      const issue = pricePairIssue(resultingPrice, resultingCompare);
      if (issue) throw new HttpError(400, 'INVALID_PRICE', issue);
    }
    // SKU immutability: sku is not accepted by variantUpdateSchema, so even a
    // locked variant (orders/movements exist) keeps its SKU here. Only name,
    // status, pricing and barcode may change explicitly.
    if (payload.barcode !== undefined && payload.barcode !== null && payload.barcode.trim() !== '') {
      const barcodeCheck = validateBarcode(payload.barcode);
      if (!barcodeCheck.ok) {
        throw new HttpError(400, 'INVALID_SKU_COMPONENT', barcodeCheck.errors.map((e) => e.message).join('; '));
      }
    }
    const priceChanged = payload.price !== undefined && Number(existing.priceOverride ?? 0) !== payload.price;
    const barcodeData =
      payload.barcode === null
        ? { barcode: null as string | null }
        : payload.barcode === undefined || payload.barcode.trim() === ''
          ? {}
          : { barcode: payload.barcode.trim() };
    let variant: Prisma.ProductVariantGetPayload<Record<string, never>>;
    try {
      variant = await prisma.productVariant.update({
        where: { id: variantId },
        data: {
          name: payload.name?.trim(),
          status: payload.status,
          priceOverride: payload.price,
          compareAtPrice: payload.compareAtPrice === null ? null : payload.compareAtPrice,
          ...barcodeData,
        },
      });
    } catch (error) {
      conflict(error);
    }
    await prisma.auditLog.create({
      data: {
        actorId: actorId(request),
        action: priceChanged ? 'PRICE_CHANGED' : 'VARIANT_UPDATED',
        entity: 'ProductVariant',
        entityId: variantId,
        before: { price: Number(existing.priceOverride ?? 0), status: existing.status } as Prisma.InputJsonValue,
        after: { price: Number(variant.priceOverride ?? 0), status: variant.status } as Prisma.InputJsonValue,
        ...auditMeta(request),
      },
    });
    return { success: true, data: variant };
  });

  app.patch('/admin/products/:productId/variants', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId } = request.params as { productId: string };
    const payload = variantBatchSchema.parse(request.body);
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.deletedAt) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    const ids = [...new Set(payload.variants.map((item) => item.id))];
    if (ids.length !== payload.variants.length) {
      throw new HttpError(400, 'DUPLICATE_VARIANT', 'Each variant may appear only once in a batch update.');
    }
    const existing = await prisma.productVariant.findMany({ where: { id: { in: ids }, productId } });
    if (existing.length !== ids.length) {
      throw new HttpError(404, 'VARIANT_NOT_FOUND', 'One or more variants were not found for this product.');
    }
    const beforeById = new Map(existing.map((row) => [row.id, row]));
    // Same partial-update pair check per batch row (staged side vs persisted
    // counterpart). Rejected rows fail the whole transaction — no partial writes.
    for (const item of payload.variants) {
      const before = beforeById.get(item.id);
      const resultingPrice = item.price !== undefined
        ? item.price
        : before?.priceOverride === null || before?.priceOverride === undefined ? null : Number(before.priceOverride);
      const resultingCompare = item.compareAtPrice !== undefined
        ? item.compareAtPrice
        : before?.compareAtPrice === null || before?.compareAtPrice === undefined ? null : Number(before.compareAtPrice);
      const issue = pricePairIssue(resultingPrice, resultingCompare);
      if (issue) throw new HttpError(400, 'INVALID_PRICE', `Variant ${item.id}: ${issue}`);
    }
    try {
      // One transaction: all rows update together or none do. SKU and barcode
      // stay immutable here (same boundary as the single-variant PATCH).
      const updated = await prisma.$transaction(async (client) => {
        const rows: Prisma.ProductVariantGetPayload<Record<string, never>>[] = [];
        for (const item of payload.variants) {
          const row = await client.productVariant.update({
            where: { id: item.id },
            data: {
              name: item.name?.trim(),
              status: item.status,
              priceOverride: item.price,
              compareAtPrice: item.compareAtPrice === null ? null : item.compareAtPrice,
            },
          });
          const before = beforeById.get(item.id);
          const priceChanged = item.price !== undefined && Number(before?.priceOverride ?? 0) !== item.price;
          await client.auditLog.create({
            data: {
              actorId: actorId(request),
              action: priceChanged ? 'PRICE_CHANGED' : 'VARIANT_UPDATED',
              entity: 'ProductVariant',
              entityId: item.id,
              before: { price: Number(before?.priceOverride ?? 0), status: before?.status } as Prisma.InputJsonValue,
              after: { price: Number(row.priceOverride ?? 0), status: row.status } as Prisma.InputJsonValue,
              ...auditMeta(request),
            },
          });
          rows.push(row);
        }
        return rows;
      });
      return { success: true, data: updated };
    } catch (error) {
      conflict(error);
    }
  });

  // ---- Barcode operations (Phase 5, operations staff only) ----
  // SKU stays the business identifier; barcode is the machine-readable
  // operational key on the same ProductVariant. Generation is
  // server-authoritative; the database unique constraint wins races.

  app.post('/admin/products/:productId/variants/:variantId/barcode/generate', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId, variantId } = request.params as { productId: string; variantId: string };
    const result = await generateVariantBarcode(productId, variantId, actorId(request));
    return { success: true, data: result };
  });

  app.post('/admin/products/:productId/variants/:variantId/barcode/assign', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId, variantId } = request.params as { productId: string; variantId: string };
    const payload = barcodeAssignSchema.parse(request.body);
    const result = await assignVariantBarcode(productId, variantId, payload.barcode, payload.source, actorId(request), {
      type: payload.type,
      replace: payload.replace,
      reason: payload.reason,
    });
    return { success: true, data: result };
  });

  app.post('/admin/products/:productId/variants/barcodes/generate-missing', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId } = request.params as { productId: string };
    const payload = z.object({ limit: z.number().int().min(1).max(100).default(100) }).parse(request.body ?? {});
    // Bulk generation never overwrites: only barcode-less variants qualify.
    const result = await generateMissingBarcodes(productId, actorId(request), payload.limit);
    return { success: true, data: result };
  });

  // ---- Admin inventory operations (operations staff only) ----

  app.get('/admin/inventory/lookup', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    // Scanner/keyboard lookup: barcode (grouping tolerant) → variant + SKU +
    // inventory. Unknown codes 404 with safe next steps (never auto-create).
    const query = z.object({ barcode: z.string().min(1).max(64) }).parse(request.query);
    try {
      return { success: true, data: await lookupVariantByBarcode(query.barcode) };
    } catch (error) {
      if (isBarcodeIssues(error)) {
        const code = error.issues[0]?.code ?? 'BARCODE_NOT_FOUND';
        throw new HttpError(code === 'BARCODE_NOT_FOUND' ? 404 : 400, code, error.issues.map((issue) => issue.message).join(' '));
      }
      throw error;
    }
  });

  app.get('/admin/inventory', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    const query = paginationSchema.extend({
      lowStock: z.coerce.boolean().optional(),
      outOfStock: z.coerce.boolean().optional(),
    }).parse(request.query);
    const where: Prisma.InventoryWhereInput = {};
    if (query.search) where.variant = { OR: [{ sku: { contains: query.search, mode: 'insensitive' } }, { barcode: { contains: query.search, mode: 'insensitive' } }, { product: { name: { contains: query.search, mode: 'insensitive' } } }] };
    if (query.lowStock || query.outOfStock) {
      const rows = await prisma.inventory.findMany({
        where,
        include: { variant: { include: { product: { select: { id: true, name: true, slug: true, status: true } } } } },
        orderBy: { updatedAt: 'desc' },
      });
      const filtered = rows
        .map((row) => ({ ...row, availableQuantity: row.quantityOnHand - row.quantityReserved }))
        .filter((row) => {
          if (query.outOfStock) return row.availableQuantity <= 0;
          return row.availableQuantity > 0 && row.availableQuantity <= row.lowStockThreshold;
        });
      const start = (query.page - 1) * query.pageSize;
      const paged = filtered.slice(start, start + query.pageSize);
      return {
        success: true,
        data: {
          inventory: paged,
          pagination: {
            page: query.page,
            pageSize: query.pageSize,
            total: filtered.length,
            totalPages: Math.max(1, Math.ceil(filtered.length / query.pageSize)),
          },
        },
      };
    }

    const [rows, total] = await Promise.all([
      prisma.inventory.findMany({
        where,
        include: { variant: { include: { product: { select: { id: true, name: true, slug: true, status: true } } } } },
        orderBy: { updatedAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      prisma.inventory.count({ where }),
    ]);
    const inventory = rows.map((row) => ({ ...row, availableQuantity: row.quantityOnHand - row.quantityReserved }));
    return {
      success: true,
      data: {
        inventory,
        pagination: {
          page: query.page,
          pageSize: query.pageSize,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
        },
      },
    };
  });

  app.get('/admin/inventory/movements', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    const query = paginationSchema.extend({
      movementType: z.string().max(20).optional(),
      variantId: z.string().optional(),
    }).parse(request.query);
    const where: Prisma.InventoryMovementWhereInput = {};
    if (query.movementType) where.movementType = query.movementType as Prisma.EnumInventoryMovementTypeFilter['equals'];
    if (query.variantId) where.variantId = query.variantId;
    if (query.search) where.OR = [{ reason: { contains: query.search, mode: 'insensitive' } }, { referenceId: { contains: query.search } }];
    const [movements, total] = await Promise.all([
      prisma.inventoryMovement.findMany({ where, include: { variant: { select: { id: true, sku: true, product: { select: { name: true } } } } }, orderBy: { createdAt: 'desc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      prisma.inventoryMovement.count({ where }),
    ]);
    return { success: true, data: { movements, pagination: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) } } };
  });

  app.get('/admin/inventory/reservations', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    const query = paginationSchema.extend({
      status: z.enum(['ACTIVE', 'CONVERTED', 'RELEASED', 'EXPIRED']).optional(),
    }).parse(request.query);
    const where: Prisma.InventoryReservationWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.search) where.OR = [{ orderId: { contains: query.search } }, { variant: { sku: { contains: query.search, mode: 'insensitive' } } }];
    const [reservations, total] = await Promise.all([
      prisma.inventoryReservation.findMany({ where, include: { variant: { select: { id: true, sku: true } }, order: { select: { id: true, orderNumber: true } } }, orderBy: { createdAt: 'desc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      prisma.inventoryReservation.count({ where }),
    ]);
    return { success: true, data: { reservations, pagination: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) } } };
  });

  app.post('/admin/inventory/:variantId/restock', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    const { variantId } = request.params as { variantId: string };
    const payload = restockSchema.parse(request.body);
    validateRestockQuantity(payload.quantity);
    const reason = validateAuditReason(payload.reason);
    const actor = actorId(request);
    const updated = await prisma.$transaction(async (client) => {
      const inventory = await client.inventory.findUnique({ where: { variantId } });
      if (!inventory) throw new HttpError(404, 'INVENTORY_NOT_FOUND', 'Inventory record not found.');
      const result = await client.inventory.update({
        where: { variantId },
        data: {
          quantityOnHand: { increment: payload.quantity },
          lowStockThreshold: payload.lowStockThreshold ?? inventory.lowStockThreshold,
        },
      });
      await client.inventoryMovement.create({
        data: { variantId, movementType: 'IN', quantity: payload.quantity, reason: reason.slice(0, 120), note: 'Restocked via admin inventory action.', actorId: actor },
      });
      return result;
    });
    await prisma.auditLog.create({ data: { actorId: actor, action: 'INVENTORY_ADJUSTED', entity: 'Inventory', entityId: variantId, after: { operation: 'RESTOCK', quantity: payload.quantity } as Prisma.InputJsonValue, ...auditMeta(request) } });
    return { success: true, data: updated };
  });

  app.post('/admin/inventory/restock-batch', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    // Bulk restock for the variant matrix (Phase 3): one transactional request
    // instead of N per-variant restocks. Same validation as single restock.
    const payload = z
      .object({
        reason: z.string().min(3).max(200).default('RESTOCK'),
        items: z
          .array(
            z.object({
              variantId: z.string(),
              quantity: z.number().int().min(1).max(100000),
              lowStockThreshold: z.number().int().min(0).max(100000).optional(),
            }),
          )
          .min(1)
          .max(100),
      })
      .parse(request.body);
    validateRestockQuantity(Math.max(...payload.items.map((item) => item.quantity)));
    const reason = validateAuditReason(payload.reason);
    const actor = actorId(request);
    const ids = payload.items.map((item) => item.variantId);
    if (new Set(ids).size !== ids.length) {
      throw new HttpError(400, 'DUPLICATE_VARIANT', 'Each variant may appear only once in a batch restock.');
    }
    const updated = await prisma.$transaction(async (client) => {
      const rows = [];
      for (const item of payload.items) {
        const inventory = await client.inventory.findUnique({ where: { variantId: item.variantId } });
        if (!inventory) throw new HttpError(404, 'INVENTORY_NOT_FOUND', `Inventory record not found for variant ${item.variantId}.`);
        const result = await client.inventory.update({
          where: { variantId: item.variantId },
          data: {
            quantityOnHand: { increment: item.quantity },
            lowStockThreshold: item.lowStockThreshold ?? inventory.lowStockThreshold,
          },
        });
        await client.inventoryMovement.create({
          data: { variantId: item.variantId, movementType: 'IN', quantity: item.quantity, reason: reason.slice(0, 120), note: 'Restocked via batch variant-matrix action.', actorId: actor },
        });
        rows.push(result);
      }
      return rows;
    });
    await prisma.auditLog.create({
      data: {
        actorId: actor,
        action: 'INVENTORY_ADJUSTED',
        entity: 'Inventory',
        entityId: `batch:${updated.length}`,
        after: { operation: 'RESTOCK_BATCH', count: updated.length, reason } as Prisma.InputJsonValue,
        ...auditMeta(request),
      },
    });
    return { success: true, data: updated };
  });

  app.post('/admin/inventory/:variantId/adjust', { preHandler: [requireOperationsAccess, requirePermission('inventory.manage')] }, async (request) => {
    const { variantId } = request.params as { variantId: string };
    const payload = adjustSchema.parse(request.body);
    const actor = actorId(request);
    const updated = await prisma.$transaction(async (client) => {
      const inventory = await client.inventory.findUnique({ where: { variantId } });
      if (!inventory) throw new HttpError(404, 'INVENTORY_NOT_FOUND', 'Inventory record not found.');
      const nextQuantity = validateInventoryAdjustment(inventory.quantityOnHand, inventory.quantityReserved, payload.delta);
      const reason = validateAuditReason(payload.reason);
      const result = await client.inventory.update({ where: { variantId }, data: { quantityOnHand: nextQuantity } });
      await client.inventoryMovement.create({
        data: { variantId, movementType: 'ADJUSTMENT', quantity: payload.delta, reason: reason.slice(0, 120), note: 'Manual stock adjustment.', actorId: actor },
      });
      return result;
    });
    await prisma.auditLog.create({ data: { actorId: actor, action: 'INVENTORY_ADJUSTED', entity: 'Inventory', entityId: variantId, after: { operation: 'ADJUST', delta: payload.delta, reason: payload.reason } as Prisma.InputJsonValue, ...auditMeta(request) } });
    return { success: true, data: updated };
  });

  // ---- Categories / collections / attributes (operations staff only) ----

  app.get('/admin/categories', { preHandler: [requireOperationsAccess, requirePermission('products.read')] }, async () => {
    const categories = await prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: 'asc' } });
    return { success: true, data: categories };
  });

  app.post('/admin/categories', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const payload = categorySchema.parse(request.body);
    if (payload.parentId) {
      const parent = await prisma.category.findUnique({ where: { id: payload.parentId } });
      if (!parent) throw new HttpError(404, 'PARENT_CATEGORY_NOT_FOUND', 'Parent category not found.');
    }
    if (payload.code) {
      const codeCheck = validateDictionaryCode(payload.code, 'category');
      if (!codeCheck.ok) throw new HttpError(400, 'INVALID_CATEGORY_CODE', codeCheck.errors.map((e) => e.message).join('; '));
    }
    if (payload.skuTemplate) {
      const templateCheck = validateSkuTemplate(payload.skuTemplate);
      if (!templateCheck.ok) throw new HttpError(400, 'INVALID_SKU_COMPONENT', templateCheck.errors.map((e) => e.message).join('; '));
    }
    try {
      const category = await prisma.category.create({
        data: {
          name: payload.name.trim(),
          slug: generateSlug(payload.slug ?? payload.name),
          description: payload.description?.trim(),
          parentId: payload.parentId ?? null,
          code: payload.code ? normalizeSegment(payload.code) : null,
          skuTemplate: payload.skuTemplate?.trim(),
        },
      });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'CATEGORY_CREATED', entity: 'Category', entityId: category.id, ...auditMeta(request) } });
      return { success: true, data: category };
    } catch (error) {
      conflict(error);
    }
  });

  app.patch('/admin/categories/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const payload = categorySchema.partial().parse(request.body);
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
    if (payload.parentId) {
      if (payload.parentId === id) throw new HttpError(400, 'INVALID_HIERARCHY', 'A category cannot be its own parent.');
      const parent = await prisma.category.findUnique({ where: { id: payload.parentId } });
      if (!parent) throw new HttpError(404, 'PARENT_CATEGORY_NOT_FOUND', 'Parent category not found.');
    }
    if (payload.code) {
      const codeCheck = validateDictionaryCode(payload.code, 'category');
      if (!codeCheck.ok) throw new HttpError(400, 'INVALID_CATEGORY_CODE', codeCheck.errors.map((e) => e.message).join('; '));
    }
    if (payload.skuTemplate) {
      const templateCheck = validateSkuTemplate(payload.skuTemplate);
      if (!templateCheck.ok) throw new HttpError(400, 'INVALID_SKU_COMPONENT', templateCheck.errors.map((e) => e.message).join('; '));
      // Template edits never rewrite existing variant SKUs (they froze
      // skuTemplateVersion at creation). Version-bump automation is Phase 2.
    }
    try {
      const category = await prisma.category.update({
        where: { id },
        data: {
          name: payload.name?.trim(),
          slug: payload.slug ? generateSlug(payload.slug) : undefined,
          description: payload.description?.trim(),
          parentId: payload.parentId === null ? null : payload.parentId,
          code: payload.code ? normalizeSegment(payload.code) : undefined,
          skuTemplate: payload.skuTemplate?.trim(),
        },
      });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'CATEGORY_UPDATED', entity: 'Category', entityId: id, ...auditMeta(request) } });
      return { success: true, data: category };
    } catch (error) {
      conflict(error);
    }
  });

  app.get('/admin/collections', { preHandler: [requireOperationsAccess, requirePermission('products.read')] }, async () => {
    const collections = await prisma.collection.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: 'asc' } });
    return { success: true, data: collections };
  });

  app.post('/admin/collections', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const payload = collectionSchema.parse(request.body);
    try {
      const collection = await prisma.collection.create({
        data: { name: payload.name.trim(), slug: generateSlug(payload.slug ?? payload.name), description: payload.description?.trim(), status: payload.status },
      });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'COLLECTION_CREATED', entity: 'Collection', entityId: collection.id, ...auditMeta(request) } });
      return { success: true, data: collection };
    } catch (error) {
      conflict(error);
    }
  });

  app.patch('/admin/collections/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const payload = collectionSchema.partial().parse(request.body);
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'COLLECTION_NOT_FOUND', 'Collection not found.');
    try {
      const collection = await prisma.collection.update({ where: { id }, data: { name: payload.name?.trim(), slug: payload.slug ? generateSlug(payload.slug) : undefined, description: payload.description?.trim(), status: payload.status } });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'COLLECTION_UPDATED', entity: 'Collection', entityId: id, ...auditMeta(request) } });
      return { success: true, data: collection };
    } catch (error) {
      conflict(error);
    }
  });

  app.get('/admin/attributes', { preHandler: [requireOperationsAccess, requirePermission('products.read')] }, async () => {
    const attributes = await prisma.attribute.findMany({ include: { values: { orderBy: { value: 'asc' } } }, orderBy: { name: 'asc' } });
    return { success: true, data: attributes };
  });

  app.post('/admin/attributes', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const payload = attributeSchema.parse(request.body);
    try {
      const attribute = await prisma.attribute.create({ data: { name: payload.name.trim(), slug: generateSlug(payload.name), type: payload.type.trim().toUpperCase() } });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'ATTRIBUTE_CREATED', entity: 'Attribute', entityId: attribute.id, ...auditMeta(request) } });
      return { success: true, data: attribute };
    } catch (error) {
      conflict(error);
    }
  });

  app.post('/admin/attributes/:id/values', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const payload = attributeValueSchema.parse(request.body);
    const attribute = await prisma.attribute.findUnique({ where: { id } });
    if (!attribute) throw new HttpError(404, 'ATTRIBUTE_NOT_FOUND', 'Attribute not found.');
    if (payload.code) {
      const codeCheck = validateDictionaryCode(payload.code, 'generic');
      if (!codeCheck.ok) throw new HttpError(400, 'INVALID_SKU_COMPONENT', codeCheck.errors.map((e) => e.message).join('; '));
    }
    try {
      const value = await prisma.attributeValue.create({
        data: { attributeId: id, value: payload.value.trim(), code: payload.code ? normalizeSegment(payload.code) : null },
      });
      await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'ATTRIBUTE_CREATED', entity: 'Attribute', entityId: value.id, ...auditMeta(request) } });
      return { success: true, data: value };
    } catch (error) {
      conflict(error);
    }
  });

  app.patch('/admin/attributes/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const payload = z.object({ name: z.string().min(2).max(120).optional(), type: z.string().min(2).max(40).optional() }).parse(request.body);
    const existing = await prisma.attribute.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'ATTRIBUTE_NOT_FOUND', 'Attribute not found.');
    // Slug is immutable: it anchors variant mappings and public facet keys.
    const attribute = await prisma.attribute.update({
      where: { id },
      data: { name: payload.name?.trim(), type: payload.type?.trim().toUpperCase() },
      include: { values: { orderBy: { value: 'asc' } } },
    });
    await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'ATTRIBUTE_UPDATED', entity: 'Attribute', entityId: id, ...auditMeta(request) } });
    return { success: true, data: attribute };
  });

  app.delete('/admin/attributes/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.attribute.findUnique({ where: { id }, include: { _count: { select: { values: true } } } });
    if (!existing) throw new HttpError(404, 'ATTRIBUTE_NOT_FOUND', 'Attribute not found.');
    const inUse = await prisma.variantAttributeValue.count({ where: { attributeId: id } });
    if (inUse > 0) {
      throw new HttpError(409, 'ATTRIBUTE_IN_USE', 'This attribute is used by product variants and cannot be deleted.');
    }
    await prisma.attribute.delete({ where: { id } });
    await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'ATTRIBUTE_DELETED', entity: 'Attribute', entityId: id, ...auditMeta(request) } });
    return { success: true, data: { deleted: true } };
  });

  app.delete('/admin/attributes/values/:valueId', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { valueId } = request.params as { valueId: string };
    const existing = await prisma.attributeValue.findUnique({ where: { id: valueId } });
    if (!existing) throw new HttpError(404, 'ATTRIBUTE_VALUE_NOT_FOUND', 'Attribute value not found.');
    const inUse = await prisma.variantAttributeValue.count({ where: { attributeValueId: valueId } });
    if (inUse > 0) {
      throw new HttpError(409, 'ATTRIBUTE_VALUE_IN_USE', 'This value is used by product variants and cannot be deleted.');
    }
    await prisma.attributeValue.delete({ where: { id: valueId } });
    await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'ATTRIBUTE_DELETED', entity: 'AttributeValue', entityId: valueId, ...auditMeta(request) } });
    return { success: true, data: { deleted: true } };
  });

  app.delete('/admin/categories/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing || existing.deletedAt) throw new HttpError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
    if (existing._count.products > 0) {
      throw new HttpError(409, 'CATEGORY_IN_USE', 'This category still has products and cannot be archived.');
    }
    // Archived children do not block their parent.
    const liveChildren = await prisma.category.count({ where: { parentId: id, deletedAt: null } });
    if (liveChildren > 0) {
      throw new HttpError(409, 'CATEGORY_HAS_CHILDREN', 'Move or archive child categories first.');
    }
    const category = await prisma.category.update({ where: { id }, data: { status: 'ARCHIVED', deletedAt: new Date() } });
    await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'CATEGORY_ARCHIVED', entity: 'Category', entityId: id, ...auditMeta(request) } });
    return { success: true, data: category };
  });

  app.delete('/admin/collections/:id', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new HttpError(404, 'COLLECTION_NOT_FOUND', 'Collection not found.');
    await prisma.$transaction([
      prisma.productCollection.deleteMany({ where: { collectionId: id } }),
      prisma.collection.update({ where: { id }, data: { status: 'ARCHIVED', deletedAt: new Date() } }),
    ]);
    await prisma.auditLog.create({ data: { actorId: actorId(request), action: 'COLLECTION_ARCHIVED', entity: 'Collection', entityId: id, ...auditMeta(request) } });
    return { success: true, data: { deleted: true } };
  });

  // ---- Product ↔ collection assignment (Objective B) ----
  //
  // Reuses the existing ProductCollection join (@@unique on
  // [productId, collectionId]); no second relationship. Replace semantics:
  // PUT persists exactly the supplied set in one transaction, so concurrent
  // partial writes can never leave stale assignments behind.

  const productCollectionsSchema = z.object({
    collectionIds: z.array(z.string().min(1).max(64)).max(100).default([]),
  });

  async function productCollectionsOf(productId: string) {
    const rows = await prisma.productCollection.findMany({
      where: { productId },
      include: { collection: { select: { id: true, name: true, slug: true } } },
      orderBy: { collection: { name: 'asc' } },
    });
    return rows.map((row) => row.collection);
  }

  app.get('/admin/products/:productId/collections', { preHandler: [requireOperationsAccess, requirePermission('products.read')] }, async (request) => {
    const { productId } = request.params as { productId: string };
    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    return { success: true, data: { collections: await productCollectionsOf(productId) } };
  });

  app.put('/admin/products/:productId/collections', { preHandler: [requireOperationsAccess, requirePermission('products.manage')] }, async (request) => {
    const { productId } = request.params as { productId: string };
    const payload = productCollectionsSchema.parse(request.body);
    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    const wanted = [...new Set(payload.collectionIds)];
    if (wanted.length > 0) {
      const found = await prisma.collection.findMany({
        where: { id: { in: wanted }, deletedAt: null },
        select: { id: true },
      });
      const missing = wanted.filter((id) => !found.some((row) => row.id === id));
      if (missing.length > 0) {
        throw new HttpError(404, 'COLLECTION_NOT_FOUND', `Unknown collection: ${missing[0]}.`);
      }
    }
    await prisma.$transaction([
      prisma.productCollection.deleteMany({ where: { productId } }),
      ...(wanted.length > 0
        ? [
            prisma.productCollection.createMany({
              data: wanted.map((collectionId) => ({ productId, collectionId })),
              skipDuplicates: true,
            }),
          ]
        : []),
    ]);
    const collections = await productCollectionsOf(productId);
    await prisma.auditLog.create({
      data: { actorId: actorId(request), action: 'PRODUCT_UPDATED', entity: 'Product', entityId: productId, after: { collections: collections.map((c) => c.id) } as Prisma.InputJsonValue, ...auditMeta(request) },
    });
    return { success: true, data: { collections } };
  });
}
