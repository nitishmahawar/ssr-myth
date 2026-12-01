import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { cors } from 'hono/cors';
import type {
  AddCartItemInput,
  CreateReviewInput,
  ProductReview,
  UpdateCartItemInput,
  UpdateLatencyInput,
} from '@ssr-myth/api-client';
import { applyDelay, getLatencyConfig, setLatencyConfig } from './latency-store.ts';
import { generateHeroBannerPng, generateProductPng } from './png-generator.ts';
import { buildCartResponse, getStoreDb, resetStoreDb } from './seed-data.ts';

const app = new Hono();

app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Accept', 'x-bench-delay'],
  }),
);
app.use('/api/*', compress());

app.get('/health', (c) => c.json({ status: 'ok', latency: getLatencyConfig() }));

app.get('/assets/images/:filename', (c) => {
  const filename = c.req.param('filename');
  c.header('Cache-Control', 'public, max-age=31536000, immutable');
  c.header('Content-Type', 'image/png');

  if (filename === 'hero-banner.png') {
    const buf = generateHeroBannerPng();
    return c.body(new Uint8Array(buf));
  }

  const match = /^product-(\d+)\.png$/.exec(filename);
  if (!match) {
    return c.notFound();
  }

  const productNumber = Number.parseInt(match[1], 10);
  const db = getStoreDb();
  const product = db.products[productNumber - 1];
  const categorySlug = product?.category ?? 'audio';
  const buf = generateProductPng(productNumber, categorySlug);
  return c.body(new Uint8Array(buf));
});

app.get('/api/config/latency', (c) => c.json(getLatencyConfig()));

app.post('/api/config/latency', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as UpdateLatencyInput;
  const updated = setLatencyConfig(body);
  return c.json(updated);
});

app.post('/api/bench/reset', (c) => {
  resetStoreDb();
  return c.json({ ok: true });
});

app.get('/api/home', async (c) => {
  await applyDelay(c, false);
  const db = getStoreDb();
  const trendingProducts = db.products.slice(0, 8);
  const flashDeals = db.products.filter((p) => p.originalPrice !== null).slice(0, 4);

  return c.json({
    hero: db.hero,
    featuredCategories: db.categories,
    trendingProducts,
    flashDeals,
    generatedAt: new Date().toISOString(),
  });
});

