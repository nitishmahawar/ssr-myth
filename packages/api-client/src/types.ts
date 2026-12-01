export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount: number;
  accentColor: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  categoryName: string;
  price: number;
  originalPrice: number | null;
  rating: number;
  reviewCount: number;
  stock: number;
  badge: string | null;
  imageUrl: string;
  specs: ProductSpec[];
  featured: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductDetailResponse {
  product: Product;
  generatedAt: string;
}

export interface ProductReviewsResponse {
  productId: string;
  slug: string;
  averageRating: number;
  totalCount: number;
  reviews: ProductReview[];
}

export interface ProductRecommendationsResponse {
  productId: string;
  items: Product[];
}

export interface HeroBanner {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  badge: string;
}

export interface HomeResponse {
  hero: HeroBanner;
  featuredCategories: Category[];
  trendingProducts: Product[];
  flashDeals: Product[];
  generatedAt: string;
}

export interface CatalogQueryParams {
  q?: string;
  category?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface CatalogPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface CatalogResponse {
  items: Product[];
  categories: Category[];
  pagination: CatalogPagination;
  appliedParams: CatalogQueryParams;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  categoryName: string;
  price: number;
  imageUrl: string;
  quantity: number;
  stock: number;
}

export interface CartResponse {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  shipping: number;
  total: number;
}

export interface LatencyConfig {
  preset: 'fast' | 'normal' | 'slow';
  baseDelayMs: number;
  secondaryExtraDelayMs: number;
}

export interface UpdateLatencyInput {
  preset?: 'fast' | 'normal' | 'slow';
  baseDelayMs?: number;
  secondaryExtraDelayMs?: number;
}

export interface CreateReviewInput {
  author: string;
  rating: number;
  title: string;
  comment: string;
}

export interface AddCartItemInput {
  productId: string;
  quantity?: number;
}

export interface UpdateCartItemInput {
  quantity: number;
}

export interface ApiRequestOptions {
  cache?: RequestCache;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}
