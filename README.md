# SSR vs CSR Benchmark Monorepo (`ssr-myth`)

An apples-to-apples performance lab comparing **Next.js SSR (RSC + Streaming)**, **Next.js CSR (TanStack Query)**, and **Pure CSR (Vite + TanStack Router + TanStack Query)** using the exact same UI, assets, and API backend.

---

## Monorepo Structure

| Package / App | Port | Role |
| --- | :---: | --- |
| `apps/next-ssr` (`@ssr-myth/next-ssr`) | `3001` | Next.js 15 App Router with React Server Components + parallel `<Suspense>` streaming |
| `apps/next-csr` (`@ssr-myth/next-csr`) | `3002` | Next.js 15 App Router static shell + client-only TanStack Query |
| `apps/vite-csr` (`@ssr-myth/vite-csr`) | `3003` | Vite 6 + React 19 + TanStack Router (`intent` preload) + TanStack Query |
| `apps/api` (`@ssr-myth/api`) | `4000` | Shared Hono API server with deterministic seeded data, PNG generator, and runtime latency profiles |
| `packages/api-client` (`@ssr-myth/api-client`) | — | Typed fetch client, shared TypeScript `interface` definitions, and TanStack `queryOptions` factories |
| `packages/ui` (`@ssr-myth/ui`) | — | Shared Tailwind CSS v4 storefront UI, matching loading skeletons, adapter components, and live Performance HUD |
| `packages/bench` (`@ssr-myth/bench`) | — | Automated Playwright production benchmark suite generating `benchmark-report.md` and `benchmark-report.json` |

---

## How the Three Storefronts Differ

All three apps implement the **VELOCE** e-commerce storefront (`/` Home, `/catalog` filterable & paginated catalog, `/products/[slug]` product detail + reviews + recommendations, and `/cart` shopping cart):

1. **`apps/next-ssr` (Next.js 15 SSR — Streaming RSC)**
   - Uses `export const dynamic = 'force-dynamic'` and `cache: 'no-store'` on all routes.
   - Layout shell streams immediately while page data streams in via `<Suspense>` boundaries (`ProductPrimaryStream`, `ProductReviewsStream`, `ProductRecommendationsStream` run in parallel).
   - Cart and review mutations use Next.js Server Actions (`revalidatePath`).
   - Uses `next/image` optimization.

2. **`apps/next-csr` (Next.js 15 CSR — Static Shell + TanStack Query)**
   - Pre-renders static HTML shells for `/`, `/catalog`, and `/cart` with zero server-side API calls.
   - Fetches and caches all data client-side via TanStack Query (`staleTime: 30_000`) and mutates via `useMutation` + `invalidateQueries`.
   - Uses `next/image` optimization.

3. **`apps/vite-csr` (Vite 6 + TanStack Router + TanStack Query)**
   - Pure client-side SPA using code-based TanStack Router with `defaultPreload: 'intent'` (`50ms` delay) and non-blocking route `loader` `prefetchQuery` calls.
   - Shares the exact same `queryOptions` and `staleTime: 30_000` as `next-csr`.
   - Uses plain `<img>` tags with `fetchPriority="high"` on LCP images.
   - Served in production by a lightweight Hono Node static server (`apps/vite-csr/server.ts`) with `compress()` gzip encoding and `immutable` cache headers for `/assets/*` so compression matches `next start`.

---

## Shared API & Latency Simulation (`apps/api`)

`apps/api` serves deterministic hardware catalog data (6 categories, 120 products, seeded reviews, and mutable cart state) plus pure-Node generated PNG assets (`/assets/images/hero-banner.png`, `/assets/images/product-1.png` ... `product-120.png`).

### Key Endpoints
- `GET /health` — Health status and active latency configuration
- `GET /api/home` — Hero banner, featured categories, trending products, flash deals
- `GET /api/products` — Search (`q`), category filter, price cap (`maxPrice`), sort, pagination (`page`, `limit`)
- `GET /api/products/:slug` — Primary product details (`baseDelayMs`)
- `GET /api/products/:slug/reviews` & `POST /api/products/:slug/reviews` — Secondary endpoint (`baseDelayMs + secondaryExtraDelayMs`)
- `GET /api/products/:slug/recommendations` — Secondary endpoint (`baseDelayMs + secondaryExtraDelayMs`)
- `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:productId`, `DELETE /api/cart/items/:productId`
- `GET /api/config/latency` & `POST /api/config/latency` — Switch latency presets at runtime:
  - `fast`: `0ms` base / `+0ms` secondary
  - `normal`: `150ms` base / `+150ms` secondary
  - `slow`: `500ms` base / `+300ms` secondary
- `POST /api/bench/reset` — Reset cart and reviews back to deterministic seed state

---

## Getting Started

### Prerequisites
- **Node.js** `>= 22`
- **pnpm** (`packageManager: pnpm@12.14.0`)

### Install Dependencies
```bash
pnpm install
```

### Run in Development Mode
```bash
pnpm dev
```

### Typecheck, Build, and Run in Production Mode
```bash
pnpm typecheck
pnpm build
pnpm start:all
```

Once running, open:
- **Next.js SSR**: http://localhost:3001
- **Next.js CSR**: http://localhost:3002
- **Vite + TanStack**: http://localhost:3003
- **Shared API Health**: http://localhost:4000/health

### Run Automated Playwright Benchmarks
```bash
# Uses existing production builds
pnpm bench

# Or rebuild all apps first and run benchmarks
pnpm --filter @ssr-myth/bench run bench -- --build
```

