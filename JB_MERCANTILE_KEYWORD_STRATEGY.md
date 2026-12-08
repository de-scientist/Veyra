# JB Mercantile — Kenya-First Keyword & Search Intent Strategy

**Domain:** `https://jbmercantile.co.ke`
**Market:** Kenya (KES / M-Pesa)
**Status Note:** No external keyword-volume API (e.g., Google Keyword Planner, Ahrefs, Semrush) is connected in this environment. Accordingly, **zero search volumes or difficulty scores are invented**. All keyword clusters below are **strategic hypotheses grounded in JB Mercantile's actual catalogue and Kenyan retail structure**, requiring validation in Google Search Console once live impressions accrue.

---

## 1. Strategic Principles

1. **Intent over raw volume:** Prioritize commercial and transactional queries where JB Mercantile has genuine products or verified answers.
2. **No keyword cannibalization:** Each primary intent maps to one canonical destination page.
3. **Catalogue honesty:** Kitchen & Home is preserved as an active department pillar without inventing unstocked subcategories. Men's/Women's/Footwear clusters map only to categories supported by the catalogue architecture.
4. **Natural Kenyan phrasing:** Reflect how Kenyan shoppers search (`Kenya`, `Nairobi`, `KES` / `KSh`, `M-Pesa`, `online store`). Do not fabricate physical branch claims or unverified delivery promises.

---

## 2. Keyword Clusters (Hypotheses Requiring Search Console Validation)

### Cluster 1 — Brand & Store-Level Transactional Intent
- **Primary keywords:** `JB Mercantile`, `JB Mercantile Kenya`, `jbmercantile.co.ke`
- **Supporting terms:** `online shopping Kenya`, `online clothing store Kenya`, `online shoe store Kenya`, `buy clothes online Kenya`, `buy shoes online Kenya`, `online retail store Kenya M-Pesa`
- **Target pages:**
  - Brand queries → `/` (Homepage)
  - General shopping → `/shop`

### Cluster 2 — Clothing & Fashion
- **Sub-clusters (aligned to `apps/web/lib/catalog.ts` & catalogue structure):**
  - **Dresses:** `dresses in Kenya`, `casual dresses Kenya`, `bodycon dresses Kenya`, `buy dresses online Kenya` → `/categories/dresses` (or `/shop?department=fashion`)
  - **Jeans & Trousers:** `jeans in Kenya`, `trousers Kenya`, `buy jeans online Kenya` → `/categories/jeans`, `/categories/trousers`
  - **Tops & Shirts:** `ladies tops Kenya`, `shirts in Kenya`, `casual shirts Kenya` → `/categories/tops`, `/categories/shirts`
  - **Jumpsuits & Casual Wear:** `jumpsuits Kenya`, `everyday fashion Kenya` → `/categories/jumpsuits`, `/shop?department=fashion`
  - **Women's & Men's Clothing:** `women's clothing online Kenya`, `men's clothing Kenya` → `/categories/women`, `/categories/men`

### Cluster 3 — Footwear
- **Sub-clusters (kept distinct from clothing):**
  - **Sneakers:** `sneakers in Kenya`, `buy sneakers online Kenya`, `casual sneakers Kenya` → `/categories/sneakers`
  - **Loafers & Formal Shoes:** `loafers Kenya`, `formal shoes Kenya`, `men's formal shoes Kenya` → `/categories/loafers`, `/categories/formal-shoes`
  - **Slippers & Sandals:** `slippers Kenya`, `sandals Kenya`, `everyday footwear Kenya` → `/categories/slippers`, `/categories/sandals`
  - **Department:** `buy shoes online Kenya`, `footwear store Kenya` → `/shop?department=footwear`

### Cluster 4 — Kitchen & Home (Future-Ready Framework)
- **Sub-clusters (preserved without inventing inventory):**
  - `kitchenware Kenya`, `kitchen essentials Kenya`, `home essentials Kenya`, `household products Kenya`
- **Target page:** `/shop?department=kitchen-home` and `/categories` (only populated when backend inventory is added).

### Cluster 5 — Informational, AEO & Trust Intent
- **Questions & Guides:**
  - `how to choose shoe size online Kenya` / `EU to UK shoe size guide Kenya` → `/guides/footwear-sizing-and-care`
  - `how to care for everyday clothing Kenya` / `how to buy clothes online safely` → `/guides/fashion-fit-and-care`
  - `how to pay with M-Pesa online shopping Kenya` / `JB Mercantile M-Pesa Paybill` → `/guides/shopping-with-mpesa-in-kenya` & `/faq`
  - `JB Mercantile contact number`, `JB Mercantile delivery policy`, `JB Mercantile returns` → `/contact`, `/shipping-policy`, `/returns-policy`

---

## 3. Search Intent Mapping Table (Anti-Cannibalization)

| Search Intent | Primary Target URL | Secondary / Supporting URL | Schema Type |
|---|---|---|---|
| Brand (`JB Mercantile`, `JB Mercantile Kenya`) | `/` | `/about` | `Organization`, `WebSite`, `WebPage` |
| General online shopping in Kenya | `/shop` | `/categories` | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| Department: Fashion | `/shop?department=fashion` | `/categories` | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| Department: Footwear | `/shop?department=footwear` | `/categories` | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| Department: Kitchen & Home | `/shop?department=kitchen-home` | `/categories` | `CollectionPage`, `BreadcrumbList` |
| Specific category (e.g. Sneakers, Dresses) | `/categories/[slug]` | `/shop` | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| Curated collection | `/collections/[slug]` | `/shop` | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| Specific product | `/products/[slug]` | `/categories/[slug]` | `Product`, `Offer`/`AggregateOffer`, `BreadcrumbList` |
| Business identity & contact | `/about`, `/contact` | `/` | `AboutPage`, `ContactPage`, `BreadcrumbList` |
| Customer Q&A | `/faq` | `/guides` | `WebPage`, `BreadcrumbList` |
| Buying & care guides (AEO) | `/guides/[slug]` | `/guides` | `Article`, `WebPage`, `BreadcrumbList` |
| Store policies | `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions` | `/faq` | `WebPage`, `BreadcrumbList` |
| Internal search / faceted filters | `noindex, follow` | Canonical to base route | None |

---

## 4. Validation Plan (Post-Launch)

1. Connect `https://jbmercantile.co.ke` to Google Search Console and Bing Webmaster Tools.
2. Export top queries by impressions and CTR after 30 and 60 days.
3. Replace hypothetical keyword priority with observed Kenyan query data.
4. Refine page titles, H1/H2 copy, and `/guides` topics based on real Search Console queries showing high impressions and low CTR.
