import { API_BASE_URL } from './config.ts';
import type {
  AddCartItemInput,
  ApiRequestOptions,
  CartResponse,
  CatalogQueryParams,
  CatalogResponse,
  CreateReviewInput,
  HomeResponse,
  LatencyConfig,
  ProductDetailResponse,
  ProductRecommendationsResponse,
  ProductReview,
  ProductReviewsResponse,
  UpdateCartItemInput,
  UpdateLatencyInput,
} from './types.ts';

export class ApiError extends Error {
  public readonly status: number;
  public readonly path: string;

  constructor(status: number, path: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.path = path;
  }
}

export const apiFetch = async <T>(
  path: string,
  init: RequestInit = {},
  options: ApiRequestOptions = {},
): Promise<T> => {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers ?? {}),
  };

  const response = await fetch(url, {
    ...init,
    headers,
    cache: options.cache ?? init.cache,
    signal: options.signal ?? init.signal,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new ApiError(response.status, path, errorText || `Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
};

export const buildCatalogQueryString = (params: CatalogQueryParams): string => {
  const search = new URLSearchParams();
  if (params.q && params.q.trim()) {
    search.set('q', params.q.trim());
  }
  if (params.category && params.category !== 'all') {
    search.set('category', params.category);
  }
  if (params.sort && params.sort !== 'featured') {
    search.set('sort', params.sort);
  }
  if (typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice)) {
    search.set('minPrice', String(params.minPrice));
  }
  if (typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice)) {
    search.set('maxPrice', String(params.maxPrice));
  }
  if (typeof params.page === 'number' && params.page > 1) {
    search.set('page', String(params.page));
  }
  if (typeof params.limit === 'number' && params.limit > 0) {
    search.set('limit', String(params.limit));
  }
  const serialized = search.toString();
  return serialized ? `?${serialized}` : '';
};

export const fetchHome = (options?: ApiRequestOptions): Promise<HomeResponse> =>
  apiFetch<HomeResponse>('/api/home', { method: 'GET' }, options);

export const fetchCatalog = (
  params: CatalogQueryParams = {},
  options?: ApiRequestOptions,
): Promise<CatalogResponse> => {
  const queryString = buildCatalogQueryString(params);
  return apiFetch<CatalogResponse>(`/api/products${queryString}`, { method: 'GET' }, options);
};

export const fetchProduct = (
  slug: string,
  options?: ApiRequestOptions,
): Promise<ProductDetailResponse> =>
  apiFetch<ProductDetailResponse>(`/api/products/${encodeURIComponent(slug)}`, { method: 'GET' }, options);

export const fetchProductReviews = (
  slug: string,
  options?: ApiRequestOptions,
): Promise<ProductReviewsResponse> =>
  apiFetch<ProductReviewsResponse>(
    `/api/products/${encodeURIComponent(slug)}/reviews`,
    { method: 'GET' },
    options,
  );

export const fetchProductRecommendations = (
  slug: string,
  options?: ApiRequestOptions,
): Promise<ProductRecommendationsResponse> =>
  apiFetch<ProductRecommendationsResponse>(
    `/api/products/${encodeURIComponent(slug)}/recommendations`,
    { method: 'GET' },
    options,
  );

export const submitProductReview = (
  slug: string,
  input: CreateReviewInput,
  options?: ApiRequestOptions,
): Promise<ProductReview> =>
  apiFetch<ProductReview>(
    `/api/products/${encodeURIComponent(slug)}/reviews`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    options,
  );

export const fetchCart = (options?: ApiRequestOptions): Promise<CartResponse> =>
  apiFetch<CartResponse>('/api/cart', { method: 'GET' }, options);

export const addCartItem = (
  input: AddCartItemInput,
  options?: ApiRequestOptions,
): Promise<CartResponse> =>
  apiFetch<CartResponse>(
    '/api/cart/items',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    options,
  );

export const updateCartItem = (
  productId: string,
  input: UpdateCartItemInput,
  options?: ApiRequestOptions,
): Promise<CartResponse> =>
  apiFetch<CartResponse>(
    `/api/cart/items/${encodeURIComponent(productId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
    options,
  );

export const removeCartItem = (
  productId: string,
  options?: ApiRequestOptions,
): Promise<CartResponse> =>
  apiFetch<CartResponse>(
    `/api/cart/items/${encodeURIComponent(productId)}`,
    {
      method: 'DELETE',
    },
    options,
  );

export const fetchLatencyConfig = (options?: ApiRequestOptions): Promise<LatencyConfig> =>
  apiFetch<LatencyConfig>('/api/config/latency', { method: 'GET' }, options);

export const updateLatencyConfig = (
  input: UpdateLatencyInput,
  options?: ApiRequestOptions,
): Promise<LatencyConfig> =>
  apiFetch<LatencyConfig>(
    '/api/config/latency',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    options,
  );

export const resetBenchmarkState = (options?: ApiRequestOptions): Promise<{ ok: boolean }> =>
  apiFetch<{ ok: boolean }>('/api/bench/reset', { method: 'POST' }, options);
