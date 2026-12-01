'use client';

import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { CatalogQueryParams, Category } from '@ssr-myth/api-client';

export interface CatalogFiltersProps {
  params: CatalogQueryParams;
  categories: Category[];
  totalItems?: number;
  onParamsChange: (nextParams: CatalogQueryParams) => void;
}

const DEFAULT_CATEGORIES: Array<{ slug: string; name: string }> = [
  { slug: 'audio', name: 'Studio Audio' },
  { slug: 'wearables', name: 'Wearables' },
  { slug: 'computing', name: 'Computing' },
  { slug: 'photography', name: 'Photography' },
  { slug: 'home-tech', name: 'Home Tech' },
  { slug: 'accessories', name: 'Accessories' },
];

export const CatalogFilters = ({
  params,
  categories,
  totalItems,
  onParamsChange,
}: CatalogFiltersProps) => {
  const [searchDraft, setSearchDraft] = useState(params.q ?? '');

  useEffect(() => {
    setSearchDraft(params.q ?? '');
  }, [params.q]);

  const categoryList = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const activeCategory = params.category ?? 'all';
  const activeSort = params.sort ?? 'featured';

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onParamsChange({
      ...params,
      q: searchDraft.trim() || undefined,
      page: 1,
    });
  };

  const handleClear = () => {
    setSearchDraft('');
    onParamsChange({ page: 1, limit: params.limit });
  };

  const hasFilters = Boolean(
    params.q ||
      (params.category && params.category !== 'all') ||
      (params.sort && params.sort !== 'featured') ||
      params.maxPrice,
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search 120 hardware products..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              data-testid="catalog-search-input"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            data-testid="catalog-search-submit"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Sort</span>
            <select
              value={activeSort}
              onChange={(e) =>
                onParamsChange({
                  ...params,
                  sort: e.target.value as CatalogQueryParams['sort'],
                  page: 1,
                })
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
              data-testid="catalog-sort-select"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>Max Price</span>
            <select
              value={params.maxPrice ? String(params.maxPrice) : ''}
              onChange={(e) => {
                const raw = e.target.value;
                onParamsChange({
                  ...params,
                  maxPrice: raw ? Number(raw) : undefined,
                  page: 1,
                });
              }}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
              data-testid="catalog-price-select"
            >
              <option value="">Any</option>
              <option value="250">Under $250</option>
              <option value="500">Under $500</option>
              <option value="750">Under $750</option>
            </select>
          </label>

          {hasFilters ? (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              data-testid="catalog-clear-filters"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onParamsChange({
                ...params,
                category: undefined,
                page: 1,
              })
            }
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              activeCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All
          </button>

          {categoryList.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() =>
                  onParamsChange({
                    ...params,
                    category: isSelected ? undefined : cat.slug,
                    page: 1,
                  })
                }
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {typeof totalItems === 'number' ? (
          <p className="text-xs font-medium text-slate-500 tabular-nums" data-testid="catalog-count">
            {totalItems} {totalItems === 1 ? 'product' : 'products'}
          </p>
        ) : null}
      </div>
    </div>
  );
};
