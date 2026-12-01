'use client';

import { useRouter } from 'next/navigation';
import { buildCatalogQueryString } from '@ssr-myth/api-client';
import type { CatalogQueryParams, Category } from '@ssr-myth/api-client';
import { CatalogFilters } from '@ssr-myth/ui';

export interface CatalogFiltersWrapperProps {
  params: CatalogQueryParams;
  categories: Category[];
  totalItems?: number;
}

export const CatalogFiltersWrapper = ({
  params,
  categories,
  totalItems,
}: CatalogFiltersWrapperProps) => {
  const router = useRouter();

  const handleParamsChange = (nextParams: CatalogQueryParams) => {
    const query = buildCatalogQueryString(nextParams);
    router.push(`/catalog${query}`);
  };

  return (
    <CatalogFilters
      params={params}
      categories={categories}
      totalItems={totalItems}
      onParamsChange={handleParamsChange}
    />
  );
};