app.get('/api/products', async (c) => {
  await applyDelay(c, false);
  const db = getStoreDb();

  const q = c.req.query('q')?.trim().toLowerCase() ?? '';
  const category = c.req.query('category')?.trim().toLowerCase() ?? '';
  const sort = (c.req.query('sort') ?? 'featured') as
    | 'featured'
    | 'price-asc'
    | 'price-desc'
    | 'rating';
  const minPriceParam = c.req.query('minPrice');
  const maxPriceParam = c.req.query('maxPrice');
  const minPrice = minPriceParam ? Number(minPriceParam) : undefined;
  const maxPrice = maxPriceParam ? Number(maxPriceParam) : undefined;
  const page = Math.max(1, Number.parseInt(c.req.query('page') ?? '1', 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(c.req.query('limit') ?? '12', 10) || 12));

  let filtered = db.products.filter((product) => {
    if (category && category !== 'all' && product.category !== category) {
      return false;
    }
    if (q) {
      const haystack = `${product.title} ${product.shortDescription} ${product.categoryName}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    if (typeof minPrice === 'number' && !Number.isNaN(minPrice) && product.price < minPrice) {
      return false;
    }
    if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice) && product.price > maxPrice) {
      return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === 'price-asc') {
      return a.price - b.price;
    }
    if (sort === 'price-desc') {
      return b.price - a.price;
    }
    if (sort === 'rating') {
      return b.rating - a.rating || b.reviewCount - a.reviewCount;
    }
    return Number(b.featured) - Number(a.featured) || a.id.localeCompare(b.id);
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return c.json({
    items,
    categories: db.categories,
    pagination: {
      page: safePage,
      limit,
      totalItems,
      totalPages,
    },
    appliedParams: {
      q: q || undefined,
      category: category || undefined,
      sort,
      minPrice,
      maxPrice,
      page: safePage,
      limit,
    },
  });
});

app.get('/api/products/:slug', async (c) => {
  await applyDelay(c, false);
  const slug = c.req.param('slug');
  const db = getStoreDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }
  return c.json({
    product,
    generatedAt: new Date().toISOString(),
  });
});

app.get('/api/products/:slug/reviews', async (c) => {
  await applyDelay(c, true);
  const slug = c.req.param('slug');
  const db = getStoreDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }
  const reviews = db.reviewsByProductId.get(product.id) ?? [];
  return c.json({
    productId: product.id,
    slug: product.slug,
    averageRating: product.rating,
    totalCount: reviews.length,
    reviews,
  });
});

app.post('/api/products/:slug/reviews', async (c) => {
  await applyDelay(c, false);
  const slug = c.req.param('slug');
  const db = getStoreDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }

  const body = (await c.req.json()) as CreateReviewInput;
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
  const review: ProductReview = {
    id: `rev-${Date.now()}`,
    productId: product.id,
    author: body.author?.trim() || 'Anonymous Buyer',
    rating,
    title: body.title?.trim() || 'Great product',
    comment: body.comment?.trim() || 'Solid build and fast delivery.',
    verifiedPurchase: true,
    createdAt: new Date().toISOString(),
  };

  const existing = db.reviewsByProductId.get(product.id) ?? [];
  const nextReviews = [review, ...existing];
  db.reviewsByProductId.set(product.id, nextReviews);

  const avg = nextReviews.reduce((sum, item) => sum + item.rating, 0) / nextReviews.length;
  product.rating = Number(avg.toFixed(1));
  product.reviewCount = nextReviews.length;

  return c.json(review, 201);
});

app.get('/api/products/:slug/recommendations', async (c) => {
  await applyDelay(c, true);
  const slug = c.req.param('slug');
  const db = getStoreDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }

  const sameCategory = db.products.filter(
    (p) => p.id !== product.id && p.category === product.category,
  );
  const fallback = db.products.filter((p) => p.id !== product.id);
  const items = (sameCategory.length >= 4 ? sameCategory : fallback).slice(0, 4);

  return c.json({
    productId: product.id,
    items,
  });
});

app.get('/api/cart', async (c) => {
  await applyDelay(c, false);
  return c.json(buildCartResponse());
});

app.post('/api/cart/items', async (c) => {
  await applyDelay(c, false);
  const db = getStoreDb();
  const body = (await c.req.json()) as AddCartItemInput;
  const product = db.products.find((p) => p.id === body.productId);
  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }
  const addQty = Math.max(1, Math.round(body.quantity ?? 1));
  const currentQty = db.cartItems.get(product.id) ?? 0;
  db.cartItems.set(product.id, Math.min(product.stock, currentQty + addQty));
  return c.json(buildCartResponse(), 201);
});

app.patch('/api/cart/items/:productId', async (c) => {
  await applyDelay(c, false);
  const db = getStoreDb();
  const productId = c.req.param('productId');
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }
  const body = (await c.req.json()) as UpdateCartItemInput;
  const nextQty = Math.round(body.quantity);
  if (nextQty <= 0) {
    db.cartItems.delete(productId);
  } else {
    db.cartItems.set(productId, Math.min(product.stock, nextQty));
  }
  return c.json(buildCartResponse());
});

app.delete('/api/cart/items/:productId', async (c) => {
  await applyDelay(c, false);
  const db = getStoreDb();
  const productId = c.req.param('productId');
  db.cartItems.delete(productId);
  return c.json(buildCartResponse());
});

const port = Number(process.env.PORT ?? 4000);
console.log(`[api] listening on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
