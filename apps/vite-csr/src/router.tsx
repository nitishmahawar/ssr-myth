import { QueryClient, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import {
  DEFAULT_STALE_TIME_MS,
  cartQueryOptions,
  catalogQueryOptions,
  homeQueryOptions,
  productQueryOptions,
  productRecommendationsQueryOptions,
  productReviewsQueryOptions,
} from '@ssr-myth/api-client';
import type { CatalogQueryParams } from '@ssr-myth/api-client';
import { PerformanceHud, StoreFooter, StoreHeader } from '@ssr-myth/ui';
import { ViteLinkAdapter } from './components/vite-adapters.tsx';
import { CartRouteView } from './routes/cart-route.tsx';
import { CatalogRouteView } from './routes/catalog-route.tsx';
import { HomeRouteView } from './routes/home-route.tsx';
import { ProductDetailRouteView } from './routes/product-detail-route.tsx';

export interface RouterContext {
  queryClient: QueryClient;
}

const ViteCartBadge = () => {
  const { data } = useQuery(cartQueryOptions());
  return (
    <span
      className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
      data-testid="cart-count-badge"
    >
      {data?.totalQuantity ?? '-'}
    </span>
  );
};

const RootLayout = () => {
  const queryClient = useQueryClient();

  return (
    <>
      <StoreHeader
        Link={ViteLinkAdapter}
        stackId="vite-csr"
        stackLabel="Vite CSR"
        cartCountSlot={<ViteCartBadge />}
      />
      <main className="mx-auto min-h-[calc(100vh-14rem)] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <StoreFooter Link={ViteLinkAdapter} stackLabel="Vite 6 + TanStack Router + TanStack Query" />
      <PerformanceHud
        stackId="vite-csr"
        stackLabel="Vite CSR"
        onLatencyChanged={() => {
          void queryClient.invalidateQueries();
        }}
      />
    </>
  );
};

const rootRoute = createRootRouteWithContext<RouterContext>()({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(cartQueryOptions());
  },
  component: RootLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(homeQueryOptions());
  },
  component: HomeRouteView,
});

const parseSearchParams = (search: Record<string, unknown>): CatalogQueryParams => {
  const sortRaw = typeof search.sort === 'string' ? search.sort : undefined;
  const sort =
    sortRaw === 'price-asc' || sortRaw === 'price-desc' || sortRaw === 'rating'
      ? sortRaw
      : 'featured';
  const maxPriceNum = search.maxPrice ? Number(search.maxPrice) : undefined;
  const pageNum = search.page ? Number.parseInt(String(search.page), 10) : 1;

  return {
    q: typeof search.q === 'string' && search.q.trim() ? search.q.trim() : undefined,
    category:
      typeof search.category === 'string' && search.category.trim()
        ? search.category.trim()
        : undefined,
    sort,
    maxPrice: maxPriceNum && !Number.isNaN(maxPriceNum) ? maxPriceNum : undefined,
    page: pageNum > 1 ? pageNum : 1,
    limit: 12,
  };
};

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/catalog',
  validateSearch: (search: Record<string, unknown>): CatalogQueryParams => parseSearchParams(search),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(catalogQueryOptions(deps));
  },
  component: () => {
    const search = catalogRoute.useSearch();
    return <CatalogRouteView params={search} />;
  },
});

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$slug',
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(productQueryOptions(params.slug));
    void context.queryClient.prefetchQuery(productReviewsQueryOptions(params.slug));
    void context.queryClient.prefetchQuery(productRecommendationsQueryOptions(params.slug));
  },
  component: () => {
    const { slug } = productRoute.useParams();
    return <ProductDetailRouteView slug={slug} />;
  },
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(cartQueryOptions());
  },
  component: CartRouteView,
});

const routeTree = rootRoute.addChildren([homeRoute, catalogRoute, productRoute, cartRoute]);

export const createAppRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DEFAULT_STALE_TIME_MS,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    defaultPreloadDelay: 50,
    defaultPreloadStaleTime: DEFAULT_STALE_TIME_MS,
  });

  return { router, queryClient };
};