You can override the iteration count per scenario via `BENCH_ITERATIONS` (default `5`):
```bash
BENCH_ITERATIONS=3 pnpm bench
```

---

## Live Performance HUD

Every storefront includes a collapsible Performance HUD (bottom-right) and a cross-app stack switcher in the header (`Next SSR` / `Next CSR` / `Vite CSR`):
- Live **Web Vitals**: `TTFB`, `FCP`, `LCP`, `CLS`, `INP`
- **JS Transferred (KB)** and **Soft Navigation duration (ms)**
- One-click **API Latency Profile** toggle (`0ms Fast`, `150ms`, `500ms`)
- Pass `?hud=0` in the URL (used automatically by `pnpm bench`) to hide the HUD during automated runs.

---

## Benchmark Results (Median of 5 Production Runs)

Full generated output: [`benchmark-report.md`](./benchmark-report.md).

### Cold Load Scenarios

| Scenario | Route | Stack | TTFB (ms) | FCP (ms) | LCP (ms) | Primary Ready (ms) | Full Ready (ms) | CLS | JS (KB) |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A: Fast API (0ms) | `/` | **Next.js SSR** | 35.1 | 220 | 552 | 615.4 | 643.7 | 0 | 130.3 |
| A: Fast API (0ms) | `/` | **Next.js CSR** | 7.6 | 156 | 480 | 518.3 | 532.5 | 0 | 144.5 |
| A: Fast API (0ms) | `/` | **Vite + TanStack** | 3.9 | 288 | 456 | 462.2 | 479.7 | 0 | 123.7 |
| B: Normal API (150ms) | `/products/aurora-pro-headphones` | **Next.js SSR** | 19.1 | 164 | 524 | 545.8 | 566.7 | 0 | 130.3 |
| B: Normal API (150ms) | `/products/aurora-pro-headphones` | **Next.js CSR** | 19.3 | 176 | 548 | 587.7 | 674.6 | 0.02 | 145.5 |
| B: Normal API (150ms) | `/products/aurora-pro-headphones` | **Vite + TanStack** | 3.5 | 272 | 416 | 413.7 | 535.8 | 0.02 | 123.7 |
| C: Slow API (500ms) | `/catalog` | **Next.js SSR** | 18.1 | 172 | 916 | 938.9 | 962.2 | 0 | 130.5 |
| C: Slow API (500ms) | `/catalog` | **Next.js CSR** | 5.7 | 148 | 960 | 1096.3 | 1113.2 | 0 | 144.5 |
| C: Slow API (500ms) | `/catalog` | **Vite + TanStack** | 3.6 | 288 | 812 | 1123.3 | 1146.2 | 0 | 123.7 |
| D: Fast 4G + 4x CPU (150ms) | `/` | **Next.js SSR** | 150.1 | 1000 | 3004 | 3216.8 | 3384.2 | 0 | 130.3 |
| D: Fast 4G + 4x CPU (150ms) | `/` | **Next.js CSR** | 150.1 | 1044 | 3888 | 4285.6 | 4343.4 | 0 | 144.5 |
| D: Fast 4G + 4x CPU (150ms) | `/` | **Vite + TanStack** | 150.1 | 2436 | 3660 | 3764.4 | 3828.7 | 0 | 123.7 |
| D: Fast 4G + 4x CPU (150ms) | `/products/aurora-pro-headphones` | **Next.js SSR** | 150.1 | 1120 | 2492 | 3437.5 | 3704.1 | 0.02 | 130.3 |
| D: Fast 4G + 4x CPU (150ms) | `/products/aurora-pro-headphones` | **Next.js CSR** | 150.1 | 980 | 3496 | 4253.7 | 4344.1 | 0.02 | 145.5 |
| D: Fast 4G + 4x CPU (150ms) | `/products/aurora-pro-headphones` | **Vite + TanStack** | 150.1 | 2412 | 3584 | 3725 | 3805.6 | 0 | 123.7 |

### Soft Navigation Journey (Normal API: 150ms / +150ms)

| Stack | Home -> Catalog (ms) | Catalog -> Product Primary (120ms hover) (ms) | Catalog -> Product Full (ms) | Product -> Catalog Warm (ms) |
| --- | ---: | ---: | ---: | ---: |
| **Next.js SSR** | 909 | 922.7 | 942.9 | 883.5 |
| **Next.js CSR** | 376 | 385.7 | 494 | 96 |
| **Vite + TanStack** | 300.8 | 161.6 | 320.3 | 95.4 |

### Key Takeaways

- **Cold Load on 4G / Throttled CPU & Slow APIs → Next.js SSR wins:** SSR starts fetching API data on the server at `t ≈ 0` and streams HTML/LCP content before the client finishes downloading and parsing JS (`2492–3004ms` LCP vs `3584–3660ms` on Vite and `3496–3888ms` on Next CSR).
- **In-App Navigation & Fast Networks → Vite + TanStack wins:** Hover-intent preloading (`161.6ms` with `120ms` hover), client query caching (`95.4ms` warm back-nav), and the smallest JS bundle (`123.7 KB`) make multi-page browsing `3x–9x` faster than dynamic SSR (`883.5–942.9ms`).
- **Pure Client-Side Next.js CSR lags behind both:** It carries Next.js's largest JS payload (`144.5–145.5 KB`) without getting SSR's server-side fetch head start or TanStack Router's hover-intent loader preloading.
