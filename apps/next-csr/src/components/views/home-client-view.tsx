'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addCartItem, homeQueryOptions, queryKeys } from '@ssr-myth/api-client';
import {
  AddToCartButton,
  CategoryGrid,
  HeroSection,
  HomeSkeleton,
  ProductGrid,
} from '@ssr-myth/ui';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';

export const HomeClientView = () => {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery(homeQueryOptions());

  const addMutation = useMutation({
    mutationFn: (productId: string) => addCartItem({ productId, quantity: 1 }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
  });

  if (isPending) {
    return <HomeSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load storefront data from API.
      </div>
    );
  }

  return (
    <div data-primary-ready="true" data-full-ready="true" data-testid="home-content">
      <HeroSection hero={data.hero} Link={NextLinkAdapter} Image={NextImageAdapter} />
      <CategoryGrid categories={data.featuredCategories} Link={NextLinkAdapter} />

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Trending Hardware</h2>
            <p className="mt-1 text-sm text-slate-500">
              Top benchmarked gear fetched client-side via TanStack Query.
            </p>
          </div>
          <NextLinkAdapter
            href="/catalog"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Explore catalog
          </NextLinkAdapter>
        </div>

        <div className="mt-5">
          <ProductGrid
            products={data.trendingProducts}
            Link={NextLinkAdapter}
            Image={NextImageAdapter}
            prioritizeFirst={false}
            renderProductAction={(product) => (
              <AddToCartButton
                compact={true}
                onAdd={async () => {
                  await addMutation.mutateAsync(product.id);
                }}
              />
            )}
          />
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Flash Deals</h2>
          <p className="mt-1 text-sm text-slate-500">Limited-run markdowns synced across apps.</p>
        </div>
        <ProductGrid
          products={data.flashDeals}
          Link={NextLinkAdapter}
          Image={NextImageAdapter}
          renderProductAction={(product) => (
            <AddToCartButton
              compact={true}
              onAdd={async () => {
                await addMutation.mutateAsync(product.id);
              }}
            />
          )}
        />
      </section>
    </div>
  );
};
