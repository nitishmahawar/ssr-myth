import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  fetchProduct,
  fetchProductRecommendations,
  fetchProductReviews,
} from '@ssr-myth/api-client';
import {
  ProductDetailMain,
  ProductDetailSkeleton,
  ProductReadyObserver,
  ProductRecommendationsSection,
  ProductReviewsSection,
  RecommendationsSkeleton,
  ReviewsSkeleton,
} from '@ssr-myth/ui';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';
import { SsrAddToCartButton, SsrReviewForm } from '@/components/product-actions-client';

export const dynamic = 'force-dynamic';

export interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

const ProductPrimaryStream = async ({ slug }: { slug: string }) => {
  const data = await fetchProduct(slug, { cache: 'no-store' }).catch(() => null);
  if (!data) {
    notFound();
  }

  return (
    <ProductDetailMain
      product={data.product}
      Link={NextLinkAdapter}
      Image={NextImageAdapter}
      actionSlot={<SsrAddToCartButton productId={data.product.id} />}
    />
  );
};

const ProductReviewsStream = async ({ slug }: { slug: string }) => {
  const reviewsData = await fetchProductReviews(slug, { cache: 'no-store' });
  return (
    <ProductReviewsSection
      averageRating={reviewsData.averageRating}
      totalCount={reviewsData.totalCount}
      reviews={reviewsData.reviews}
      formSlot={<SsrReviewForm slug={slug} />}
    />
  );
};

const ProductRecommendationsStream = async ({ slug }: { slug: string }) => {
  const recsData = await fetchProductRecommendations(slug, { cache: 'no-store' });
  return (
    <ProductRecommendationsSection
      items={recsData.items}
      Link={NextLinkAdapter}
      Image={NextImageAdapter}
    />
  );
};

const ProductDetailPage = async ({ params }: ProductDetailPageProps) => {
  const { slug } = await params;

  return (
    <div id="product-detail-root" data-testid="product-detail-root">
      <ProductReadyObserver />

      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductPrimaryStream slug={slug} />
      </Suspense>

      <Suspense fallback={<ReviewsSkeleton />}>
        <ProductReviewsStream slug={slug} />
      </Suspense>

      <Suspense fallback={<RecommendationsSkeleton />}>
        <ProductRecommendationsStream slug={slug} />
      </Suspense>
    </div>
  );
};

export default ProductDetailPage;
