/**
 * JB Mercantile — Complete Local Fallback Catalogue (65 products from 66 genuine
 * supplied photographs; 1 size-chart image excluded as non-product reference).
 *
 * Used ONLY when the live backend catalogue API returns no usable products,
 * is unavailable, or returns malformed data. Valid backend products and prices
 * always take precedence (see `lib/storefront.ts`).
 *
 * Pricing: Individually researched against Kenyan retail listings (Jumia Kenya,
 * Kilimall Kenya, UrbanTreks, Kickverse, Kicks Kenya, Shau Brands, The
 * Marketplace, Better Bargains) on 2026-12-03. All prices are centrally
 * manageable here in KES (KSh), with zero fabricated discounts or ratings.
 *
 * Inventory integrity: Fallback entries are marked `source: 'fallback'` with
 * `inStock: false` on their preview variant so they can never be mistaken for
 * confirmed physical stock or silently create real backend orders.
 */

import {
  attributeDef,
  type Category,
  type Collection,
  type DepartmentSlug,
  type DiscoveryQuery,
  type Facet,
  type PriceBucket,
  type PriceResearchMeta,
  type Product,
} from './catalog';
import { encodePublicImagePath, type SuppliedImageFolder } from './fallback-images';

export const FALLBACK_SOURCE_ID = 'jb-local-fallback-catalogue-v1' as const;
export const FALLBACK_RESEARCH_DATE = '2026-12-03' as const;

type FallbackSeedEntry = {
  id: string;
  slug: string;
  name: string;
  department: DepartmentSlug;
  category: string;
  categoryName: string;
  productType: string;
  subcategory: string;
  intendedAudience: string;
  color: string;
  price: number;
  featured?: boolean;
  newArrival?: boolean;
  shortDescription: string;
  description: string;
  folder: SuppliedImageFolder;
  files: string[];
  alts: string[];
  priceResearch: PriceResearchMeta;
  createdAt: string;
};

function buildFallbackProduct(entry: FallbackSeedEntry): Product {
  const images = entry.files.map((file) => encodePublicImagePath(entry.folder, file));
  const sku = entry.id.toUpperCase();
  return {
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    shortDescription: entry.shortDescription,
    description: entry.description,
    department: entry.department,
    category: entry.category,
    categoryName: entry.categoryName,
    brand: 'JB Mercantile',
    featured: Boolean(entry.featured),
    newArrival: Boolean(entry.newArrival),
    status: 'ACTIVE',
    price: entry.price,
    images,
    imageAlts: entry.alts,
    variants: [
      {
        id: `${entry.id}-preview`,
        sku,
        name: `${entry.color} · Catalogue Preview`,
        price: entry.price,
        attributes: {
          Color: entry.color,
          Style: entry.productType,
        },
        inStock: false,
        inventoryLabel: 'Catalogue preview — enquire for live stock and sizes',
      },
    ],
    createdAt: entry.createdAt,
    specs: {
      'Product Type': entry.productType,
      Subcategory: entry.subcategory,
      'Intended Audience': entry.intendedAudience,
      'Observed Colour': entry.color,
      'Catalogue Source': 'JB Mercantile Local Catalogue Preview',
    },
    source: 'fallback',
    fallbackSourceId: FALLBACK_SOURCE_ID,
    productType: entry.productType,
    subcategory: entry.subcategory,
    intendedAudience: entry.intendedAudience,
    priceResearch: entry.priceResearch,
  };
}

