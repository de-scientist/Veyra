import { departments } from './catalog';
import { DEPARTMENT_IMAGE_ALTS } from './fallback-images';

/**
 * JB Mercantile hero carousel slides (presentation config only).
 * Product listings stay DB-backed via lib/storefront.ts — this file owns
 * just the static promotional slide copy/imagery/CTA targets, reusing the
 * existing department pillars and imagery. No prices, discounts, or claims.
 */

export type HeroSlide = {
  id: string;
  departmentLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  ctaLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
};

function departmentImage(slug: string): string {
  return departments.find((d) => d.slug === slug)?.image ?? '';
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'fashion',
    departmentLabel: 'Fashion',
    eyebrow: 'JB Mercantile · Fashion',
    title: 'Everyday Fashion, Curated for Kenya',
    description:
      'Explore tailored workwear, structured dresses, and versatile wardrobe staples selected for comfort, fit, and daily confidence.',
    image: departmentImage('fashion'),
    imageAlt: DEPARTMENT_IMAGE_ALTS.fashion,
    href: '/shop?department=fashion',
    ctaLabel: 'Shop Fashion',
    secondaryHref: '/shop',
    secondaryLabel: 'Explore Full Store',
  },
  {
    id: 'footwear',
    departmentLabel: 'Footwear',
    eyebrow: 'JB Mercantile · Footwear',
    title: 'Footwear Built for Daily Movement',
    description:
      'Step into versatile sneakers, polished formal pairs, and everyday casual shoes crafted for comfort from morning to evening.',
    image: departmentImage('footwear'),
    imageAlt: DEPARTMENT_IMAGE_ALTS.footwear,
    href: '/shop?department=footwear',
    ctaLabel: 'Shop Footwear',
    secondaryHref: '/shop',
    secondaryLabel: 'Explore Full Store',
  },
  {
    id: 'kitchen-home',
    departmentLabel: 'Kitchen & Home',
    eyebrow: 'JB Mercantile · Kitchen & Home',
    title: 'Upgrade Your Kitchen & Home',
    description:
      'Practical kitchenware and dependable home essentials designed to bring everyday convenience to modern Kenyan households.',
    image: departmentImage('kitchen-home'),
    imageAlt: DEPARTMENT_IMAGE_ALTS['kitchen-home'],
    href: '/shop?department=kitchen-home',
    ctaLabel: 'Shop Kitchen & Home',
    secondaryHref: '/shop',
    secondaryLabel: 'Explore Full Store',
  },
];

export const HERO_AUTOPLAY_MS = 6000;
