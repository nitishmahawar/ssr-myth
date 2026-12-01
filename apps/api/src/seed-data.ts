import type {
  CartItem,
  CartResponse,
  Category,
  HeroBanner,
  Product,
  ProductReview,
} from '@ssr-myth/api-client';

const createMulberry32 = (seed: number) => {
  let a = seed;
  return (): number => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const CATEGORIES_SEED: Omit<Category, 'productCount'>[] = [
  {
    id: 'cat-audio',
    slug: 'audio',
    name: 'Studio Audio',
    description: 'Reference headphones, DACs, and precision acoustic monitors.',
    accentColor: '#2563eb',
  },
  {
    id: 'cat-wearables',
    slug: 'wearables',
    name: 'Wearables',
    description: 'Titanium smartwatches, biometric rings, and telemetry bands.',
    accentColor: '#7c3aed',
  },
  {
    id: 'cat-computing',
    slug: 'computing',
    name: 'Computing',
    description: 'Compact workstations, mechanical keyboards, and OLED displays.',
    accentColor: '#0ea5e9',
  },
  {
    id: 'cat-photography',
    slug: 'photography',
    name: 'Photography',
    description: 'Prime lenses, mirrorless bodies, and anodized tripods.',
    accentColor: '#f59e0b',
  },
  {
    id: 'cat-home-tech',
    slug: 'home-tech',
    name: 'Home Tech',
    description: 'Quiet air purifiers, Matter hubs, and ambient desk lighting.',
    accentColor: '#10b981',
  },
  {
    id: 'cat-accessories',
    slug: 'accessories',
    name: 'Accessories',
    description: 'GaN power bricks, braided Thunderbolt cables, and travel cases.',
    accentColor: '#ec4899',
  },
];

const ADJECTIVES = [
  'Aurora',
  'Veloce',
  'Apex',
  'Monolith',
  'Pulse',
  'Lumen',
  'Stratos',
  'Vector',
  'Cobalt',
  'Zenith',
  'Kinetix',
  'Solstice',
];

const NOUNS_BY_CATEGORY: Record<string, string[]> = {
  audio: ['Headphones', 'Studio Monitor', 'DAC Amp', 'In-Ear Monitor', 'Condenser Mic'],
  wearables: ['Chrono Watch', 'Pulse Ring', 'Track Band', 'Sport Watch', 'Sleep Sensor'],
  computing: ['Mech Keyboard', '4K Display', 'Docking Hub', 'Precision Mouse', 'Mini PC'],
  photography: ['Prime Lens', 'Mirrorless Body', 'Carbon Tripod', 'LED Panel', 'Gimbal'],
  'home-tech': ['Air Purifier', 'Task Lamp', 'Smart Hub', 'Climate Node', 'Desk Bar'],
  accessories: ['GaN Charger', 'Thunderbolt Cable', 'Tech Pouch', 'MagSafe Stand', 'SSD Enclosure'],
};

const TIERS = ['Pro', 'Ultra', 'Air', 'Studio', 'MK II', 'Edition'];
const BADGES = ['Best Seller', 'New', 'Deal', 'Limited', null, null, null];
const REVIEW_AUTHORS = [
  'Aarav Mehta',
  'Elena Rostova',
  'Marcus Chen',
  'Sofia Alvarez',
  'Liam O’Connor',
  'Priya Nair',
  'Kenji Takahashi',
  'Hannah Brooks',
];

const REVIEW_TITLES = [
  'Zero regrets — build quality is exceptional',
  'Fast daily driver with clean industrial design',
  'Great performance, minor learning curve',
  'Surpassed expectations for the price bracket',
  'Rock-solid reliability out of the box',
  'Clean ergonomics and thoughtful accessories',
];

const REVIEW_COMMENTS = [
  'Used this extensively over the past three weeks. Latency, battery efficiency, and thermal behavior are consistently better than older gear on my desk.',
  'Packaging and anodized finish feel flagship-grade. Setup took less than two minutes and firmware updates landed cleanly.',
  'Measured real-world throughput against my previous setup and saw immediate improvements across every workflow.',
  'Very comfortable for 8-hour studio sessions. Buttons have crisp tactile feedback without any rattle.',
  'Solid value compared to competitors costing 40% more. Would gladly pick up a second unit for my travel kit.',
];

export interface StoreDatabase {
  hero: HeroBanner;
  categories: Category[];
  products: Product[];
  reviewsByProductId: Map<string, ProductReview[]>;
  cartItems: Map<string, number>;
}

const buildInitialDatabase = (): StoreDatabase => {
  const rand = createMulberry32(20261201);
  const products: Product[] = [];
  const reviewsByProductId = new Map<string, ProductReview[]>();
  const categoryCounts = new Map<string, number>();

  for (let i = 0; i < 120; i += 1) {
    const category = CATEGORIES_SEED[i % CATEGORIES_SEED.length];
    categoryCounts.set(category.slug, (categoryCounts.get(category.slug) ?? 0) + 1);

    const nouns = NOUNS_BY_CATEGORY[category.slug];
    const isAnchorProduct = i === 0;

    const adj = ADJECTIVES[i % ADJECTIVES.length];
    const noun = nouns[Math.floor(i / CATEGORIES_SEED.length) % nouns.length];
    const tier = TIERS[Math.floor(i / 12) % TIERS.length];

    const title = isAnchorProduct
      ? 'Aurora Pro Headphones'
      : `${adj} ${tier} ${noun} ${Math.floor(i / 6) + 1}`;
    const slug = isAnchorProduct
      ? 'aurora-pro-headphones'
      : `${adj}-${tier}-${noun}-${i + 1}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const basePrice = isAnchorProduct ? 349 : Math.round(49 + rand() * 850);
    const hasDiscount = isAnchorProduct || rand() > 0.62;
    const originalPrice = hasDiscount ? Math.round(basePrice * (1.15 + rand() * 0.25)) : null;
    const badge = isAnchorProduct ? 'Best Seller' : BADGES[Math.floor(rand() * BADGES.length)];

    const reviewCount = 4 + Math.floor(rand() * 5);
    const productReviews: ProductReview[] = [];
    let ratingSum = 0;

    for (let r = 0; r < reviewCount; r += 1) {
      const rating = r === 0 ? 5 : 3 + Math.floor(rand() * 3);
      ratingSum += rating;
      const day = 1 + ((i + r) % 27);
      const month = 1 + ((i + r) % 10);
      productReviews.push({
        id: `rev-${i + 1}-${r + 1}`,
        productId: `prod-${i + 1}`,
        author: REVIEW_AUTHORS[(i + r) % REVIEW_AUTHORS.length],
        rating,
        title: REVIEW_TITLES[(i + r) % REVIEW_TITLES.length],
        comment: REVIEW_COMMENTS[(i + r) % REVIEW_COMMENTS.length],
        verifiedPurchase: rand() > 0.2,
        createdAt: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T10:00:00.000Z`,
      });
    }

    const avgRating = Number((ratingSum / reviewCount).toFixed(1));
    const stock = isAnchorProduct ? 24 : Math.floor(4 + rand() * 45);

    const product: Product = {
      id: `prod-${i + 1}`,
      slug,
      title,
      shortDescription: `Precision-engineered ${category.name.toLowerCase()} hardware built for low-latency workflows.`,
      description: `${title} combines CNC-machined aerospace aluminum with next-generation internal silicon to deliver consistent performance across studio and mobile environments. Tuned with deterministic firmware profiles and modular serviceability.`,
      category: category.slug,
      categoryName: category.name,
      price: basePrice,
      originalPrice,
      rating: avgRating,
      reviewCount,
      stock,
      badge,
      imageUrl: `/assets/images/product-${i + 1}.png`,
      featured: i < 12,
      specs: [
        { label: 'Series', value: `${adj} ${tier}` },
        { label: 'Category', value: category.name },
        { label: 'Chassis', value: 'Anodized 6061 Aluminum' },
        { label: 'Connectivity', value: 'USB-C / Low-Latency Wireless' },
        { label: 'Warranty', value: '2 Years Limited' },
      ],
    };

    products.push(product);
    reviewsByProductId.set(product.id, productReviews);
  }

  const categories: Category[] = CATEGORIES_SEED.map((cat) => ({
    ...cat,
    productCount: categoryCounts.get(cat.slug) ?? 0,
  }));

  const cartItems = new Map<string, number>();
  cartItems.set('prod-1', 1);
  cartItems.set('prod-3', 1);

  return {
    hero: {
      title: 'Precision Hardware, Zero Rendering Myths.',
      subtitle:
        'Explore 120 studio-grade devices across three identical storefronts powered by Next.js SSR, Next.js CSR, and Vite + TanStack Router.',
      ctaLabel: 'Browse Catalog',
      ctaHref: '/catalog',
      imageUrl: '/assets/images/hero-banner.png',
      badge: '2026 Hardware Benchmark Collection',
    },
    categories,
    products,
    reviewsByProductId,
    cartItems,
  };
};

let db: StoreDatabase = buildInitialDatabase();

export const getStoreDb = (): StoreDatabase => db;

export const resetStoreDb = (): void => {
  db = buildInitialDatabase();
};

export const buildCartResponse = (): CartResponse => {
  const currentDb = getStoreDb();
  const items: CartItem[] = [];
  let totalQuantity = 0;
  let subtotal = 0;

  for (const [productId, quantity] of currentDb.cartItems.entries()) {
    const product = currentDb.products.find((p) => p.id === productId);
    if (!product || quantity <= 0) {
      continue;
    }
    items.push({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      categoryName: product.categoryName,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity,
      stock: product.stock,
    });
    totalQuantity += quantity;
    subtotal += product.price * quantity;
  }

  const shipping = subtotal === 0 || subtotal >= 250 ? 0 : 15;
  return {
    items,
    totalQuantity,
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
};
