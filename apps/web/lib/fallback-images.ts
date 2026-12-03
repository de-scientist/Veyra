/**
 * Centralized local product image manifest & URL safety helpers.
 *
 * All local fallback product imagery comes strictly from the genuine supplied
 * photographs in `apps/web/public/JB Clothing/` and `apps/web/public/JB Shoes/`.
 * Filenames are preserved intact on disk and encoded segment-by-segment so
 * spaces and parentheses resolve reliably in URLs and `next/image`.
 */

export type SuppliedImageFolder = 'JB Clothing' | 'JB Shoes';

/**
 * Encode a public asset path under `apps/web/public/` segment-by-segment.
 * Preserves `/` delimiters and encodes spaces (`%20`) and special characters.
 */
export function encodePublicImagePath(folder: SuppliedImageFolder, filename: string): string {
  const encodedFolder = encodeURIComponent(folder);
  const encodedFile = encodeURIComponent(filename);
  return `/${encodedFolder}/${encodedFile}`;
}

/**
 * Allowed image sources for storefront rendering.
 * Prevents constructing or rendering untrusted/malformed image URLs from
 * external or backend input.
 */
const ALLOWED_REMOTE_IMAGE_HOSTS = new Set<string>(['res.cloudinary.com']);

export function isTrustedProductImageUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  // Relative local public assets (must start with single `/` and not `//`).
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_REMOTE_IMAGE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function sanitizeProductImages(
  urls: Array<string | null | undefined>,
  alts?: Array<string | null | undefined>,
): { images: string[]; imageAlts: Array<string | null> } {
  const images: string[] = [];
  const imageAlts: Array<string | null> = [];
  for (let i = 0; i < urls.length; i += 1) {
    const raw = urls[i];
    if (raw && isTrustedProductImageUrl(raw)) {
      images.push(raw.trim());
      imageAlts.push(alts?.[i]?.trim() || null);
    }
  }
  return { images, imageAlts };
}

/**
 * Representative local images for the three storefront departments and hero
 * slides — zero stock/Unsplash URLs.
 *
 * - Fashion: genuine photograph from `JB Clothing`
 * - Footwear: genuine photograph from `JB Shoes`
 * - Kitchen & Home: JB Mercantile branded department visual (no Kitchen & Home
 *   product photographs were supplied in the local asset folders)
 */
export const DEPARTMENT_IMAGES = {
  fashion: encodePublicImagePath('JB Clothing', 'WhatsApp Image 2026-09-24 at 14.20.02 (1).jpeg'),
  footwear: encodePublicImagePath('JB Shoes', 'WhatsApp Image 2026-09-24 at 14.43.00 (2).jpeg'),
  'kitchen-home': '/jb-kitchen-home-brand.svg',
} as const;

export const DEPARTMENT_IMAGE_ALTS = {
  fashion: 'Pink and red swirl-print collared wide-leg jumpsuit from the JB Mercantile Fashion collection',
  footwear: 'White and black gum-sole terrace sneakers from the JB Mercantile Footwear collection',
  'kitchen-home': 'JB Mercantile Kitchen and Home department',
} as const;

/**
 * Non-product reference asset discovered during visual audit of `JB Clothing`.
 * Excluded from product catalogue entries and preserved intact on disk.
 */
export const EXCLUDED_REFERENCE_ASSETS = [
  {
    folder: 'JB Clothing' as SuppliedImageFolder,
    filename: 'WhatsApp Image 2026-09-24 at 14.20.11 (3).jpeg',
    path: encodePublicImagePath('JB Clothing', 'WhatsApp Image 2026-09-24 at 14.20.11 (3).jpeg'),
    reason: 'Printed women clothing size conversion chart (size, bust, waist, hips) — reference guide, not a sellable product.',
  },
] as const;
