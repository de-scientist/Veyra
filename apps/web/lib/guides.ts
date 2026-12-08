export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type BuyingGuide = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  directAnswer: string;
  datePublished: string;
  dateModified: string;
  departmentHref: string;
  departmentLabel: string;
  sections: GuideSection[];
};

export const BUYING_GUIDES: BuyingGuide[] = [
  {
    slug: 'footwear-sizing-and-care',
    title: 'How to Choose Footwear & Care for Your Shoes in Kenya',
    eyebrow: 'Footwear Guide',
    description:
      'Practical guidance on checking shoe sizes, comparing sneakers, loafers, slippers, and formal pairs, and keeping everyday footwear in good condition in Kenya.',
    directAnswer:
      'To choose the right shoe online at JB Mercantile, check the listed EU size and variant availability on the product page, match the shoe type to your daily routine (breathable sneakers for walking, loafers or formal pairs for work, sandals and slippers for casual wear), and follow basic surface-specific cleaning.',
    datePublished: '2026-12-08',
    dateModified: '2026-12-08',
    departmentHref: '/shop?department=footwear',
    departmentLabel: 'Shop Footwear',
    sections: [
      {
        heading: 'Checking Size and Live Availability Before Ordering',
        paragraphs: [
          'Every footwear product page on JB Mercantile lists available variants—such as EU size and colour—alongside live stock status and KES pricing.',
        ],
        bullets: [
          'Measure your foot length in centimetres against your usual EU size before selecting a variant.',
          'Select your exact size and colour option on the product page to confirm whether it is currently in stock.',
          'If a listing is marked as a catalogue preview, use the enquiry option or call customer support to confirm current availability.',
        ],
      },
      {
        heading: 'Matching Footwear Styles to Daily Use',
        paragraphs: [
          'Choosing the right construction helps shoes stay comfortable and last longer across commuting, office, and weekend wear.',
        ],
        bullets: [
          'Sneakers: suited for walking, casual outings, and all-day comfort with cushioned soles.',
          'Loafers and formal shoes: designed for office, smart-casual, and formal occasions.',
          'Sandals and slippers: practical for warm weather, quick errands, and relaxed indoor/outdoor wear.',
        ],
      },
      {
        heading: 'Basic Footwear Care Tips',
        paragraphs: [
          'Regular light maintenance prevents premature wear from dust and rain.',
        ],
        bullets: [
          'Wipe away dust or mud with a soft damp cloth after wear rather than soaking the entire shoe.',
          'Allow damp shoes to air-dry naturally away from direct heat sources.',
          'Store pairs in a dry, ventilated space to preserve shape and materials.',
        ],
      },
    ],
  },
  {
    slug: 'fashion-fit-and-care',
    title: 'Everyday Clothing Fit, Fabric & Care Guide',
    eyebrow: 'Fashion Guide',
    description:
      'How to select everyday dresses, jeans, tops, shirts, trousers, and jumpsuits online at JB Mercantile in Kenya and care for your garments.',
    directAnswer:
      'When buying clothing online at JB Mercantile, review the garment category, colour, and size variant options on the product page, confirm live KES pricing and stock status, and follow fabric-appropriate washing and drying habits to keep colours and fits consistent.',
    datePublished: '2026-12-08',
    dateModified: '2026-12-08',
    departmentHref: '/shop?department=fashion',
    departmentLabel: 'Shop Fashion',
    sections: [
      {
        heading: 'Choosing the Right Fit Online',
        paragraphs: [
          'JB Mercantile groups clothing into clear categories—including dresses, tops, shirts, jeans, trousers, and jumpsuits—so you can filter by available attributes such as size and colour.',
        ],
        bullets: [
          'Check the product description and specifications tab for material and style notes.',
          'Compare your preferred fit (relaxed, tailored, or structured) before selecting a size variant.',
          'Contact customer support if you need clarification on an item before placing your order.',
        ],
      },
      {
        heading: 'Simple Garment Care Habits',
        paragraphs: [
          'Consistent care keeps everyday clothing looking neat through repeated washes.',
        ],
        bullets: [
          'Separate darks, whites, and bright colours before washing.',
          'Use cold or cool water for structured cottons, denim, and printed tops to reduce fading.',
          'Hang shirts, dresses, and trousers neatly after drying to minimize creasing.',
        ],
      },
    ],
  },
  {
    slug: 'shopping-with-mpesa-in-kenya',
    title: 'How to Shop Online at JB Mercantile with M-Pesa',
    eyebrow: 'Shopping & Payments Guide',
    description:
      'Step-by-step answer to ordering online at JB Mercantile in Kenya, calculating delivery fees in KES, paying via M-Pesa, and tracking your order.',
    directAnswer:
      'At JB Mercantile, all prices are shown in Kenyan Shillings (KES). You add in-stock variants to your cart, preview your delivery method and total at checkout, and pay via M-Pesa STK Push or verified manual M-Pesa confirmation. Orders are confirmed as paid only after verified M-Pesa payment confirmation.',
    datePublished: '2026-12-08',
    dateModified: '2026-12-08',
    departmentHref: '/shop',
    departmentLabel: 'Browse All Products',
    sections: [
      {
        heading: 'Step 1: Browse & Select In-Stock Variants',
        paragraphs: [
          'Explore departments and categories in Kenyan Shillings (KES). On each product page, choose your preferred size, colour, or option to verify live stock status before adding to cart.',
        ],
      },
      {
        heading: 'Step 2: Preview Delivery Options & Order Totals',
        paragraphs: [
          'During checkout, choose from available pickup, local delivery, or courier delivery options across Kenya. Delivery fees are calculated from your selected method and zone before you confirm your order.',
        ],
      },
      {
        heading: 'Step 3: Pay Securely with M-Pesa',
        paragraphs: [
          'After placing your order, complete payment using M-Pesa STK Push on your phone or follow the guided manual Paybill / Pochi instructions displayed on your order confirmation screen. Orders move to fulfilment only after verified M-Pesa confirmation on our backend.',
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): BuyingGuide | undefined {
  return BUYING_GUIDES.find((guide) => guide.slug === slug);
}
