import { queryOptions } from '@tanstack/react-query';
import {
  fetchCart,
  fetchCatalog,
  fetchHome,
  fetchLatencyConfig,
  fetchProduct,
  fetchProductRecommendations,
  fetchProductReviews,
} from './api-client.ts';
import type { CatalogQueryParams } from './types.ts';

export const DEFAULT_STALE_TIME_MS = 30_000;

export const normalizeCatalogParams = (params: CatalogQueryParams): CatalogQueryParams => ({
  q: params.q?.trim() || undefined,
  category: params.category && params.category !== 'all' ? params.category : undefined,
  sort: params.sort && params.sort !== 'featured' ? params.sort : 'featured',
  minPrice: typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice) ? params.minPrice : undefined,
  maxPrice: typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice) ? params.maxPrice : undefined,
  page: params.page && params.page > 1 ? params.page : 1,
  limit: params.limit && params.limit > 0 ? params.limit : 12,
});

export const queryKeys = {
  home: ['home'] as const,
  catalog: (params: CatalogQueryParams) => ['catalog', normalizeCatalogParams(params)] as const,
  product: (slug: string) => ['product', slug] as const,
  productReviews: (slug: string) => ['product', slug, 'reviews'] as const,
  productRecommendations: (slug: string) => ['product', slug, 'recommendations'] as const,
  cart: ['cart'] as const,
  latencyConfig: ['latency-config'] as const,
};

export const homeQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.home,
    queryFn: ({ signal }) => fetchHome({ signal }),
    staleTime: DEFAULT_STALE_TIME_MS,
  });

export const catalogQueryOptions = (params: CatalogQueryParams = {}) => {
  const normalized = normalizeCatalogParams(params);
  return queryOptions({
    queryKey: queryKeys.catalog(normalized),
    queryFn: ({ signal }) => fetchCatalog(normalized, { signal }),
    staleTime: DEFAULT_STALE_TIME_MS,
  });
};

export const productQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.product(slug),
    queryFn: ({ signal }) => fetchProduct(slug, { signal }),
    staleTime: DEFAULT_STALE_TIME_MS,
  });

export const productReviewsQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.productReviews(slug),
    queryFn: ({ signal }) => fetchProductReviews(slug, { signal }),
    staleTime: DEFAULT_STALE_TIME_MS,
  });

export const productRecommendationsQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.productRecommendations(slug),
    queryFn: ({ signal }) => fetchProductRecommendations(slug, { signal }),
    staleTime: DEFAULT_STALE_TIME_MS,
  });

export const cartQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.cart,
    queryFn: ({ signal }) => fetchCart({ signal }),
    staleTime: DEFAULT_STALE_TIME_MS,
  });

export const latencyConfigQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.latencyConfig,
    queryFn: ({ signal }) => fetchLatencyConfig({ signal }),
    staleTime: 5_000,
  });
