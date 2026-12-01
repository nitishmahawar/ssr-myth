import { Suspense } from 'react';
import { fetchCatalog } from '@ssr-myth/api-client';
import type { CatalogQueryParams } from '@ssr-myth/api-client';
import { CatalogGridSkeleton, PaginationBar, ProductGrid } from '@ssr-myth/ui';
import { CatalogFiltersWrapper } from '@/components/catalog-filters-wrapper';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';
import { SsrAddToCartButton } from '@/components/product-actions-client';

export const dynamic = 'force-dynamic';

export interface CatalogPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const firstParam = (val: string | string[] | undefined): string | undefined =>
  Array.isArray(val) ? val[0] : val;

const parseCatalogParams = (
  raw: Record<string, string | string[] | undefined>,
): CatalogQueryParams => {
  const sortRaw = firstParam(raw.sort);
  const sort =
    sortRaw === 'price-asc' || sortRaw === 'price-desc' || sortRaw === 'rating'
      ? sortRaw
      : 'featured';
  const maxPriceRaw = firstParam(raw.maxPrice);
  const pageRaw = firstParam(raw.page);

  return {
    q: firstParam(raw.q) || undefined,
    category: firstParam(raw.category) || undefined,
    sort,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    page: pageRaw ? Math.max(1, Number.parseInt(pageRaw, 10) || 1) : 1,
    limit: 12,
  };
};

const CatalogResults = async ({ params }: { params: CatalogQueryParams }) => {
  const data = await fetchCatalog(params, { cache: 'no-store' });

  return (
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
          <SsrAddToCartButton productId={product.id} compact={true} />
        )}
      />

      <PaginationBar pagination={data.pagination} params={params} Link={NextLinkAdapter} />
    </div>
  );
};

const CatalogPage = async ({ searchParams }: CatalogPageProps) => {
  const resolved = await searchParams;
  const params = parseCatalogParams(resolved);
  const suspenseKey = JSON.stringify(params);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Hardware Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Server-rendered catalog with URL-synced filtering and Suspense streaming.
        </p>
      </div>

      <CatalogFiltersWrapper params={params} categories={[]} />

      <div className="mt-6">
        <Suspense key={suspenseKey} fallback={<CatalogGridSkeleton />}>
          <CatalogResults params={params} />
        </Suspense>
      </div>
    </div>
  );
};

export default CatalogPage;
