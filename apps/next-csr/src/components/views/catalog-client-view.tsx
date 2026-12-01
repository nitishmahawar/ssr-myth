'use client';

import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  addCartItem,
  buildCatalogQueryString,
  catalogQueryOptions,
  queryKeys,
} from '@ssr-myth/api-client';
import type { CatalogQueryParams } from '@ssr-myth/api-client';
import {
  AddToCartButton,
  CatalogFilters,
  CatalogGridSkeleton,
  PaginationBar,
  ProductGrid,
} from '@ssr-myth/ui';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';

export const CatalogClientView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const params: CatalogQueryParams = useMemo(() => {
    const sortRaw = searchParams.get('sort');
    const sort =
      sortRaw === 'price-asc' || sortRaw === 'price-desc' || sortRaw === 'rating'
        ? sortRaw
        : 'featured';
    const maxPriceRaw = searchParams.get('maxPrice');
    const pageRaw = searchParams.get('page');

    return {
      q: searchParams.get('q') || undefined,
      category: searchParams.get('category') || undefined,
      sort,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      page: pageRaw ? Math.max(1, Number.parseInt(pageRaw, 10) || 1) : 1,
      limit: 12,
    };
  }, [searchParams]);

  const { data, isPending, isError } = useQuery(catalogQueryOptions(params));

  const addMutation = useMutation({
    mutationFn: (productId: string) => addCartItem({ productId, quantity: 1 }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
  });

  const handleParamsChange = (nextParams: CatalogQueryParams) => {
    router.push(`/catalog${buildCatalogQueryString(nextParams)}`);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Hardware Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Client-rendered catalog with URL-synced filtering and TanStack Query caching.
        </p>
      </div>

      <CatalogFilters
        params={params}
        categories={data?.categories ?? []}
        totalItems={data?.pagination.totalItems}
        onParamsChange={handleParamsChange}
      />

      <div className="mt-6">
        {isPending ? (
          <CatalogGridSkeleton />
        ) : isError || !data ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            Failed to load catalog.
          </div>
        ) : (
          <div data-primary-ready="true" data-full-ready="true" data-testid="catalog-results">
            <div className="mb-4 text-xs font-medium text-slate-500 tabular-nums">
              Showing {data.items.length} of {data.pagination.totalItems} results
            </div>

            <ProductGrid
              products={data.items}
              Link={NextLinkAdapter}
              Image={NextImageAdapter}
              prioritizeFirst={true}
              renderProductAction={(product) => (
                <AddToCartButton
                  compact={true}
                  onAdd={async () => {
                    await addMutation.mutateAsync(product.id);
                  }}
                />
              )}
            />

            <PaginationBar pagination={data.pagination} params={params} Link={NextLinkAdapter} />
          </div>
        )}
      </div>
    </div>
  );
};
