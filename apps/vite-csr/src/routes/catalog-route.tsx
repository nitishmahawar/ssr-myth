import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { addCartItem, catalogQueryOptions, queryKeys } from '@ssr-myth/api-client';
import type { CatalogQueryParams } from '@ssr-myth/api-client';
import {
  AddToCartButton,
  CatalogFilters,
  CatalogGridSkeleton,
  PaginationBar,
  ProductGrid,
} from '@ssr-myth/ui';
import { ViteImageAdapter, ViteLinkAdapter } from '../components/vite-adapters.tsx';

export interface CatalogRouteViewProps {
  params: CatalogQueryParams;
}

export const CatalogRouteView = ({ params }: CatalogRouteViewProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isPending, isError } = useQuery(catalogQueryOptions(params));

  const addMutation = useMutation({
    mutationFn: (productId: string) => addCartItem({ productId, quantity: 1 }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
  });

  const handleParamsChange = (nextParams: CatalogQueryParams) => {
    void navigate({
      to: '/catalog',
      search: {
        q: nextParams.q || undefined,
        category: nextParams.category && nextParams.category !== 'all' ? nextParams.category : undefined,
        sort: nextParams.sort && nextParams.sort !== 'featured' ? nextParams.sort : undefined,
        maxPrice: nextParams.maxPrice ? String(nextParams.maxPrice) : undefined,
        page: nextParams.page && nextParams.page > 1 ? String(nextParams.page) : undefined,
      } as never,
    });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Hardware Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          SPA catalog with hover-intent preloading via TanStack Router + Query.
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
              Link={ViteLinkAdapter}
              Image={ViteImageAdapter}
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

            <PaginationBar pagination={data.pagination} params={params} Link={ViteLinkAdapter} />
          </div>
        )}
      </div>
    </div>
  );
};