const FALLBACK_SEEDS: FallbackSeedEntry[] = [
  /* ===================== FASHION (42 products from 43 photos) ===================== */
  {
    id: 'fb-clo-001',
    slug: 'rust-cowl-neck-top-and-black-pencil-skirt-set',
    name: 'Rust Cowl-Neck Top & Black Pencil Skirt Set',
    department: 'fashion',
    category: 'two-piece-sets',
    categoryName: 'Two-Piece Sets',
    productType: 'Two-Piece Skirt Set',
    subcategory: 'Skirt & Top Sets',
    intendedAudience: 'Women',
    color: 'Rust & Black',
    price: 3150,
    featured: true,
    shortDescription: 'Long-sleeve rust draped cowl-neck top paired with a fitted knee-length black pencil skirt.',
    description:
      'Coordinated two-piece outfit featuring a warm rust long-sleeve blouse with a draped cowl neckline and a knee-length fitted black pencil skirt. Suitable for office wear, smart-casual outings, and evening events.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.19.59 (1).jpeg'],
    alts: ['Rust long-sleeve cowl-neck top paired with a black knee-length pencil skirt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,499 – 3,500',
      sources: ['Jumia Kenya (women two-piece skirt & top sets)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:19:59Z',
  },
  {
    id: 'fb-clo-002',
    slug: 'tan-strapless-front-zip-mini-dress',
    name: 'Tan Strapless Front-Zip Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Bodycon Mini Dress',
    subcategory: 'Mini Dresses',
    intendedAudience: 'Women',
    color: 'Tan',
    price: 2450,
    shortDescription: 'Strapless fitted tan mini dress with full-length metallic front zip and side zip accents.',
    description:
      'Structured strapless mini dress in a smooth tan finish with a full-length central metal zipper, folded neckline detail, and decorative side-zip seams for a sleek evening silhouette.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.19.59.jpeg'],
    alts: ['Tan strapless fitted mini dress with full-length metallic front zipper on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,500 – 2,800',
      sources: ['Jumia Kenya (women bodycon mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:19:59Z',
  },
  {
    id: 'fb-clo-003',
    slug: 'burgundy-long-sleeve-velvet-look-midi-dress',
    name: 'Burgundy Long-Sleeve Velvet-Look Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Evening Midi Dress',
    subcategory: 'Evening & Party Dresses',
    intendedAudience: 'Women',
    color: 'Burgundy',
    price: 3100,
    featured: true,
    shortDescription: 'Fitted burgundy long-sleeve midi dress with plush sheen finish and subtle side hem slit.',
    description:
      'Long-sleeve crew-neck fitted midi dress in a rich burgundy velvet-look finish with gentle waist ruching and a small left-leg hem slit. Ideal for dinners and evening occasions.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.00 (1).jpeg'],
    alts: ['Burgundy long-sleeve velvet-look fitted midi dress with side slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,600 – 4,016',
      sources: ['Jumia Kenya & Kilimall Kenya (women velvet evening dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:00Z',
  },
  {
    id: 'fb-clo-004',
    slug: 'royal-blue-one-shoulder-ruffle-mini-dress',
    name: 'Royal Blue One-Shoulder Ruffle Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Evening Mini Dress',
    subcategory: 'Evening & Party Dresses',
    intendedAudience: 'Women',
    color: 'Royal Blue',
    price: 2850,
    newArrival: true,
    shortDescription: 'Asymmetric royal blue crushed-texture mini dress with cascading side ruffle.',
    description:
      'Statement one-shoulder mini dress in a royal blue crushed-sheen finish featuring a structured cascading ruffle along the right shoulder and side.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.00.jpeg'],
    alts: ['Royal blue crushed-texture one-shoulder ruffle mini dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,200 – 3,600',
      sources: ['Jumia Kenya & Kilimall Kenya (women velvet party mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:00Z',
  },
  {
    id: 'fb-clo-005',
    slug: 'chartreuse-ribbed-sleeveless-midi-dress',
    name: 'Chartreuse Ribbed Sleeveless Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Bodycon Midi Dress',
    subcategory: 'Casual Midi Dresses',
    intendedAudience: 'Women',
    color: 'Yellow',
    price: 1850,
    shortDescription: 'Sleeveless high-neck ribbed midi dress in bright neon chartreuse.',
    description:
      'Clean-lined sleeveless bodycon midi dress in bright chartreuse yellow with a ribbed vertical texture and crew neckline for easy daytime or weekend styling.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.01 (1).jpeg'],
    alts: ['Bright chartreuse ribbed sleeveless bodycon midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,200 – 2,200',
      sources: ['Jumia Kenya (women casual sleeveless bodycon midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:01Z',
  },
  {
    id: 'fb-clo-006',
    slug: 'stone-beige-button-up-front-slit-midi-shirt-dress',
    name: 'Stone Beige Button-Up Front-Slit Midi Shirt Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Shirt Dress',
    subcategory: 'Office & Shirt Dresses',
    intendedAudience: 'Women',
    color: 'Beige',
    price: 2950,
    featured: true,
    shortDescription: 'Long-sleeve collared stone beige shirt dress with chest flap pockets and centre front slit.',
    description:
      'Tailored long-sleeve midi shirt dress in neutral stone beige, styled with a classic point collar, button-down bodice, dual chest flap pockets, and a neat centre-front skirt slit.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.01 (2).jpeg'],
    alts: ['Stone beige long-sleeve collared midi shirt dress with chest pockets and front slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,979 – 3,399',
      sources: ['Kilimall Kenya (women structured official shirt dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:01Z',
  },
  {
    id: 'fb-clo-007',
    slug: 'mustard-yellow-strappy-bodycon-mini-dress',
    name: 'Mustard Yellow Strappy Bodycon Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Bodycon Mini Dress',
    subcategory: 'Mini Dresses',
    intendedAudience: 'Women',
    color: 'Yellow',
    price: 1750,
    shortDescription: 'Sleeveless mustard yellow fitted mini dress with wide straps and structured bodice panelling.',
    description:
      'Fitted sleeveless mini dress in warm mustard yellow featuring supportive shoulder straps and contoured horizontal seam panelling at the waist.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.01.jpeg'],
    alts: ['Mustard yellow strappy bodycon mini dress with panelled waist on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,200 – 2,200',
      sources: ['Jumia Kenya (women strappy bodycon mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:01Z',
  },
  {
    id: 'fb-clo-008',
    slug: 'pink-and-red-swirl-print-collared-wide-leg-jumpsuit',
    name: 'Pink & Red Swirl-Print Collared Wide-Leg Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Printed Wide-Leg Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Pink',
    price: 3250,
    featured: true,
    newArrival: true,
    shortDescription: 'Short-sleeve collared wide-leg jumpsuit in vibrant pink, red, and white swirl print.',
    description:
      'Full-length wide-leg jumpsuit in an eye-catching pink, red, and white abstract swirl print, designed with a collared button-front bodice, short sleeves, and a defined waistband.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.02 (1).jpeg'],
    alts: ['Pink and red swirl-print collared short-sleeve wide-leg jumpsuit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,400 – 3,600',
      sources: ['Jumia Kenya (women printed wide-leg jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:02Z',
  },
  {
    id: 'fb-clo-009',
    slug: 'charcoal-shimmer-halter-wide-leg-jumpsuit',
    name: 'Charcoal Shimmer Halter Wide-Leg Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Evening Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Charcoal',
    price: 3450,
    shortDescription: 'Deep V-neck halter wide-leg jumpsuit in dark charcoal with subtle metallic shimmer.',
    description:
      'Evening-ready halter-neck jumpsuit in dark charcoal with a fine shimmer finish, plunging V-neckline, and fluid wide-leg trousers.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.02 (2).jpeg'],
    alts: ['Charcoal shimmer halter-neck wide-leg jumpsuit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,800 – 4,000',
      sources: ['Jumia Kenya (women evening jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:02Z',
  },
  {
    id: 'fb-clo-010',
    slug: 'black-shimmer-long-sleeve-tie-waist-jumpsuit',
    name: 'Black Shimmer Long-Sleeve Tie-Waist Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Evening Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Black',
    price: 3550,
    shortDescription: 'Long-sleeve black shimmer jumpsuit with keyhole bodice, front waist tie, and tapered legs.',
    description:
      'Fitted long-sleeve evening jumpsuit in black shimmer finish featuring a V-neckline with front keyhole cut-out, self-tie waist bow, and slim-fitting full-length legs.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.02 (3).jpeg'],
    alts: ['Black shimmer long-sleeve jumpsuit with front keyhole and tie waist on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,800 – 4,000',
      sources: ['Jumia Kenya (women evening jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:02Z',
  },
  {
    id: 'fb-clo-011',
    slug: 'periwinkle-blue-halter-cutout-wide-leg-jumpsuit',
    name: 'Periwinkle Blue Halter Cut-Out Wide-Leg Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Halter Wide-Leg Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Blue',
    price: 3050,
    newArrival: true,
    shortDescription: 'Crisscross halter-neck wide-leg jumpsuit in soft periwinkle blue with front cut-out and tie-back neck.',
    description:
      'Soft periwinkle blue wide-leg jumpsuit with a crossed halter bodice, subtle waist cut-out, pleated trouser front, and an open back secured by a neck tie. Photographed from both front and back angles.',
    folder: 'JB Clothing',
    files: [
      'WhatsApp Image 2026-09-24 at 14.20.02.jpeg',
      'WhatsApp Image 2026-09-24 at 14.20.03 (1).jpeg',
    ],
    alts: [
      'Periwinkle blue crisscross halter cut-out wide-leg jumpsuit — front view on mannequin',
      'Periwinkle blue crisscross halter cut-out wide-leg jumpsuit — open back tie view on mannequin',
    ],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,400 – 3,500',
      sources: ['Jumia Kenya (women wide-leg halter jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:02Z',
  },
  {
    id: 'fb-clo-012',
    slug: 'hot-pink-wrap-front-cropped-wide-leg-jumpsuit',
    name: 'Hot Pink Wrap-Front Cropped Wide-Leg Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Cropped Wide-Leg Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Pink',
    price: 2750,
    shortDescription: 'Vibrant hot pink kimono-sleeve wrap jumpsuit with side waist tie and cropped culotte legs.',
    description:
      'Relaxed hot pink culotte jumpsuit with short kimono-style sleeves, a wrap V-neckline, side-tie sash at the waist, and ankle-skimming wide legs.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.03 (2).jpeg'],
    alts: ['Hot pink wrap-front kimono-sleeve cropped wide-leg jumpsuit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,000 – 3,200',
      sources: ['Jumia Kenya (women casual wrap jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:03Z',
  },
  {
    id: 'fb-clo-013',
    slug: 'black-and-gold-metallic-geometric-long-sleeve-midi-dress',
    name: 'Black & Gold Metallic Geometric Long-Sleeve Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Evening Midi Dress',
    subcategory: 'Evening & Party Dresses',
    intendedAudience: 'Women',
    color: 'Black & Gold',
    price: 3350,
    shortDescription: 'Long-sleeve black midi dress patterned in gold diamond motif with V-neck and front slit.',
    description:
      'Fitted long-sleeve evening dress in black with an all-over gold geometric diamond pattern, V-neckline, and a bold centre-front hem slit.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.03 (3).jpeg'],
    alts: ['Black and gold geometric pattern long-sleeve midi dress with front slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,600 – 4,000',
      sources: ['Jumia Kenya & Kilimall Kenya (women evening party midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:03Z',
  },
  {
    id: 'fb-clo-014',
    slug: 'black-off-shoulder-chain-belt-jumpsuit',
    name: 'Black Off-Shoulder Chain-Belt Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Tailored Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Black',
    price: 3600,
    shortDescription: 'Sleek black off-shoulder full-length jumpsuit styled with a gold-tone waist chain belt.',
    description:
      'Full-length black jumpsuit featuring a folded off-shoulder Bardot neckline, tailored straight-to-slightly-flared trouser legs, and a slim gold-tone chain waist belt.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.03.jpeg'],
    alts: ['Black off-shoulder full-length jumpsuit with gold-tone waist chain belt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,800 – 4,000',
      sources: ['Jumia Kenya (women formal & off-shoulder jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:03Z',
  },
  {
    id: 'fb-clo-015',
    slug: 'black-off-shoulder-ruffle-midi-dress',
    name: 'Black Off-Shoulder Ruffle Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Cocktail Midi Dress',
    subcategory: 'Evening & Party Dresses',
    intendedAudience: 'Women',
    color: 'Black',
    price: 2400,
    shortDescription: 'Classic black fitted midi dress with a draped off-shoulder ruffle overlay.',
    description:
      'Versatile black bodycon midi dress accented with an off-shoulder flounce ruffle across the neckline for an understated cocktail or dinner look.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.04 (1).jpeg'],
    alts: ['Black off-shoulder ruffle bodycon midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,000',
      sources: ['Jumia Kenya (women black cocktail midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:04Z',
  },
  {
    id: 'fb-clo-016',
    slug: 'black-floral-long-sleeve-wrap-midi-dress',
    name: 'Black Floral Long-Sleeve Wrap Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Printed Midi Dress',
    subcategory: 'Office & Casual Dresses',
    intendedAudience: 'Women',
    color: 'Black',
    price: 2700,
    shortDescription: 'Long-sleeve black midi dress with white, blush, and crimson floral print and wrap V-neck.',
    description:
      'Fitted long-sleeve knee-length dress featuring a bold floral print in white, pink, and red against a black base, finished with a wrap-style V-neckline and decorative lapel pin.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.04 (2).jpeg'],
    alts: ['Black floral print long-sleeve wrap V-neck midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,200',
      sources: ['Jumia Kenya (women long-sleeve floral midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:04Z',
  },
  {
    id: 'fb-clo-017',
    slug: 'black-sleeveless-wrap-front-jumpsuit',
    name: 'Black Sleeveless Wrap-Front Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Tailored Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Black',
    price: 2850,
    shortDescription: 'Minimalist black cap-sleeve wrap-front jumpsuit with tapered ankle-length trousers.',
    description:
      'Clean-lined black jumpsuit with structured cap sleeves, a surplice wrap V-neckline, defined waist seam, and tapered trousers suitable for work or evening wear.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.04 (3).jpeg'],
    alts: ['Black sleeveless wrap-front tailored jumpsuit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,200 – 3,400',
      sources: ['Jumia Kenya (women tailored black jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:04Z',
  },
  {
    id: 'fb-clo-018',
    slug: 'black-and-white-plaid-strappy-slit-midi-dress',
    name: 'Black & White Plaid Strappy Slit Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Casual Midi Dress',
    subcategory: 'Casual Midi Dresses',
    intendedAudience: 'Women',
    color: 'Black & White',
    price: 2150,
    shortDescription: 'Spaghetti-strap black and white diagonal plaid fitted midi dress with side hem slit.',
    description:
      'Sleeveless bodycon midi dress in a classic black-and-white diagonal plaid pattern with thin spaghetti straps and a left-side hem slit.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.04.jpeg'],
    alts: ['Black and white diagonal plaid spaghetti-strap midi dress with side slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,500 – 2,600',
      sources: ['Jumia Kenya (women printed casual midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:04Z',
  },
  {
    id: 'fb-clo-019',
    slug: 'burgundy-belted-longline-cardigan-and-black-dress-set',
    name: 'Burgundy Belted Longline Cardigan & Black Dress Set',
    department: 'fashion',
    category: 'knitwear-layering',
    categoryName: 'Knitwear & Layering',
    productType: 'Layered Cardigan Set',
    subcategory: 'Cardigan & Dress Sets',
    intendedAudience: 'Women',
    color: 'Burgundy',
    price: 3400,
    shortDescription: 'Open-front burgundy longline cardigan styled with a slim brown waist belt over a black midi dress.',
    description:
      'Two-piece layered look combining a draping long-sleeve burgundy duster cardigan cinched with a slim brown buckle belt over a fitted black sleeveless midi dress.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.05 (1).jpeg'],
    alts: ['Burgundy belted longline open-front cardigan layered over a black midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,400 – 4,500',
      sources: ['Jumia Kenya & Kilimall Kenya (women cardigan & dress sets)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:05Z',
  },
  {
    id: 'fb-clo-020',
    slug: 'plum-batwing-sleeve-tie-waist-jumpsuit',
    name: 'Plum Batwing-Sleeve Tie-Waist Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Wide-Leg Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Purple',
    price: 2900,
    shortDescription: 'Rich plum-purple relaxed jumpsuit with draped short batwing sleeves and tie-waist belt.',
    description:
      'Easy-wearing plum-purple jumpsuit featuring a boat neckline, draped short batwing sleeves, an elasticated waist with a matching tie sash, and straight wide-leg trousers.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.05 (2).jpeg'],
    alts: ['Plum purple batwing-sleeve tie-waist wide-leg jumpsuit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,200 – 3,400',
      sources: ['Jumia Kenya (women wide-leg tie-waist jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:05Z',
  },
  {
    id: 'fb-clo-021',
    slug: 'teal-long-sleeve-belted-utility-jumpsuit',
    name: 'Teal Long-Sleeve Belted Utility Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Utility Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Teal',
    price: 3300,
    shortDescription: 'Structured deep teal long-sleeve collared jumpsuit with button placket and self-tie waist belt.',
    description:
      'Full-length utility-style jumpsuit in deep teal featuring a camp collar, button-front bodice with chest pockets, long sleeves, a matching fabric waist tie, and tapered trousers.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.05 (3).jpeg'],
    alts: ['Deep teal long-sleeve collared belted utility jumpsuit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,500 – 3,800',
      sources: ['Jumia Kenya (women long-sleeve utility jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:05Z',
  },
  {
    id: 'fb-clo-022',
    slug: 'black-sleeveless-tuxedo-lapel-wrap-romper',
    name: 'Black Sleeveless Tuxedo-Lapel Wrap Romper',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Tailored Romper',
    subcategory: 'Rompers & Playsuits',
    intendedAudience: 'Women',
    color: 'Black',
    price: 2250,
    shortDescription: 'Tailored black sleeveless playsuit with blazer-style notched lapels and asymmetric wrap skort front.',
    description:
      'Smart sleeveless black romper designed with structured tuxedo-style lapels, draped shoulder accents, and an asymmetric wrap-front short hemline.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.05.jpeg'],
    alts: ['Black sleeveless tuxedo-lapel asymmetric wrap romper on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,799 – 2,800',
      sources: ['Jumia Kenya (women tailored rompers & playsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:05Z',
  },
  {
    id: 'fb-clo-023',
    slug: 'burnt-orange-belted-wrap-knit-look-mini-dress',
    name: 'Burnt Orange Belted Wrap Knit-Look Mini Dress',
    department: 'fashion',
    category: 'knitwear-layering',
    categoryName: 'Knitwear & Layering',
    productType: 'Sweater Mini Dress',
    subcategory: 'Knit Dresses',
    intendedAudience: 'Women',
    color: 'Orange',
    price: 2600,
    shortDescription: 'Long-sleeve burnt orange wrap-front knit-look mini dress styled with a wide tan obi waist belt.',
    description:
      'Cosy burnt orange wrap-front mini dress featuring dolman-style long sleeves with fitted cuffs, a V-neckline, and a contrasting tan tie obi waist belt.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.06 (1).jpeg'],
    alts: ['Burnt orange long-sleeve wrap-front knit-look mini dress with tan obi waist belt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,400 – 3,200',
      sources: ['Jumia Kenya & Kilimall Kenya (women knit sweater dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:06Z',
  },
  {
    id: 'fb-clo-024',
    slug: 'black-polka-dot-blouse-and-button-pencil-skirt-set',
    name: 'Black Polka-Dot Blouse & Button-Front Pencil Skirt Set',
    department: 'fashion',
    category: 'two-piece-sets',
    categoryName: 'Two-Piece Sets',
    productType: 'Two-Piece Skirt Set',
    subcategory: 'Skirt & Top Sets',
    intendedAudience: 'Women',
    color: 'Black & White',
    price: 3350,
    shortDescription: 'Long-sleeve black-and-white polka-dot collared blouse paired with a gold-button black midi pencil skirt.',
    description:
      'Office-ready coordinated two-piece set combining a collared black blouse with white polka dots and a high-waisted black midi pencil skirt accented with four gold-tone front buttons.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.06 (2).jpeg'],
    alts: ['Black and white polka-dot collared blouse with gold-button black pencil skirt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,499 – 3,800',
      sources: ['Jumia Kenya (women office two-piece skirt sets)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:06Z',
  },
  {
    id: 'fb-clo-025',
    slug: 'black-and-gold-geometric-trim-flare-sleeve-maxi-dress',
    name: 'Black & Gold Geometric-Trim Flare-Sleeve Maxi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Statement Maxi Dress',
    subcategory: 'Maxi & Event Dresses',
    intendedAudience: 'Women',
    color: 'Black & Gold',
    price: 3200,
    shortDescription: 'Full-length black fitted dress with chevron gold-and-white geometric print panels and flared short sleeves.',
    description:
      'Floor-skimming black fitted dress detailed with V-shaped gold, cream, and black geometric patterned panels across the bodice, hips, and hem, finished with ruffled bell short sleeves.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.06.jpeg'],
    alts: ['Black fitted maxi dress with gold and white chevron geometric panels and flared sleeves on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,500 – 4,000',
      sources: ['Jumia Kenya (women official & event maxi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:06Z',
  },
  {
    id: 'fb-clo-026',
    slug: 'plum-mock-neck-bell-sleeve-flounce-mini-dress',
    name: 'Plum Mock-Neck Bell-Sleeve Flounce Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Flounce Mini Dress',
    subcategory: 'Mini Dresses',
    intendedAudience: 'Women',
    color: 'Burgundy',
    price: 2500,
    shortDescription: 'Structured deep plum mini dress with mock neck, flared bell sleeves, and ruffled peplum hem.',
    description:
      'Tailored deep plum mini dress styled with a neat mock neckline, three-quarter flared bell sleeves, decorative lapel brooch accent, and a playful ruffled flounce hem.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.07 (1).jpeg'],
    alts: ['Deep plum mock-neck bell-sleeve flounce-hem mini dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,200',
      sources: ['Jumia Kenya (women smart-casual & official mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:07Z',
  },
  {
    id: 'fb-clo-027',
    slug: 'espresso-brown-cold-shoulder-slit-mini-dress',
    name: 'Espresso Brown Cold-Shoulder Slit Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Bodycon Mini Dress',
    subcategory: 'Mini Dresses',
    intendedAudience: 'Women',
    color: 'Brown',
    price: 1950,
    shortDescription: 'Fitted espresso brown mini dress with spaghetti straps, cold-shoulder split sleeves, and thigh slit.',
    description:
      'Fitted mini dress in rich espresso brown featuring thin shoulder straps, open draped cold-shoulder sleeves, and a clean left-leg hem slit.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.07 (2).jpeg'],
    alts: ['Espresso brown cold-shoulder bodycon mini dress with leg slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,200 – 2,400',
      sources: ['Jumia Kenya (women bodycon party mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:07Z',
  },
  {
    id: 'fb-clo-028',
    slug: 'white-and-printed-one-sleeve-bodycon-midi-dress',
    name: 'White & Printed One-Sleeve Bodycon Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Statement Midi Dress',
    subcategory: 'Evening & Event Dresses',
    intendedAudience: 'Women',
    color: 'White',
    price: 2800,
    shortDescription: 'Fitted white midi dress with an asymmetric patterned flared single sleeve and matching side trim.',
    description:
      'Contemporary white bodycon midi dress accented with a dramatic patterned bell sleeve on one shoulder and a matching printed contrast panel down the opposite side.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.07 (3).jpeg'],
    alts: ['White fitted midi dress with asymmetric patterned single bell sleeve and side trim on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,200 – 3,600',
      sources: ['Jumia Kenya (women statement & event midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:07Z',
  },
  {
    id: 'fb-clo-029',
    slug: 'black-strapless-chain-belt-jumpsuit',
    name: 'Black Strapless Chain-Belt Jumpsuit',
    department: 'fashion',
    category: 'jumpsuits-rompers',
    categoryName: 'Jumpsuits & Rompers',
    productType: 'Evening Jumpsuit',
    subcategory: 'Jumpsuits',
    intendedAudience: 'Women',
    color: 'Black',
    price: 3500,
    shortDescription: 'Strapless fitted black jumpsuit with subtle flared hem and gold-tone chain waist belt.',
    description:
      'Sleek strapless black evening jumpsuit designed with a clean bandeau bodice, contoured waist accented by a slim gold-tone chain belt, and softly flared full-length legs.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.07.jpeg'],
    alts: ['Black strapless full-length jumpsuit with gold-tone waist chain belt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,800 – 4,000',
      sources: ['Jumia Kenya (women evening strapless jumpsuits)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:07Z',
  },
  {
    id: 'fb-clo-030',
    slug: 'white-red-rose-floral-strappy-midi-dress',
    name: 'White Red-Rose Floral Strappy Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Floral Midi Dress',
    subcategory: 'Casual Midi Dresses',
    intendedAudience: 'Women',
    color: 'White',
    price: 2300,
    shortDescription: 'Crisp white bodycon midi dress printed with red roses and styled with double spaghetti straps.',
    description:
      'Bright white fitted midi dress patterned with vibrant red roses and botanical foliage, featuring a sweetheart bodice and twin spaghetti shoulder straps.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.08 (1).jpeg'],
    alts: ['White fitted midi dress with red rose floral print and double spaghetti straps on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,600 – 2,800',
      sources: ['Jumia Kenya (women floral bodycon midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:08Z',
  },
  {
    id: 'fb-clo-031',
    slug: 'olive-green-short-sleeve-belted-wrap-midi-dress',
    name: 'Olive Green Short-Sleeve Belted Wrap Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Wrap Shirt Dress',
    subcategory: 'Office & Shirt Dresses',
    intendedAudience: 'Women',
    color: 'Olive',
    price: 2900,
    shortDescription: 'Collared olive green midi wrap dress with wide kimono short sleeves and side-tie belt.',
    description:
      'Relaxed yet polished olive green collared wrap midi dress featuring wide short sleeves, a side-tie fabric waist sash, and an overlapping draped midi skirt.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.08 (2).jpeg'],
    alts: ['Olive green collared short-sleeve belted wrap midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,979 – 3,399',
      sources: ['Kilimall Kenya (women belted midi shirt & wrap dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:08Z',
  },
  {
    id: 'fb-clo-032',
    slug: 'crimson-ruffle-shoulder-flounce-mini-dress',
    name: 'Crimson Ruffle-Shoulder Flounce Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Flounce Mini Dress',
    subcategory: 'Mini Dresses',
    intendedAudience: 'Women',
    color: 'Red',
    price: 2450,
    shortDescription: 'Vibrant crimson fitted mini dress with wide ruffle V-neck straps and asymmetric flounce hem.',
    description:
      'Bold crimson mini dress featuring sculpted ruffle-trimmed shoulder straps, a crossover V-neckline with decorative brooch accent, and a flared ruffled hemline.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.08.jpeg'],
    alts: ['Crimson red ruffle-shoulder flounce-hem mini dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,000',
      sources: ['Jumia Kenya (women red party & cocktail mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:08Z',
  },
  {
    id: 'fb-clo-033',
    slug: 'wine-ruched-spaghetti-strap-midi-dress',
    name: 'Wine Ruched Spaghetti-Strap Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Bodycon Midi Dress',
    subcategory: 'Evening & Party Dresses',
    intendedAudience: 'Women',
    color: 'Burgundy',
    price: 2050,
    shortDescription: 'Deep wine fitted midi dress with all-over horizontal ruching and slender shoulder straps.',
    description:
      'Figure-hugging deep wine midi dress with fine horizontal ruching from bodice to hem and delicate spaghetti straps.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.09 (1).jpeg'],
    alts: ['Deep wine all-over ruched spaghetti-strap bodycon midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,400 – 2,600',
      sources: ['Jumia Kenya (women ruched bodycon midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:09Z',
  },
  {
    id: 'fb-clo-034',
    slug: 'golden-yellow-halter-cutout-slit-midi-dress',
    name: 'Golden Yellow Halter Cut-Out Slit Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Cocktail Midi Dress',
    subcategory: 'Evening & Party Dresses',
    intendedAudience: 'Women',
    color: 'Yellow',
    price: 2350,
    shortDescription: 'Crisscross halter golden-yellow midi dress with front keyhole cut-out and thigh slit.',
    description:
      'Bright golden-yellow fitted midi dress designed with crossed halter straps, a central teardrop keyhole at the bust, and a high left-side slit.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.09 (2).jpeg'],
    alts: ['Golden yellow crisscross halter keyhole midi dress with side slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,600 – 2,900',
      sources: ['Jumia Kenya (women halter cocktail midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:09Z',
  },
  {
    id: 'fb-clo-035',
    slug: 'red-v-neck-bell-sleeve-midi-dress',
    name: 'Red V-Neck Bell-Sleeve Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Office Midi Dress',
    subcategory: 'Office & Official Dresses',
    intendedAudience: 'Women',
    color: 'Red',
    price: 2650,
    shortDescription: 'Vibrant red fitted midi dress with wrap V-neckline, gentle waist ruching, and long bell sleeves.',
    description:
      'Polished red midi dress tailored with a faux-wrap V-neckline, subtle gathered waist detailing, decorative lapel pin, and long flared bell sleeves.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.09.jpeg'],
    alts: ['Red wrap V-neck long bell-sleeve fitted midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,500',
      sources: ['Jumia Kenya (women official long-sleeve midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:09Z',
  },
  {
    id: 'fb-clo-036',
    slug: 'camel-button-front-jacket-and-pleated-midi-skirt-set',
    name: 'Camel Button-Front Jacket & Pleated Midi Skirt Set',
    department: 'fashion',
    category: 'two-piece-sets',
    categoryName: 'Two-Piece Sets',
    productType: 'Two-Piece Skirt Suit',
    subcategory: 'Skirt & Jacket Sets',
    intendedAudience: 'Women',
    color: 'Brown',
    price: 3850,
    featured: true,
    shortDescription: 'Collarless button-front camel jacket with slim waist belt paired with a matching pleated midi skirt.',
    description:
      'Coordinated camel brown skirt suit set featuring a tailored collarless long-sleeve jacket with front buttons, faux-pocket trim, and slim belt over a knife-pleated midi skirt.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.10 (1).jpeg'],
    alts: ['Camel brown button-front belted jacket paired with matching pleated midi skirt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,000 – 4,500',
      sources: ['Jumia Kenya (women executive two-piece skirt sets)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:10Z',
  },
  {
    id: 'fb-clo-037',
    slug: 'blue-and-white-gingham-short-sleeve-midi-dress',
    name: 'Blue & White Gingham Short-Sleeve Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Casual Midi Dress',
    subcategory: 'Office & Casual Dresses',
    intendedAudience: 'Women',
    color: 'Blue & White',
    price: 2200,
    shortDescription: 'Classic blue-and-white gingham check fitted midi dress with crew neck and short sleeves.',
    description:
      'Smart-casual fitted midi dress in crisp blue-and-white gingham check, featuring a clean crew neckline, short sleeves, and a neat pencil silhouette.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.10 (2).jpeg'],
    alts: ['Blue and white gingham check short-sleeve fitted midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,600 – 2,800',
      sources: ['Jumia Kenya (women smart-casual patterned midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:10Z',
  },
  {
    id: 'fb-clo-038',
    slug: 'navy-pinstripe-baroque-print-long-sleeve-midi-dress',
    name: 'Navy Pinstripe Baroque-Print Long-Sleeve Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Office Midi Dress',
    subcategory: 'Office & Official Dresses',
    intendedAudience: 'Women',
    color: 'Navy',
    price: 2750,
    shortDescription: 'Long-sleeve navy vertical-pinstripe fitted midi dress with ornate baroque motif at bodice and waist.',
    description:
      'Tailored long-sleeve midi dress combining vertical navy-and-cream pinstripes with symmetrical baroque-style motif prints across the neckline, waist, and cuffs.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.10 (3).jpeg'],
    alts: ['Navy pinstripe long-sleeve fitted midi dress with baroque print accents on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,900 – 3,500',
      sources: ['Jumia Kenya (women official long-sleeve midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:10Z',
  },
  {
    id: 'fb-clo-039',
    slug: 'royal-blue-polka-dot-wrap-midi-dress',
    name: 'Royal Blue Polka-Dot Wrap Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Wrap Midi Dress',
    subcategory: 'Office & Casual Dresses',
    intendedAudience: 'Women',
    color: 'Royal Blue',
    price: 2550,
    shortDescription: 'Royal blue and white micro polka-dot fitted midi dress with short sleeves and wrap V-neckline.',
    description:
      'Polished royal blue knee-length dress in a fine white polka-dot pattern featuring short flutter sleeves, a wrap-style V-neckline, and soft waist draping.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.10.jpeg'],
    alts: ['Royal blue white polka-dot short-sleeve wrap V-neck midi dress on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,200',
      sources: ['Jumia Kenya (women polka-dot office midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:10Z',
  },
  {
    id: 'fb-clo-040',
    slug: 'white-long-sleeve-floral-wrap-skirt-midi-dress',
    name: 'White Long-Sleeve Floral Wrap-Skirt Midi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Floral Midi Dress',
    subcategory: 'Office & Event Dresses',
    intendedAudience: 'Women',
    color: 'White',
    price: 2850,
    shortDescription: 'Crisp white long-sleeve midi dress with tulip wrap skirt accented in delicate orange and green florals.',
    description:
      'Elegant white long-sleeve dress pairing a clean solid round-neck bodice with an asymmetric draped tulip skirt decorated in soft botanical floral artwork.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.11 (1).jpeg'],
    alts: ['White long-sleeve midi dress with floral-printed draped tulip wrap skirt on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,000 – 3,500',
      sources: ['Jumia Kenya (women official floral midi dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:11Z',
  },
  {
    id: 'fb-clo-041',
    slug: 'slate-grey-spaghetti-strap-high-slit-maxi-dress',
    name: 'Slate Grey Spaghetti-Strap High-Slit Maxi Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Evening Maxi Dress',
    subcategory: 'Maxi & Event Dresses',
    intendedAudience: 'Women',
    color: 'Grey',
    price: 2100,
    shortDescription: 'Minimalist slate grey sleeveless ankle-length fitted dress with thin straps and high side slit.',
    description:
      'Clean-lined slate grey slip-style maxi dress with slender shoulder straps, subtle side ruching, and a high left-leg slit for effortless evening or resort styling.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.11 (2).jpeg'],
    alts: ['Slate grey spaghetti-strap fitted maxi dress with high side slit on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,500 – 2,800',
      sources: ['Jumia Kenya (women slip & maxi bodycon dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:11Z',
  },
  {
    id: 'fb-clo-042',
    slug: 'blush-pink-button-front-sleeveless-mini-dress',
    name: 'Blush Pink Button-Front Sleeveless Mini Dress',
    department: 'fashion',
    category: 'dresses',
    categoryName: 'Dresses',
    productType: 'Structured Mini Dress',
    subcategory: 'Mini Dresses',
    intendedAudience: 'Women',
    color: 'Pink',
    price: 2500,
    newArrival: true,
    shortDescription: 'Textured blush pink sleeveless mini dress with full button-down front and side flap pocket detail.',
    description:
      'Tailored sleeveless mini dress in textured blush pink featuring a scoop neckline, pearl-tone front buttons down the centre, and decorative buttoned hip pockets.',
    folder: 'JB Clothing',
    files: ['WhatsApp Image 2026-09-24 at 14.20.11.jpeg'],
    alts: ['Blush pink textured sleeveless button-front mini dress with hip pocket trim on mannequin'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,800 – 3,200',
      sources: ['Jumia Kenya (women structured sleeveless mini dresses)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:20:11Z',
  },

  /* ===================== FOOTWEAR (23 products from 23 photos) ===================== */
  {
    id: 'fb-sho-001',
    slug: 'white-and-forest-green-low-top-retro-sneakers',
    name: 'White & Forest Green Low-Top Retro Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Low-Top Sneakers',
    subcategory: 'Low-Top Casual Sneakers',
    intendedAudience: 'Unisex',
    color: 'White & Green',
    price: 3650,
    shortDescription: 'Low-profile white and forest green retro sneakers with contrast toe overlay and cushioned sole.',
    description:
      'Classic low-top motorsport-inspired casual sneakers in crisp white with forest green toe, heel, tongue, and side-stripe overlays over a sculpted white midsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.42.58.jpeg'],
    alts: ['Pair of white and forest green low-top retro casual sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,000 – 4,000',
      sources: ['Kilimall Kenya, Kickverse, WaisMart Fashion (low-top retro motorsport sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:42:58Z',
  },
  {
    id: 'fb-sho-002',
    slug: 'cream-and-forest-green-retro-suede-panel-sneakers',
    name: 'Cream & Forest Green Retro Suede-Panel Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Jogger Sneakers',
    subcategory: 'Wedge-Sole Retro Sneakers',
    intendedAudience: 'Unisex',
    color: 'Beige & Green',
    price: 4150,
    featured: true,
    shortDescription: 'Cream and stone-toned retro jogger sneakers with forest green side emblem and lugged gum outsole.',
    description:
      'Heritage runner-inspired low-top sneakers combining cream panels, soft beige suede-look overlays, a bold forest green side emblem, flared midsole, and wrap-up lugged outsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.42.59 (1).jpeg'],
    alts: ['Pair of cream and forest green retro jogger sneakers with lugged outsole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kickverse, Kicks Kenya, UrbanTreks (retro wedge-sole jogger sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:42:59Z',
  },
  {
    id: 'fb-sho-003',
    slug: 'white-and-burgundy-gum-sole-terrace-sneakers',
    name: 'White & Burgundy Gum-Sole Terrace Sneakers',
    department: 'footwear',
    category: 'terrace-sneakers',
    categoryName: 'Terrace Sneakers',
    productType: 'Gum-Sole Terrace Sneakers',
    subcategory: 'Low-Profile Court Sneakers',
    intendedAudience: 'Unisex',
    color: 'White & Burgundy',
    price: 3400,
    featured: true,
    shortDescription: 'Low-profile white terrace sneakers with grey T-toe overlay, burgundy stripes and laces, and dark gum sole.',
    description:
      'Timeless low-profile terrace sneakers in white with soft grey T-toe detailing, deep burgundy triple side stripes and matching laces, grounded on a dark gum traction outsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.42.59 (2).jpeg'],
    alts: ['Pair of white and burgundy low-profile gum-sole terrace sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,899 – 3,800',
      sources: ['Kilimall Kenya & Nairobi sneaker retailers (gum-sole terrace sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:42:59Z',
  },
  {
    id: 'fb-sho-004',
    slug: 'white-and-blush-pink-chunky-lifestyle-trainers',
    name: 'White & Blush Pink Chunky Lifestyle Trainers',
    department: 'footwear',
    category: 'chunky-trainers',
    categoryName: 'Chunky Trainers',
    productType: 'Chunky Lifestyle Trainers',
    subcategory: 'Cushioned Streetwear Trainers',
    intendedAudience: 'Women',
    color: 'Pink & White',
    price: 4350,
    newArrival: true,
    shortDescription: 'Sculpted chunky trainers in white and blush pink with layered wave overlays and dark side accent.',
    description:
      'Bold chunky lifestyle trainers featuring breathable-look white upper panels paired with blush pink sculpted overlays, a dark side emblem, and a thick contoured midsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.42.59.jpeg'],
    alts: ['Pair of white and blush pink chunky sculpted lifestyle trainers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kilimall Kenya, Champion Kicks, SneakerPlace Kenya (chunky lifestyle trainers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:42:59Z',
  },
  {
    id: 'fb-sho-005',
    slug: 'white-and-black-low-top-retro-sneakers',
    name: 'White & Black Low-Top Retro Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Low-Top Sneakers',
    subcategory: 'Low-Top Casual Sneakers',
    intendedAudience: 'Unisex',
    color: 'White & Black',
    price: 3550,
    shortDescription: 'Monochrome white and black low-top retro sneakers with contrast toe cap and padded collar.',
    description:
      'Sleek low-top casual sneakers in white with black toe cap, lace stay, collar, and side stripe accents over a clean white cushioned sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.00 (1).jpeg'],
    alts: ['Pair of white and black low-top retro casual sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,000 – 4,000',
      sources: ['Kilimall Kenya, Kickverse, Chekit Shop (low-top retro sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:00Z',
  },
  {
    id: 'fb-sho-006',
    slug: 'white-and-black-gum-sole-terrace-sneakers',
    name: 'White & Black Gum-Sole Terrace Sneakers',
    department: 'footwear',
    category: 'terrace-sneakers',
    categoryName: 'Terrace Sneakers',
    productType: 'Gum-Sole Terrace Sneakers',
    subcategory: 'Low-Profile Court Sneakers',
    intendedAudience: 'Unisex',
    color: 'White & Black',
    price: 3250,
    featured: true,
    shortDescription: 'Classic white terrace sneakers with grey T-toe overlay, black triple stripes, and brown gum sole.',
    description:
      'Everyday low-profile terrace sneakers in crisp white with grey T-toe panelling, contrasting black triple stripes, blue tongue tab detail, and a classic brown gum sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.00 (2).jpeg'],
    alts: ['Pair of white and black classic gum-sole terrace sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,899 – 3,800',
      sources: ['Kilimall Kenya (classic black & white gum-sole terrace sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:00Z',
  },
  {
    id: 'fb-sho-007',
    slug: 'maroon-and-white-gum-sole-terrace-sneakers',
    name: 'Maroon & White Gum-Sole Terrace Sneakers',
    department: 'footwear',
    category: 'terrace-sneakers',
    categoryName: 'Terrace Sneakers',
    productType: 'Gum-Sole Terrace Sneakers',
    subcategory: 'Low-Profile Court Sneakers',
    intendedAudience: 'Unisex',
    color: 'Burgundy',
    price: 3450,
    shortDescription: 'Deep maroon low-profile terrace sneakers with crisp white side stripes and honey gum outsole.',
    description:
      'Rich maroon low-top terrace sneakers accented with white triple side stripes, white heel tab, and a light honey gum rubber outsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.00 (3).jpeg'],
    alts: ['Maroon and white low-profile gum-sole terrace sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,899 – 3,800',
      sources: ['Kilimall Kenya & Nairobi sneaker retailers (gum-sole terrace sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:00Z',
  },
  {
    id: 'fb-sho-008',
    slug: 'burgundy-tonal-chunky-sculpted-trainers',
    name: 'Burgundy Tonal Chunky Sculpted Trainers',
    department: 'footwear',
    category: 'chunky-trainers',
    categoryName: 'Chunky Trainers',
    productType: 'Chunky Sculpted Trainers',
    subcategory: 'Cushioned Streetwear Trainers',
    intendedAudience: 'Unisex',
    color: 'Burgundy',
    price: 4750,
    featured: true,
    shortDescription: 'Monochrome deep burgundy chunky trainers with multi-layered panels and sculpted pod midsole.',
    description:
      'Statement tonal burgundy chunky trainers combining layered textured upper overlays, tonal laces, and a bold sculpted multi-pod midsole built for streetwear styling.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.00.jpeg'],
    alts: ['Pair of deep burgundy tonal chunky sculpted trainers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,800',
      sources: ['Champion Kicks, Trendy Fashion Zone, SneakerPlace Kenya (chunky sculpted trainers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:00Z',
  },
  {
    id: 'fb-sho-009',
    slug: 'crimson-red-column-heel-running-sneakers',
    name: 'Crimson Red Column-Heel Running Sneakers',
    department: 'footwear',
    category: 'running-sneakers',
    categoryName: 'Running Sneakers',
    productType: 'Column-Heel Running Sneakers',
    subcategory: 'Athletic Running Sneakers',
    intendedAudience: 'Unisex',
    color: 'Red',
    price: 4850,
    newArrival: true,
    shortDescription: 'All-red athletic sneakers with ribbed cage upper and full-length mechanical column sole.',
    description:
      'High-impact crimson red athletic running-style sneakers featuring a glossy ribbed side cage, tonal red lacing, and full-length spring-column cushioning pillars underfoot.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.01 (1).jpeg'],
    alts: ['Pair of crimson red column-heel athletic running sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,999 – 6,500',
      sources: ['UrbanTreks, The Marketplace, Better Bargains Kenya (column-heel running sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:01Z',
  },
  {
    id: 'fb-sho-010',
    slug: 'metallic-silver-column-heel-running-sneakers',
    name: 'Metallic Silver Column-Heel Running Sneakers',
    department: 'footwear',
    category: 'running-sneakers',
    categoryName: 'Running Sneakers',
    productType: 'Column-Heel Running Sneakers',
    subcategory: 'Athletic Running Sneakers',
    intendedAudience: 'Unisex',
    color: 'Silver',
    price: 5100,
    shortDescription: 'Metallic silver athletic sneakers with structured TPU-style cage and full-length column sole.',
    description:
      'Futuristic metallic silver running-style sneakers detailed with a sculpted ribbed upper cage, grey-silver tonal finishes, and full-length column sole units.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.01 (2).jpeg'],
    alts: ['Pair of metallic silver column-heel athletic running sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 4,500 – 6,500',
      sources: ['Better Bargains Kenya, UrbanTreks (metallic column-heel running sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:01Z',
  },
  {
    id: 'fb-sho-011',
    slug: 'black-and-pink-gradient-column-heel-running-sneakers',
    name: 'Black & Pink Gradient Column-Heel Running Sneakers',
    department: 'footwear',
    category: 'running-sneakers',
    categoryName: 'Running Sneakers',
    productType: 'Column-Heel Running Sneakers',
    subcategory: 'Athletic Running Sneakers',
    intendedAudience: 'Unisex',
    color: 'Black & Pink',
    price: 4950,
    shortDescription: 'Black caged running sneakers with pastel pink-to-white gradient upper and black column sole.',
    description:
      'Athletic column-sole sneakers pairing a soft pink-and-white gradient base under a glossy black structural cage and full-length black pillar cushioning.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.01 (3).jpeg'],
    alts: ['Pair of black and pastel pink gradient column-heel running sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 4,000 – 6,500',
      sources: ['UrbanTreks, Better Bargains Kenya (special-colorway column-heel sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:01Z',
  },
  {
    id: 'fb-sho-012',
    slug: 'floral-print-and-pink-gum-sole-terrace-sneakers',
    name: 'Floral-Print & Pink Gum-Sole Terrace Sneakers',
    department: 'footwear',
    category: 'terrace-sneakers',
    categoryName: 'Terrace Sneakers',
    productType: 'Gum-Sole Terrace Sneakers',
    subcategory: 'Low-Profile Court Sneakers',
    intendedAudience: 'Women',
    color: 'Pink',
    price: 3600,
    newArrival: true,
    shortDescription: 'Low-profile terrace sneakers with colourful floral fabric upper, pink stripes and laces, and gum sole.',
    description:
      'Playful low-profile terrace sneakers dressed in a multicolour floral pattern with neutral beige T-toe overlay, pastel pink triple stripes, coral-pink laces, and a light gum sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.01.jpeg'],
    alts: ['Pair of floral-print and pink low-profile gum-sole terrace sneakers'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,200 – 4,000',
      sources: ['Kilimall Kenya & Nairobi boutiques (special-edition gum-sole terrace sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:01Z',
  },
  {
    id: 'fb-sho-013',
    slug: 'grey-and-charcoal-retro-suede-panel-sneakers',
    name: 'Grey & Charcoal Retro Suede-Panel Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Jogger Sneakers',
    subcategory: 'Wedge-Sole Retro Sneakers',
    intendedAudience: 'Unisex',
    color: 'Grey',
    price: 4050,
    shortDescription: 'Cool grey retro jogger sneakers with charcoal side emblem, crisp white laces, and lugged outsole.',
    description:
      'Versatile everyday retro jogger sneakers in tonal heather grey with darker grey suede-look overlays, charcoal side emblem, white laces, and textured black lug sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.02 (1).jpeg'],
    alts: ['Pair of grey and charcoal retro jogger sneakers with black lugged outsole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kickverse, Kicks Kenya, UrbanTreks (retro wedge-sole jogger sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:02Z',
  },
  {
    id: 'fb-sho-014',
    slug: 'off-white-and-burgundy-retro-suede-panel-sneakers',
    name: 'Off-White & Burgundy Retro Suede-Panel Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Jogger Sneakers',
    subcategory: 'Wedge-Sole Retro Sneakers',
    intendedAudience: 'Unisex',
    color: 'White & Burgundy',
    price: 4200,
    shortDescription: 'Off-white and stone retro jogger sneakers accented with a deep burgundy emblem and gum lug sole.',
    description:
      'Clean off-white retro runner sneakers finished with soft beige suede-look overlays, a contrasting deep burgundy side emblem, white flared midsole, and honey gum lugged outsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.02 (2).jpeg'],
    alts: ['Pair of off-white and burgundy retro jogger sneakers with gum lugged outsole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kickverse, Kicks Kenya, UrbanTreks (retro wedge-sole jogger sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:02Z',
  },
  {
    id: 'fb-sho-015',
    slug: 'cream-and-navy-retro-suede-panel-sneakers',
    name: 'Cream & Navy Retro Suede-Panel Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Jogger Sneakers',
    subcategory: 'Wedge-Sole Retro Sneakers',
    intendedAudience: 'Unisex',
    color: 'Beige & Navy',
    price: 4100,
    shortDescription: 'Cream and beige retro jogger sneakers featuring a bold navy side emblem and gum traction sole.',
    description:
      'Neutral cream retro jogger sneakers detailed with warm beige overlays, a deep navy blue side emblem, white flared wedge midsole, and a wrap-up gum lugged sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.02 (3).jpeg'],
    alts: ['Pair of cream and navy retro jogger sneakers with gum lugged outsole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kickverse, Kicks Kenya, UrbanTreks (retro wedge-sole jogger sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:02Z',
  },
  {
    id: 'fb-sho-016',
    slug: 'white-and-black-retro-suede-panel-sneakers',
    name: 'White & Black Retro Suede-Panel Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Jogger Sneakers',
    subcategory: 'Wedge-Sole Retro Sneakers',
    intendedAudience: 'Unisex',
    color: 'White & Black',
    price: 3950,
    shortDescription: 'Crisp white and stone retro jogger sneakers with black side emblem and black lug outsole.',
    description:
      'Easy-to-pair white and light stone retro jogger sneakers finished with a bold black side emblem, clean white laces, and a grippy black lugged outsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.02.jpeg'],
    alts: ['Pair of white and black retro jogger sneakers with black lugged outsole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kickverse, Kicks Kenya, UrbanTreks (retro wedge-sole jogger sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:02Z',
  },
  {
    id: 'fb-sho-017',
    slug: 'red-and-white-chunky-sculpted-sole-trainers',
    name: 'Red & White Chunky Sculpted-Sole Trainers',
    department: 'footwear',
    category: 'chunky-trainers',
    categoryName: 'Chunky Trainers',
    productType: 'Chunky Lifestyle Trainers',
    subcategory: 'Cushioned Streetwear Trainers',
    intendedAudience: 'Unisex',
    color: 'Red & White',
    price: 4450,
    shortDescription: 'Vibrant red textured-mesh trainers mounted on an oversized geometric white chunky sole.',
    description:
      'Eye-catching streetwear trainers pairing a bright red structured upper and crisp white laces with a tall, boldly sculpted white geometric platform midsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.03 (1).jpeg'],
    alts: ['Pair of bright red trainers with white laces and oversized sculpted white sole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,000 – 5,000',
      sources: ['Jumia Kenya & Kilimall Kenya (chunky sculpted streetwear trainers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:03Z',
  },
  {
    id: 'fb-sho-018',
    slug: 'red-and-black-corduroy-low-top-skate-sneakers',
    name: 'Red & Black Corduroy Low-Top Skate Sneakers',
    department: 'footwear',
    category: 'skate-sneakers',
    categoryName: 'Skate Sneakers',
    productType: 'Corduroy Skate Sneakers',
    subcategory: 'Low-Top Skate Shoes',
    intendedAudience: 'Unisex',
    color: 'Red & Black',
    price: 2950,
    shortDescription: 'Two-tone red and black ribbed corduroy low-top skate sneakers with white laces and black foxing.',
    description:
      'Low-top skate-style lace-up sneakers crafted with a textured crimson-red and black corduroy-look upper, crisp white laces, and an all-black vulcanized-style sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.03 (2).jpeg'],
    alts: ['Pair of red and black ribbed corduroy low-top skate sneakers with white laces'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,879 – 3,500',
      sources: ['Kilimall Kenya, Shau Brands, UrbanTreks (corduroy low-top skate sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:03Z',
  },
  {
    id: 'fb-sho-019',
    slug: 'grey-and-black-corduroy-low-top-skate-sneakers',
    name: 'Grey & Black Corduroy Low-Top Skate Sneakers',
    department: 'footwear',
    category: 'skate-sneakers',
    categoryName: 'Skate Sneakers',
    productType: 'Corduroy Skate Sneakers',
    subcategory: 'Low-Top Skate Shoes',
    intendedAudience: 'Unisex',
    color: 'Grey & Black',
    price: 2850,
    shortDescription: 'Ribbed grey and black corduroy-style low-top skate sneakers with white laces and black sole.',
    description:
      'Casual low-top skate sneakers combining textured medium-grey corduroy-look side panels with black vamp overlays, white laces, and a black flat rubber-look sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.03 (3).jpeg'],
    alts: ['Pair of grey and black ribbed corduroy low-top skate sneakers with black sole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,879 – 3,500',
      sources: ['Kilimall Kenya, Shau Brands, UrbanTreks (corduroy low-top skate sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:03Z',
  },
  {
    id: 'fb-sho-020',
    slug: 'triple-black-retro-suede-panel-sneakers',
    name: 'Triple Black Retro Suede-Panel Sneakers',
    department: 'footwear',
    category: 'retro-sneakers',
    categoryName: 'Retro Sneakers',
    productType: 'Retro Jogger Sneakers',
    subcategory: 'Wedge-Sole Retro Sneakers',
    intendedAudience: 'Unisex',
    color: 'Black',
    price: 4250,
    shortDescription: 'All-black retro jogger sneakers with tonal matte overlays, gloss-black emblem, and lugged outsole.',
    description:
      'Stealth triple-black retro jogger sneakers featuring tonal matte suede-look panels, a subtle contrast black side emblem, black midsole, and full wrap-up black lugged outsole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.03.jpeg'],
    alts: ['Pair of triple-black retro jogger sneakers with black lugged outsole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 3,500 – 5,500',
      sources: ['Kickverse, Kicks Kenya, UrbanTreks (triple-black retro jogger sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:03Z',
  },
  {
    id: 'fb-sho-021',
    slug: 'charcoal-grey-corduroy-white-sole-skate-sneakers',
    name: 'Charcoal Grey Corduroy White-Sole Skate Sneakers',
    department: 'footwear',
    category: 'skate-sneakers',
    categoryName: 'Skate Sneakers',
    productType: 'Corduroy Skate Sneakers',
    subcategory: 'Low-Top Skate Shoes',
    intendedAudience: 'Unisex',
    color: 'Grey',
    price: 2750,
    shortDescription: 'Charcoal grey ribbed corduroy low-top skate sneakers paired with white laces and white sole.',
    description:
      'Everyday low-top lace-up skate sneakers in textured charcoal grey corduroy-look fabric accented with crisp white laces and a clean white flat sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.04 (1).jpeg'],
    alts: ['Pair of charcoal grey ribbed corduroy low-top skate sneakers with white sole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,879 – 3,500',
      sources: ['Kilimall Kenya, Shau Brands, UrbanTreks (corduroy low-top skate sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:04Z',
  },
  {
    id: 'fb-sho-022',
    slug: 'brown-and-black-corduroy-white-sole-skate-sneakers',
    name: 'Brown & Black Corduroy White-Sole Skate Sneakers',
    department: 'footwear',
    category: 'skate-sneakers',
    categoryName: 'Skate Sneakers',
    productType: 'Corduroy Skate Sneakers',
    subcategory: 'Low-Top Skate Shoes',
    intendedAudience: 'Unisex',
    color: 'Brown & Black',
    price: 3050,
    shortDescription: 'Two-tone warm brown and black ribbed corduroy low-top skate sneakers with black laces and white sole.',
    description:
      'Textured low-top skate sneakers combining a black ribbed corduroy-look forefoot with warm chestnut-brown collar panels, black laces, and a contrasting white flat sole.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.04 (2).jpeg'],
    alts: ['Brown and black ribbed corduroy low-top skate sneaker with crisp white sole'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 2,400 – 3,800',
      sources: ['Shau Brands, UrbanTreks, Kilimall Kenya (two-tone corduroy skate sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:04Z',
  },
  {
    id: 'fb-sho-023',
    slug: 'all-black-corduroy-low-top-skate-sneakers',
    name: 'All-Black Corduroy Low-Top Skate Sneakers',
    department: 'footwear',
    category: 'skate-sneakers',
    categoryName: 'Skate Sneakers',
    productType: 'Corduroy Skate Sneakers',
    subcategory: 'Low-Top Skate Shoes',
    intendedAudience: 'Unisex',
    color: 'Black',
    price: 2650,
    shortDescription: 'All-black ribbed corduroy low-top skate sneakers with contrasting white laces and black sole.',
    description:
      'Minimalist low-top skate sneakers in black textured corduroy-look fabric with contrasting white laces and an all-black flat outsole for versatile daily wear.',
    folder: 'JB Shoes',
    files: ['WhatsApp Image 2026-09-24 at 14.43.04.jpeg'],
    alts: ['Pair of all-black ribbed corduroy low-top skate sneakers with white laces'],
    priceResearch: {
      benchmarkRangeKes: 'KSh 1,879 – 3,200',
      sources: ['Kilimall Kenya, Shau Brands (all-black corduroy low-top skate sneakers)'],
      researchDate: FALLBACK_RESEARCH_DATE,
      confidence: 'high',
    },
    createdAt: '2026-09-24T14:43:04Z',
  },
];

export const FALLBACK_PRODUCTS: Product[] = FALLBACK_SEEDS.map(buildFallbackProduct);

export const FALLBACK_CATEGORIES: Category[] = [
  { slug: 'fashion', name: 'Fashion', description: 'Women’s dresses, jumpsuits, coordinated skirt sets, and layering pieces.', department: 'fashion' },
  { slug: 'dresses', name: 'Dresses', description: 'Mini, midi, maxi, shirt, wrap, and evening dresses.', department: 'fashion', parentSlug: 'fashion' },
  { slug: 'jumpsuits-rompers', name: 'Jumpsuits & Rompers', description: 'Wide-leg, tailored, utility, and evening jumpsuits and playsuits.', department: 'fashion', parentSlug: 'fashion' },
  { slug: 'two-piece-sets', name: 'Two-Piece Sets', description: 'Coordinated blouse, jacket, and skirt sets.', department: 'fashion', parentSlug: 'fashion' },
  { slug: 'knitwear-layering', name: 'Knitwear & Layering', description: 'Belted sweater dresses and longline cardigan sets.', department: 'fashion', parentSlug: 'fashion' },
  { slug: 'footwear', name: 'Footwear', description: 'Terrace, retro jogger, chunky lifestyle, running, and corduroy skate sneakers.', department: 'footwear' },
  { slug: 'terrace-sneakers', name: 'Terrace Sneakers', description: 'Low-profile gum-sole terrace and court sneakers.', department: 'footwear', parentSlug: 'footwear' },
  { slug: 'retro-sneakers', name: 'Retro Sneakers', description: 'Retro suede-panel jogger and motorsport-inspired low-top sneakers.', department: 'footwear', parentSlug: 'footwear' },
  { slug: 'chunky-trainers', name: 'Chunky Trainers', description: 'Sculpted-sole cushioned streetwear and lifestyle trainers.', department: 'footwear', parentSlug: 'footwear' },
  { slug: 'running-sneakers', name: 'Running Sneakers', description: 'Column-heel athletic running-style sneakers.', department: 'footwear', parentSlug: 'footwear' },
  { slug: 'skate-sneakers', name: 'Skate Sneakers', description: 'Textured corduroy low-top skate sneakers.', department: 'footwear', parentSlug: 'footwear' },
  { slug: 'kitchen-home', name: 'Kitchen & Home', description: 'Kitchen appliances, cookware, and home essentials.', department: 'kitchen-home' },
];

export const FALLBACK_COLLECTIONS: Collection[] = [
  {
    slug: 'featured',
    name: 'Featured Picks',
    description: 'Standout dresses, jumpsuits, coordinated sets, and sneakers from our current visual catalogue.',
    image: FALLBACK_PRODUCTS.find((p) => p.featured)?.images[0] ?? null,
    productIds: FALLBACK_PRODUCTS.filter((p) => p.featured).map((p) => p.id),
  },
  {
    slug: 'new-arrivals',
    name: 'New Arrivals',
    description: 'Freshly photographed fashion pieces and footwear silhouettes.',
    image: FALLBACK_PRODUCTS.find((p) => p.newArrival)?.images[0] ?? null,
    productIds: FALLBACK_PRODUCTS.filter((p) => p.newArrival).map((p) => p.id),
  },
  {
    slug: 'dresses-and-jumpsuits',
    name: 'Dresses & Jumpsuits',
    description: 'Bodycon, midi, shirt, and evening dresses alongside wide-leg and tailored jumpsuits.',
    image: FALLBACK_PRODUCTS.find((p) => p.category === 'dresses')?.images[0] ?? null,
    productIds: FALLBACK_PRODUCTS.filter((p) => p.category === 'dresses' || p.category === 'jumpsuits-rompers').map((p) => p.id),
  },
  {
    slug: 'sneaker-edit',
    name: 'Sneaker Edit',
    description: 'Gum-sole terrace classics, retro joggers, chunky trainers, column-heel runners, and corduroy skate shoes.',
    image: FALLBACK_PRODUCTS.find((p) => p.department === 'footwear')?.images[0] ?? null,
    productIds: FALLBACK_PRODUCTS.filter((p) => p.department === 'footwear').map((p) => p.id),
  },
];

const DEFAULT_PRICE_BUCKETS: PriceBucket[] = [
  { label: 'Under KES 2,500', min: 0, max: 2500 },
  { label: 'KES 2,500 – 3,500', min: 2500, max: 3500 },
  { label: 'KES 3,500 – 4,500', min: 3500, max: 4500 },
  { label: 'Over KES 4,500', min: 4500, max: null },
];

function computeFacets(products: Product[]): Facet[] {
  const map = new Map<string, Map<string, number>>();
  for (const product of products) {
    const seenForProduct = new Set<string>();
    for (const variant of product.variants) {
      for (const [attr, rawVal] of Object.entries(variant.attributes)) {
        const val = rawVal.trim();
        if (!val) continue;
        const key = `${attr}::${val}`;
        if (seenForProduct.has(key)) continue;
        seenForProduct.add(key);
        if (!map.has(attr)) map.set(attr, new Map());
        const counts = map.get(attr)!;
        counts.set(val, (counts.get(val) ?? 0) + 1);
      }
    }
  }
  const facets: Facet[] = [];
  for (const [attribute, counts] of map.entries()) {
    const values = [...counts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
    if (values.length > 0) {
      facets.push({ attribute, control: attributeDef(attribute).control, values });
    }
  }
  return facets;
}

export function discoverFallbackProducts(
  query: DiscoveryQuery,
  opts?: { maxPrice?: number | null; pageSize?: number },
): {
  items: Product[];
  facets: Facet[];
  priceBuckets: PriceBucket[];
  page: number;
  totalPages: number;
  total: number;
} {
  let scoped = [...FALLBACK_PRODUCTS];

  if (query.department) {
    scoped = scoped.filter((p) => p.department === query.department);
  }
  if (query.category) {
    scoped = scoped.filter((p) => p.category === query.category || p.department === query.category);
  }
  if (query.collection) {
    const col = FALLBACK_COLLECTIONS.find((c) => c.slug === query.collection);
    if (col) {
      const idSet = new Set(col.productIds);
      scoped = scoped.filter((p) => idSet.has(p.id));
    } else {
      scoped = [];
    }
  }
  if (query.q?.trim()) {
    const terms = query.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    scoped = scoped.filter((p) => {
      const hay = [
        p.name,
        p.shortDescription,
        p.description,
        p.categoryName ?? p.category,
        p.productType ?? '',
        p.subcategory ?? '',
        p.department,
        ...p.variants.flatMap((v) => Object.values(v.attributes)),
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
  }

  const facets = computeFacets(scoped);

  let filtered = scoped;
  if (query.attrs) {
    for (const [attr, values] of Object.entries(query.attrs)) {
      if (!values.length) continue;
      const lowerSet = new Set(values.map((v) => v.toLowerCase()));
      filtered = filtered.filter((p) =>
        p.variants.some((v) => {
          const val = v.attributes[attr];
          return val ? lowerSet.has(val.toLowerCase()) : false;
        }),
      );
    }
  }
  if (query.inStockOnly) {
    filtered = filtered.filter((p) => p.variants.some((v) => v.inStock));
  }
  if (opts?.maxPrice != null && Number.isFinite(opts.maxPrice)) {
    filtered = filtered.filter((p) => p.price <= opts.maxPrice!);
  }

  const sort = query.sort ?? 'featured';
  if (sort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  } else if (sort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  } else if (sort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'newest') {
    filtered.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0) || b.createdAt.localeCompare(a.createdAt));
  } else {
    filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id.localeCompare(b.id));
  }

  const pageSize = Math.max(1, opts?.pageSize ?? 24);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    facets,
    priceBuckets: DEFAULT_PRICE_BUCKETS,
    page,
    totalPages,
    total,
  };
}

export function getFallbackProductBySlug(slug: string): Product | null {
  return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export function getFallbackSuggestions(query: string): Array<{ type: 'product' | 'category' | 'collection'; label: string; href: string }> {
  const clean = query.trim().toLowerCase();
  if (clean.length < 2) return [];
  const results: Array<{ type: 'product' | 'category' | 'collection'; label: string; href: string }> = [];

  for (const cat of FALLBACK_CATEGORIES) {
    if (cat.name.toLowerCase().includes(clean)) {
      results.push({ type: 'category', label: cat.name, href: `/categories/${cat.slug}` });
    }
    if (results.length >= 3) break;
  }
  for (const col of FALLBACK_COLLECTIONS) {
    if (col.name.toLowerCase().includes(clean)) {
      results.push({ type: 'collection', label: col.name, href: `/collections/${col.slug}` });
    }
  }
  for (const product of FALLBACK_PRODUCTS) {
    const hay = `${product.name} ${product.productType ?? ''} ${product.categoryName ?? ''}`.toLowerCase();
    if (hay.includes(clean)) {
      results.push({ type: 'product', label: product.name, href: `/products/${product.slug}` });
    }
    if (results.length >= 8) break;
  }
  return results;
}
