import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addCartItem,
  productQueryOptions,
  productRecommendationsQueryOptions,
  productReviewsQueryOptions,
  queryKeys,
  submitProductReview,
} from '@ssr-myth/api-client';
import type { CreateReviewInput } from '@ssr-myth/api-client';
import {
  AddToCartButton,
  ProductDetailMain,
  ProductDetailSkeleton,
  ProductReadyObserver,
  ProductRecommendationsSection,
  ProductReviewsSection,
  RecommendationsSkeleton,
  ReviewForm,
  ReviewsSkeleton,
} from '@ssr-myth/ui';
import { ViteImageAdapter, ViteLinkAdapter } from '../components/vite-adapters.tsx';

export interface ProductDetailRouteViewProps {
  slug: string;
}

export const ProductDetailRouteView = ({ slug }: ProductDetailRouteViewProps) => {
  const queryClient = useQueryClient();

  const productQuery = useQuery(productQueryOptions(slug));
  const reviewsQuery = useQuery(productReviewsQueryOptions(slug));
  const recsQuery = useQuery(productRecommendationsQueryOptions(slug));

  const addMutation = useMutation({
    mutationFn: (productId: string) => addCartItem({ productId, quantity: 1 }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
  });

  const reviewMutation = useMutation({
    mutationFn: (input: CreateReviewInput) => submitProductReview(slug, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.productReviews(slug) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.product(slug) }),
      ]);
    },
  });

  return (
    <div id="product-detail-root" data-testid="product-detail-root">
      <ProductReadyObserver />

      {productQuery.isPending ? (
        <ProductDetailSkeleton />
      ) : productQuery.isError || !productQuery.data ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Product not found.
        </div>
      ) : (
        <ProductDetailMain
          product={productQuery.data.product}
          Link={ViteLinkAdapter}
          Image={ViteImageAdapter}
          actionSlot={
            <AddToCartButton
              onAdd={async () => {
                await addMutation.mutateAsync(productQuery.data.product.id);
              }}
            />
          }
        />
      )}

      {reviewsQuery.isPending ? (
        <ReviewsSkeleton />
      ) : reviewsQuery.data ? (
        <ProductReviewsSection
          averageRating={reviewsQuery.data.averageRating}
          totalCount={reviewsQuery.data.totalCount}
          reviews={reviewsQuery.data.reviews}
          formSlot={
            <ReviewForm
              onSubmitReview={async (input) => {
                await reviewMutation.mutateAsync(input);
              }}
            />
          }
        />
      ) : null}

      {recsQuery.isPending ? (
        <RecommendationsSkeleton />
      ) : recsQuery.data ? (
        <ProductRecommendationsSection
          items={recsQuery.data.items}
          Link={ViteLinkAdapter}
          Image={ViteImageAdapter}
        />
      ) : null}
    </div>
  );
};
